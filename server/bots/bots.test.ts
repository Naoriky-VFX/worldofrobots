// (Mundo dos Robôs) Conector de bots: olá -> prédio + robôs com nome fixo, eventos -> status e atividade, sinal de
// vida -> desligar e religar, nomes que nunca se repetem, famílias no snapshot, validação das rotas e o adaptador do
// Geralt (com um servidor público de mentira).
import { afterEach, describe, expect, it } from 'vitest';
import { setQuiet } from '../log';
import { NameStore } from '../model/names';
import { Office } from '../model/office';
import { HttpError } from '../http/app';
import { BotsHub, type BotOla } from './hub';
import { parseEvento, parseOla } from './http';
import { GeraltAdaptador, olaDoMapa, TURMA_GERALT } from './geralt';

setQuiet(true);

let stops: Array<() => void> = [];
afterEach(() => {
  for (const s of stops) s();
  stops = [];
});

function setup() {
  let clock = 1_800_000_000_000;
  const now = () => clock;
  const late: { hub?: BotsHub } = {};
  const office = new Office({
    names: new NameStore(null),
    version: 'teste',
    startedAt: clock,
    accounts: () => [],
    sources: () => [],
    accountName: () => undefined,
    reservedNames: () => late.hub?.reservedNames() ?? [],
    familias: (list) => late.hub?.familias(list) ?? [],
    now,
  });
  const hub = new BotsHub({ office, now, sweep: false, ttlMs: 60_000, trabalhoMs: 10_000 });
  late.hub = hub;
  stops.push(() => hub.stop());
  return {
    office,
    hub,
    advance(ms: number) {
      clock += ms;
    },
    snap: () => office.commit().snapshot,
  };
}

const FIN: BotOla = {
  bot: 'financeiro',
  nome: 'Financeiro',
  cor: '#2563eb',
  robos: [
    { id: 'atendimento', nome: 'Clara', look: 'f', funcao: 'Atendente', objeto: 'balao' },
    { id: 'pre-analise', nome: 'Otávio', look: 'm', funcao: 'Analista de crédito', objeto: 'calculadora', cor: '#16a34a' },
  ],
};

describe('central dos bots', () => {
  it('o olá abre o prédio do bot, com um robô por parte, nome fixo, família, função, objeto e cor', () => {
    const t = setup();
    expect(t.hub.ola(FIN)).toEqual({ ok: true });
    const s = t.snap();
    const sala = s.rooms.find((r) => r.id === 'bot:financeiro');
    expect(sala?.familia).toBe('financeiro');
    expect(sala?.name).toBe('Financeiro');
    const clara = s.agents.find((a) => a.id === 'bot:financeiro:atendimento')!;
    expect(clara).toMatchObject({ name: 'Clara', look: 'f', familia: 'financeiro', funcao: 'Atendente', objeto: 'balao', botCor: '#2563eb', status: 'idle', roomId: 'bot:financeiro' });
    expect(s.agents.find((a) => a.id === 'bot:financeiro:pre-analise')?.botCor).toBe('#16a34a');
  });

  it('famílias no snapshot: o BSPA sempre primeiro, depois os bots na ordem em que chegaram, com contagem', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.hub.ola({ ...FIN, bot: 'geralt', nome: 'Geralt', visivel: 'publico', robos: [{ id: 'entrada', nome: 'Theo', look: 'm', funcao: 'Percepção' }] });
    t.hub.evento({ bot: 'financeiro', robo: 'atendimento', evento: 'trabalhando' });
    const f = t.snap().familias!;
    expect(f.map((x) => x.id)).toEqual(['bspa', 'financeiro', 'geralt']);
    expect(f[0]).toMatchObject({ tipo: 'bspa', ligado: true, robos: 0 });
    expect(f[1]).toMatchObject({ tipo: 'bot', ligado: true, robos: 2, trabalhando: 1, roomId: 'bot:financeiro', visivel: 'dono' });
    expect(f[2].visivel).toBe('publico');
  });

  it('evento: trabalhando com rótulo vira atividade; volta a parado sozinho depois do prazo; erro e parado', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.hub.evento({ bot: 'financeiro', robo: 'pre-analise', evento: 'trabalhando', rotulo: 'calculou a simulação' });
    let a = t.office.get('bot:financeiro:pre-analise')!;
    expect(a.status).toBe('working');
    expect(a.activity?.text).toBe('calculou a simulação');
    t.advance(9_000);
    t.hub.sweep();
    expect(t.office.get('bot:financeiro:pre-analise')!.status).toBe('working');
    t.advance(2_000);
    t.hub.sweep();
    expect(t.office.get('bot:financeiro:pre-analise')!.status).toBe('idle');
    t.hub.evento({ bot: 'financeiro', robo: 'atendimento', evento: 'erro' });
    a = t.office.get('bot:financeiro:atendimento')!;
    expect(a.activity?.kind).toBe('error');
    expect(a.status).toBe('idle');
  });

  it('o rótulo é curto e sem segredos', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.hub.evento({ bot: 'financeiro', robo: 'atendimento', evento: 'trabalhando', rotulo: 'chave sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789 e um texto bem comprido demais' });
    const text = t.office.get('bot:financeiro:atendimento')!.activity!.text;
    expect(text.length).toBeLessThanOrEqual(40);
    expect(text).not.toContain('abcdefghijklmnop');
  });

  it('evento antes do olá ou de robô desconhecido é recusado', () => {
    const t = setup();
    expect(t.hub.evento({ bot: 'financeiro', robo: 'atendimento', evento: 'trabalhando' }).ok).toBe(false);
    t.hub.ola(FIN);
    expect(t.hub.evento({ bot: 'financeiro', robo: 'nao-existe', evento: 'trabalhando' }).ok).toBe(false);
  });

  it('sem sinal de vida o bot desliga (robôs saem, botão cinza) e o próximo olá religa com os mesmos nomes', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.advance(61_000);
    t.hub.sweep();
    expect(t.office.get('bot:financeiro:atendimento')?.status).toBe('offline');
    const fam = t.snap().familias!.find((f) => f.id === 'financeiro')!;
    expect(fam.ligado).toBe(false);
    expect(fam.roomId).toBeUndefined();
    t.hub.ola(FIN);
    const a = t.office.get('bot:financeiro:atendimento')!;
    expect(a.status).toBe('idle');
    expect(a.name).toBe('Clara');
    expect(t.snap().familias!.find((f) => f.id === 'financeiro')!.ligado).toBe(true);
  });

  it('o olá repetido não duplica robôs; parte que sumiu sai do prédio', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.hub.ola(FIN);
    expect(t.office.list().filter((a) => a.familia === 'financeiro')).toHaveLength(2);
    t.hub.ola({ ...FIN, robos: [FIN.robos[0]] });
    expect(t.office.get('bot:financeiro:pre-analise')?.status).toBe('offline');
  });

  it('nomes nunca se repetem: dois bots com o mesmo nome de robô e agentes do BSPA não pegam nomes de bot', () => {
    const t = setup();
    t.hub.ola(FIN);
    t.hub.ola({ bot: 'outro', nome: 'Outro', cor: '#ff0000', robos: [{ id: 'a', nome: 'Clara', look: 'f', funcao: 'X' }] });
    expect(t.office.get('bot:outro:a')!.name).toBe('Clara 2');
    expect(t.hub.reservedNames()).toEqual(expect.arrayContaining(['Clara', 'Otávio', 'Clara 2']));
    // Um agente de programação entrando agora nunca é "Clara" nem "Otávio".
    for (let i = 0; i < 30; i++) {
      t.office.addMain({ id: `c:${i}`, account: '.claude', sessionId: `s${i}`, cwd: '/p/x', role: 'Agente principal', startedAt: 0, status: 'idle' });
    }
    const nomes = t.office.list().filter((a) => !a.familia).map((a) => a.name);
    expect(nomes).not.toContain('Clara');
    expect(nomes).not.toContain('Otávio');
  });
});

describe('rotas do conector (validação)', () => {
  const ok = { bot: 'financeiro', nome: 'Financeiro', cor: '#2563EB', robos: [{ id: 'atendimento', nome: 'Clara', funcao: 'Atendente', objeto: 'balao', look: 'f' }] };
  const erro = (fn: () => unknown) => {
    try {
      fn();
    } catch (e) {
      return e instanceof HttpError ? e.status : 'outro';
    }
    return 'passou';
  };

  it('aceita o olá certo (cor em minúsculas, visível padrão = dono)', () => {
    const o = parseOla(ok);
    expect(o.cor).toBe('#2563eb');
    expect(o.visivel).toBeUndefined();
    expect(o.robos[0]).toEqual({ id: 'atendimento', nome: 'Clara', look: 'f', funcao: 'Atendente', objeto: 'balao' });
  });

  it('recusa olá sem robôs, cor inválida, objeto fora do catálogo, robô repetido e o nome reservado bspa', () => {
    expect(erro(() => parseOla({ ...ok, robos: [] }))).toBe(400);
    expect(erro(() => parseOla({ ...ok, cor: 'azul' }))).toBe(400);
    expect(erro(() => parseOla({ ...ok, robos: [{ ...ok.robos[0], objeto: 'espada' }] }))).toBe(400);
    expect(erro(() => parseOla({ ...ok, robos: [ok.robos[0], ok.robos[0]] }))).toBe(400);
    expect(erro(() => parseOla({ ...ok, bot: 'bspa' }))).toBe(400);
    expect(erro(() => parseOla({ ...ok, bot: 'Com Espaço' }))).toBe(400);
  });

  it('evento: só trabalhando, parado ou erro', () => {
    expect(parseEvento({ bot: 'financeiro', robo: 'atendimento', evento: 'trabalhando', rotulo: 'atendeu' })).toEqual({ bot: 'financeiro', robo: 'atendimento', evento: 'trabalhando', rotulo: 'atendeu' });
    expect(erro(() => parseEvento({ bot: 'financeiro', robo: 'atendimento', evento: 'dormindo' }))).toBe(400);
  });
});

describe('adaptador do Geralt', () => {
  const MAPA = {
    ok: true,
    nos: [
      { id: 'entrada', nome: 'Percepção', ligado: true, robo: null },
      { id: 'pesquisa', nome: 'Pesquisa', ligado: true, robo: null },
      { id: 'reflexao', nome: 'Reflexão noturna', ligado: false, robo: null },
      { id: 'novo-no', nome: 'Parte nova', ligado: true, robo: { nome: 'Nina', cor: '#123456' } },
    ],
  };

  it('o mapa público vira o olá: partes ligadas, com a turma (nome, cor, objeto) e parte nova com o nome dado', () => {
    const o = olaDoMapa(MAPA)!;
    expect(o).toMatchObject({ bot: 'geralt', nome: 'Geralt', visivel: 'publico' });
    expect(o.robos.map((r) => r.id)).toEqual(['entrada', 'pesquisa', 'novo-no']);
    expect(o.robos[0]).toMatchObject({ nome: 'Theo', funcao: 'Percepção', objeto: TURMA_GERALT.entrada.objeto, cor: TURMA_GERALT.entrada.cor });
    expect(o.robos[2]).toMatchObject({ nome: 'Nina', cor: '#123456', objeto: 'nenhum' });
  });

  it('conecta sem despejar o passado, depois cada evento ao vivo mexe no robô certo; fora do ar, para de dar sinal', async () => {
    const t = setup();
    const chamadas: string[] = [];
    let fora = false;
    let fila: unknown[] = [];
    const fakeFetch = (async (url: string, init?: { body?: string }) => {
      chamadas.push(url);
      if (fora) throw new Error('recusou');
      const corpo = init?.body ? JSON.parse(init.body) : undefined;
      if (url.includes('/p/robos/mapa')) return new Response(JSON.stringify(MAPA));
      if (corpo && corpo.cursor === undefined) return new Response(JSON.stringify({ ok: true, cursor: { a: 1 }, eventos: [{ no: 'pesquisa', o_que: 'antigo' }] }));
      const eventos = fila;
      fila = [];
      return new Response(JSON.stringify({ ok: true, cursor: { a: 2 }, eventos }));
    }) as unknown as typeof fetch;
    const g = new GeraltAdaptador({ live: t.hub, fetch: fakeFetch, auto: false, now: () => 0 });
    await g.tick();
    expect(t.office.get('bot:geralt:entrada')?.name).toBe('Theo');
    // O que aconteceu antes de conectar não aparece.
    expect(t.office.get('bot:geralt:pesquisa')?.status).toBe('idle');
    fila = [{ no: 'pesquisa', o_que: 'pesquisou', quando: 'x' }, { no: 'nao-existe', o_que: 'x' }];
    await g.tick();
    const marina = t.office.get('bot:geralt:pesquisa')!;
    expect(marina.name).toBe('Marina');
    expect(marina.status).toBe('working');
    expect(marina.activity?.text).toBe('pesquisou');
    fila = [{ no: 'pesquisa', o_que: 'pesquisou', fim: true }];
    await g.tick();
    expect(t.office.get('bot:geralt:pesquisa')!.status).toBe('idle');
    fora = true;
    await expect(g.tick()).resolves.toBeUndefined();
    expect(chamadas.every((u) => u.startsWith('http://127.0.0.1:8765/p/robos/'))).toBe(true);
  });
});
