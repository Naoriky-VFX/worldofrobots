// (Mundo dos Robôs) A porta dos visitantes: o site público e os links pessoais apontam para cá, NUNCA para a porta do
// dono. Por aqui só se lê, e sempre filtrado (publico/filtro.ts): mesmo com o proxy mal configurado, nada do dono sai.
//
//   GET /api/snapshot[?convite=]  o mundo como o visitante o vê
//   GET /api/stream[?convite=]    o mesmo, ao vivo (SSE)
//   GET /api/health               só "ok" e a versão
//   GET /api/access               tudo desligado (a página esconde os botões do dono)
//   o resto de /api/              404
//   o resto                       a página (dist/client) e a marca
//
// Configuração:
//   MUNDO_PUBLICO_PORTA  liga a porta (ex.: 4749). Sem ela, desligada.
//   MUNDO_PUBLICO_HOST   onde escuta (padrão 127.0.0.1: o Caddy no mesmo computador é quem publica).
//   MUNDO_PUBLICO_URL    endereço que o público usa (ex.: https://mundo.programer.site): monta os links pessoais.
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import type { AccessInfo } from '../../shared/types';
import type { Hub } from '../http/sse';
import { errMsg, log } from '../log';
import { snapshotParaVisitante, visaoDe } from './filtro';
import type { Compartilhamento } from './store';

export interface PublicoConfig {
  porta: number;
  host: string;
  /** Endereço público, sem barra no fim; ausente = http://host:porta. */
  url?: string;
}

/** Lê a configuração da porta pública. Undefined = desligada. Erro = valor inválido (o servidor avisa e não liga). */
export function parsePublicoConfig(env: NodeJS.ProcessEnv): { config?: PublicoConfig; aviso?: string } {
  const raw = env.MUNDO_PUBLICO_PORTA?.trim();
  if (!raw) return {};
  const porta = Number.parseInt(raw, 10);
  if (!/^\d+$/.test(raw) || porta < 1 || porta > 65535) return { aviso: `MUNDO_PUBLICO_PORTA inválida (${raw}): porta pública desligada.` };
  const host = env.MUNDO_PUBLICO_HOST?.trim() || '127.0.0.1';
  const url = env.MUNDO_PUBLICO_URL?.trim().replace(/\/+$/, '');
  if (url && !/^https?:\/\/[^\s/]+/.test(url)) return { aviso: `MUNDO_PUBLICO_URL inválida (${url}): porta pública desligada.` };
  return { config: { porta, host, ...(url ? { url } : {}) } };
}

export function enderecoPublico(c: PublicoConfig): string {
  return c.url ?? `http://${c.host === '0.0.0.0' ? '127.0.0.1' : c.host}:${c.porta}`;
}

const ACESSO_VISITANTE: AccessInfo = { remote: true, local: false, permissions: false, messages: false, terminal: false, spawn: false };

export interface PortaPublicaDeps {
  hub: Hub;
  store: Compartilhamento;
  version: string;
  /** A página (dist/client). */
  serveStatic: (req: IncomingMessage, res: ServerResponse, pathname: string) => void;
  /** A marca customizada, como na porta do dono. */
  brand?: (req: IncomingMessage, res: ServerResponse, pathname: string) => boolean;
  /** A página inicial com o cartão de link (og:image/og:url) em endereço completo; undefined = a página normal. */
  paginaInicial?: () => string | undefined;
}

/** WhatsApp e redes só leem o cartão do link com endereço completo: troca og:image/twitter:image relativos pelo
 *  endereço público e acrescenta og:url. Sem MUNDO_PUBLICO_URL a página fica como está. */
export function cartaoDoLink(html: string, url: string | undefined): string {
  if (!url) return html;
  let out = html.replace(/(<meta\s+(?:property|name)="(?:og:image|twitter:image)"\s+content=")(\/[^"]*)"/g, (_m, a: string, p: string) => `${a}${url}${p}"`);
  if (!/property="og:url"/.test(out)) out = out.replace('<meta property="og:type"', `<meta property="og:url" content="${url}/" />\n    <meta property="og:type"`);
  return out;
}

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(body));
}

/** O atendimento da porta pública (separado do listen para os testes). */
export function criarAtendimentoPublico(deps: PortaPublicaDeps): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    let url: URL;
    try {
      url = new URL(req.url ?? '/', 'http://visitante');
    } catch {
      url = new URL('/', 'http://visitante');
    }
    const path = url.pathname;
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        req.resume();
        res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Só leitura.');
        return;
      }
      if (path.startsWith('/api/')) {
        const visao = visaoDe(deps.store, url.searchParams.get('convite'));
        if (path === '/api/snapshot') return json(res, 200, snapshotParaVisitante(deps.hub.current(), visao));
        if (path === '/api/stream') return deps.hub.attach(req, res, visao);
        if (path === '/api/health') return json(res, 200, { ok: true, version: deps.version, publico: true });
        if (path === '/api/access') return json(res, 200, ACESSO_VISITANTE);
        return json(res, 404, { error: 'não disponível para visitantes' });
      }
      if (deps.brand?.(req, res, path)) return;
      if ((path === '/' || path === '/index.html') && deps.paginaInicial) {
        const html = deps.paginaInicial();
        if (html) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
          res.end(req.method === 'HEAD' ? undefined : html);
          return;
        }
      }
      deps.serveStatic(req, res, path);
    } catch (err) {
      log.warn(`Porta pública: erro em ${path} (${errMsg(err)}).`);
      if (!res.headersSent) json(res, 500, { error: 'erro interno' });
      else res.destroy();
    }
  };
}

export function iniciarPortaPublica(config: PublicoConfig, deps: PortaPublicaDeps): http.Server {
  const server = http.createServer(criarAtendimentoPublico(deps));
  server.on('error', (err: NodeJS.ErrnoException) => {
    log.error(
      err.code === 'EADDRINUSE'
        ? `Porta pública: a porta ${config.porta} já está em uso (troque MUNDO_PUBLICO_PORTA).`
        : `Porta pública: ${errMsg(err)}`,
    );
  });
  server.listen(config.porta, config.host);
  return server;
}
