// (Mundo dos Robôs) GitHub Copilot: session-state/<id>/events.jsonl vira eventos da fonte externa.
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { CopilotWatcher, campoYaml, modeloCopilot } from './watcher';

const CWD = 'C:\\Users\\fulano\\Desktop\\GERENCIADOR UDEMY';
let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

function vivo(): { live: ExternalLive; eventos: ExternalEvent[] } {
  const eventos: ExternalEvent[] = [];
  return { eventos, live: { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive };
}
const ev = (type: string, ms: number, data: object = {}) => JSON.stringify({ type, data, timestamp: new Date(ms).toISOString() }) + '\n';

describe('leitor do Copilot', () => {
  it('lê o workspace.yaml e limpa o modelo', () => {
    const y = `id: x\ncwd: ${CWD}\nname: criar uma html de teste\n`;
    expect(campoYaml(y, 'cwd')).toBe(CWD);
    expect(campoYaml(y, 'name')).toBe('criar uma html de teste');
    expect(modeloCopilot('gemini/Google/models/gemini-3.8-flash')).toBe('gemini-3.8-flash');
    expect(modeloCopilot('auto')).toBeUndefined();
  });
});

describe('vigia do Copilot', () => {
  it('entra, trabalha, para no fim do turno, sai no shutdown e ignora sessões já encerradas', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'copilot-'));
    pastas.push(raiz);
    let agora = 1_800_000_000_000;
    const dir = join(raiz, '80f02906');
    mkdirSync(dir);
    writeFileSync(join(dir, 'workspace.yaml'), `id: 80f02906\ncwd: ${CWD}\nname: painel de clientes\n`);
    const f = join(dir, 'events.jsonl');
    const tocar = () => utimesSync(f, agora / 1000, agora / 1000);
    writeFileSync(
      f,
      ev('session.start', agora - 9000, { selectedModel: 'gemini/Google/models/gemini-3.8-flash', context: { cwd: CWD } }) +
        ev('assistant.turn_start', agora - 3000) +
        ev('tool.execution_start', agora - 2000, { toolName: 'glob', arguments: { paths: [CWD], pattern: '*' } }) +
        '{"type":"tool.exec', // linha ainda sendo escrita
    );
    tocar();
    const morta = join(raiz, 'encerrada');
    mkdirSync(morta);
    writeFileSync(join(morta, 'workspace.yaml'), `cwd: ${CWD}\n`);
    writeFileSync(join(morta, 'events.jsonl'), ev('session.start', agora - 5000) + ev('session.shutdown', agora - 4000));
    const { live, eventos } = vivo();
    const w = new CopilotWatcher({ live, pasta: raiz, now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.title ?? e.toolName ?? e.text, e.model])).toEqual([
      ['start', 'painel de clientes', 'gemini-3.8-flash'],
      ['activity', 'Pensando', undefined],
      ['activity', 'Glob', undefined],
    ]);
    expect(eventos.every((e) => e.tool === 'copilot' && e.cwd === CWD)).toBe(true);

    eventos.length = 0;
    agora += 4000;
    appendFileSync(f, 'ution_start","data":{"toolName":"view","arguments":{"path":"index.html"}},"timestamp":"x"}\n' + ev('assistant.turn_end', agora - 500));
    tocar();
    w.varrer();
    expect(eventos.map((e) => [e.event, e.toolName])).toEqual([
      ['activity', 'Read'],
      ['idle', undefined],
    ]);

    eventos.length = 0;
    agora += 4000;
    appendFileSync(f, ev('session.shutdown', agora - 100));
    tocar();
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['end']);
  });
});
