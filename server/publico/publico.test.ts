// (Mundo dos Robôs) Quem vê o quê de fora: interruptor por família, links pessoais, porta dos visitantes e a trava
// das rotas do dono. A regra de ouro: pela porta pública nada do dono sai, com ou sem link.
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { OfficeSnapshot } from '../../shared/types';
import { BotsHub } from '../bots/hub';
import { createApiHandler } from '../http/app';
import { Hub } from '../http/sse';
import { setQuiet } from '../log';
import { NameStore } from '../model/names';
import { Office } from '../model/office';
import { tempDir } from '../test/fixtures';
import { feedParaVisitante, snapshotParaVisitante, visaoDe } from './filtro';
import { criarAtendimentoPublico, parsePublicoConfig } from './porta';
import { Compartilhamento } from './store';

setQuiet(true);

let limpar: Array<() => void | Promise<void>> = [];
afterEach(async () => {
  for (const f of limpar.reverse()) await f();
  limpar = [];
});

const FIN = {
  bot: 'financeiro',
  nome: 'Financeiro',
  cor: '#2563eb',
  robos: [{ id: 'atendimento', nome: 'Clara', look: 'f' as const, funcao: 'Atendente', objeto: 'balao' as const }],
};

async function montar() {
  const tmp = tempDir();
  limpar.push(tmp.cleanup);
  const store = new Compartilhamento(join(tmp.dir, 'compartilhamento.json'));
  const late: { bots?: BotsHub } = {};
  const office = new Office({
    names: new NameStore(null),
    version: '9.9.9',
    startedAt: Date.now(),
    accounts: () => [
      { id: '.claude', short: 'C', name: 'Conta C', email: 'dono@exemplo.com', color: '#f08a3c', configDir: 'C:/Users/dono/.claude', sessions: 1, usageStatus: 'ok' },
    ],
    sources: () => [],
    accountName: () => undefined,
    reservedNames: () => late.bots?.reservedNames() ?? [],
    familias: (list) => (late.bots?.familias(list) ?? []).map((f) => ({ ...f, visivel: store.visivel(f) })),
  });
  store.onChange(() => office.markDirty());
  const bots = new BotsHub({ office, sweep: false });
  late.bots = bots;
  limpar.push(() => bots.stop());
  const hub = new Hub(office, { throttleMs: 5 });
  hub.start();
  limpar.push(() => hub.stop());
  office.addMain({ id: '.claude:1', account: '.claude', sessionId: 's1', cwd: '/p/cliente-secreto', role: 'Agente principal', startedAt: Date.now(), status: 'working' });
  expect(bots.ola(FIN).ok).toBe(true);

  const publico = http.createServer(criarAtendimentoPublico({ hub, store, version: '9.9.9', serveStatic: (_q, r) => r.end('pagina') }));
  const api = createApiHandler({
    office,
    hub,
    accounts: { allEntries: () => [], usageView: () => ({ status: 'ok' }) } as never,
    sources: () => [],
    version: '9.9.9',
    inDocker: false,
    publico: { store, familias: () => hub.current().familias ?? [], endereco: 'https://mundo.exemplo' },
  });
  const dono = http.createServer((req, res) => {
    if (!api(req, res, new URL(req.url ?? '/', 'http://x'))) res.end('x');
  });
  for (const s of [publico, dono]) {
    await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
    limpar.push(
      () =>
        new Promise<void>((ok) => {
          s.closeAllConnections();
          s.close(() => ok());
        }),
    );
  }
  const base = (s: http.Server) => `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  return { store, office, hub, pub: base(publico), dono: base(dono) };
}

async function snap(base: string, q = ''): Promise<OfficeSnapshot> {
  return (await (await fetch(`${base}/api/snapshot${q}`)).json()) as OfficeSnapshot;
}

function cru(base: string, path: string, opts: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  const u = new URL(base);
  return new Promise<{ status: number; body: string }>((ok, fail) => {
    const req = http.request({ host: u.hostname, port: u.port, path, method: opts.method ?? 'GET', headers: opts.headers }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c: string) => (body += c));
      res.on('end', () => ok({ status: res.statusCode ?? 0, body }));
    });
    req.on('error', fail);
    req.end(opts.body);
  });
}

const post = (base: string, path: string, body: unknown) =>
  fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

describe('porta dos visitantes', () => {
  it('mostra só as famílias públicas: o bot do cliente ("dono") fica de fora', async () => {
    const { pub } = await montar();
    const s = await snap(pub);
    expect(s.familias?.map((f) => f.id)).toEqual(['bspa']);
    expect(s.agents.map((a) => a.id)).toEqual(['.claude:1']);
    expect(s.rooms.every((r) => !r.familia)).toBe(true);
  });

  it('nunca manda e-mail, pasta, uso das contas nem os recursos do dono', async () => {
    const { pub } = await montar();
    const texto = await (await fetch(`${pub}/api/snapshot`)).text();
    expect(texto).not.toContain('dono@exemplo.com');
    expect(texto).not.toContain('C:/Users/dono');
    expect(texto).not.toContain('/p/cliente-secreto');
    const s = JSON.parse(texto) as OfficeSnapshot;
    expect(s.meta.terminal).toBeUndefined();
    expect(s.meta.messages).toBeUndefined();
    expect(s.ptys).toBeUndefined();
  });

  it('o interruptor do dono liga e desliga uma família para o público', async () => {
    const { pub, store } = await montar();
    store.setFamilia('financeiro', true);
    expect((await snap(pub)).familias?.map((f) => f.id)).toEqual(['bspa', 'financeiro']);
    store.setFamilia('bspa', false);
    expect((await snap(pub)).familias?.map((f) => f.id)).toEqual(['financeiro']);
  });

  it('link pessoal mostra SÓ a família dele; cancelado, nada', async () => {
    const { pub, store } = await montar();
    const c = store.criarConvite('Arthur', ['financeiro']);
    const s = await snap(pub, `?convite=${c.token}`);
    expect(s.familias?.map((f) => f.id)).toEqual(['financeiro']);
    expect(s.agents.every((a) => a.familia === 'financeiro')).toBe(true);
    expect(s.visita).toEqual({ tipo: 'convite', nome: 'Arthur' });
    store.revogar(c.token);
    const depois = await snap(pub, `?convite=${c.token}`);
    expect(depois.agents).toEqual([]);
    expect(depois.visita).toEqual({ tipo: 'convite', invalido: true });
    expect((await snap(pub, '?convite=inventado-inventado-inv')).agents).toEqual([]);
  });

  it('só leitura: POST, rotas do dono e o resto da API não passam', async () => {
    const { pub, store } = await montar();
    store.criarConvite('Arthur', ['financeiro']);
    expect((await post(pub, '/api/bots/ola', FIN)).status).toBe(405);
    const lista = await fetch(`${pub}/api/publico`);
    expect(lista.status).toBe(404);
    expect(await lista.text()).not.toContain('Arthur');
    expect((await fetch(`${pub}/api/sessions`)).status).toBe(404);
    expect(await (await fetch(`${pub}/api/access`)).json()).toMatchObject({ local: false, terminal: false, spawn: false, messages: false, permissions: false });
    expect(await (await fetch(`${pub}/`)).text()).toBe('pagina');
  });

  it('o fluxo ao vivo também chega filtrado', async () => {
    const { pub, store } = await montar();
    const c = store.criarConvite('Arthur', ['financeiro']);
    const ctrl = new AbortController();
    const res = await fetch(`${pub}/api/stream?convite=${c.token}`, { signal: ctrl.signal });
    const reader = res.body!.getReader();
    let texto = '';
    while (!texto.includes('event: feed')) texto += new TextDecoder().decode((await reader.read()).value);
    ctrl.abort();
    const dados = texto.split('event: snapshot\ndata: ')[1].split('\n')[0];
    const s = JSON.parse(dados) as OfficeSnapshot;
    expect(s.familias?.map((f) => f.id)).toEqual(['financeiro']);
    expect(texto).not.toContain('dono@exemplo.com');
  });
});

describe('rotas do dono', () => {
  it('pelo próprio computador: lista, liga família, cria e cancela link', async () => {
    const { dono } = await montar();
    const r = await (await fetch(`${dono}/api/publico`)).json();
    expect(r.familias.map((f: { id: string; publico: boolean }) => [f.id, f.publico])).toEqual([
      ['bspa', true],
      ['financeiro', false],
    ]);
    const criado = await (await post(dono, '/api/publico/convite', { nome: 'Arthur', familias: ['financeiro'] })).json();
    expect(criado.link).toMatch(/^https:\/\/mundo\.exemplo\/\?convite=[A-Za-z0-9_-]{24}$/);
    const lig = await (await post(dono, '/api/publico/familia', { id: 'financeiro', publico: true })).json();
    expect(lig.familias.find((f: { id: string }) => f.id === 'financeiro').publico).toBe(true);
    expect((await post(dono, '/api/publico/revogar', { token: criado.convite.token })).status).toBe(200);
    expect((await post(dono, '/api/publico/revogar', { token: criado.convite.token })).status).toBe(404);
  });

  it('pedido com Host de fora (o proxy do site público) não vê os links', async () => {
    const { dono, store } = await montar();
    store.criarConvite('Arthur', ['financeiro']);
    const r = await cru(dono, '/api/publico', { headers: { Host: 'bspa.programer.site' } });
    expect(r.status).toBe(403);
    expect(r.body).not.toContain('Arthur');
  });

  it('dados errados voltam 400', async () => {
    const { dono } = await montar();
    expect((await post(dono, '/api/publico/convite', { nome: '', familias: ['financeiro'] })).status).toBe(400);
    expect((await post(dono, '/api/publico/convite', { nome: 'Ana', familias: [] })).status).toBe(400);
    expect((await post(dono, '/api/publico/familia', { id: 'x y', publico: true })).status).toBe(400);
  });
});

describe('guarda e filtro', () => {
  it('guarda as escolhas e os links no arquivo', () => {
    const tmp = tempDir();
    limpar.push(tmp.cleanup);
    const arq = join(tmp.dir, 'c.json');
    const a = new Compartilhamento(arq);
    a.setFamilia('geralt', false);
    const c = a.criarConvite('Bia', ['geralt']);
    const b = new Compartilhamento(arq);
    expect(b.visivel({ id: 'geralt', visivel: 'publico' })).toBe('dono');
    expect(b.visivel({ id: 'outro', visivel: 'publico' })).toBe('publico');
    expect(b.convite(c.token)?.nome).toBe('Bia');
    expect(b.convite('curto')).toBeUndefined();
  });

  it('tira do agente o que é do dono: permissão, resposta, shells, ramo, detalhes', () => {
    const base = {
      id: 'a',
      kind: 'main' as const,
      roomId: '/p/x',
      name: 'Ana',
      look: 'f' as const,
      role: 'Agente principal',
      sessionId: 's',
      account: '.claude',
      status: 'waiting' as const,
      waitingFor: 'rodar rm -rf',
      activity: { id: '1', kind: 'edit' as const, icon: '🔧', text: 'Editando', detail: 'C:/segredo.txt', at: 1 },
      recent: [{ id: '1', kind: 'edit' as const, icon: '🔧', text: 'Editando', detail: 'C:/segredo.txt', at: 1 }],
      tasks: [],
      shells: [{ id: 'j', label: 'npm run deploy --token=abc', startedAt: 1 }],
      gitBranch: 'cliente-x',
      permission: { id: 'p', tool: 'Bash', summary: 'rm -rf' },
      startedAt: 0,
      lastEventAt: 0,
      statusSince: 0,
      stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
      seed: 1,
    };
    const s = {
      rev: 1,
      serverTime: 1,
      rooms: [{ id: '/p/x', name: 'x', path: '/p/x', slot: 0, seed: 0, createdAt: 0 }],
      agents: [base],
      accounts: [],
      familias: [{ id: 'bspa', nome: 'Engenhocas', cor: '#f2a65a', tipo: 'bspa' as const, ligado: true, robos: 1, trabalhando: 0, visivel: 'publico' as const }],
      meta: { demo: false, sources: [], startedAt: 0, version: '1', terminal: true },
    } as unknown as OfficeSnapshot;
    const texto = JSON.stringify(snapshotParaVisitante(s, visaoDe(new Compartilhamento(null), null)));
    for (const segredo of ['rm -rf', 'C:/segredo.txt', '--token=abc', 'cliente-x', '/p/x"', '"terminal"']) expect(texto).not.toContain(segredo);
    const feed = feedParaVisitante([{ id: 'f', agentId: 'bot:financeiro:atendimento', roomId: 'bot:financeiro', agentName: 'Clara', roomName: 'F', activity: base.activity }], s, visaoDe(new Compartilhamento(null), null));
    expect(feed).toEqual([]);
  });

  it('configuração da porta pública', () => {
    expect(parsePublicoConfig({})).toEqual({});
    expect(parsePublicoConfig({ MUNDO_PUBLICO_PORTA: '4749' }).config).toEqual({ porta: 4749, host: '127.0.0.1' });
    expect(parsePublicoConfig({ MUNDO_PUBLICO_PORTA: 'abc' }).aviso).toBeTruthy();
    expect(parsePublicoConfig({ MUNDO_PUBLICO_PORTA: '4749', MUNDO_PUBLICO_URL: 'https://mundo.x/' }).config?.url).toBe('https://mundo.x');
  });
});

describe('cartão do link (WhatsApp)', () => {
  it('põe o endereço completo na imagem e acrescenta og:url', async () => {
    const { cartaoDoLink } = await import('./porta');
    const html = '<meta property="og:type" content="website" />\n<meta property="og:image" content="/assets/og-image.png" />\n<meta name="twitter:image" content="/assets/og-image.png" />';
    const out = cartaoDoLink(html, 'https://exemplo.site');
    expect(out).toContain('content="https://exemplo.site/assets/og-image.png"');
    expect(out.match(/https:\/\/exemplo\.site\/assets/g)?.length).toBe(2);
    expect(out).toContain('<meta property="og:url" content="https://exemplo.site/" />');
    expect(cartaoDoLink(html, undefined)).toBe(html);
  });
});
