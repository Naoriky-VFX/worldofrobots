// Transmissão em tempo real (Server-Sent Events) em GET /api/stream.
// Eventos nomeados: snapshot | feed | notice (o `data` é o JSON do protocolo em shared/types.ts).
// Snapshots saem com throttle (~200 ms); feed e avisos vão em lote logo depois do snapshot.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { FeedItem, Notice, OfficeSnapshot } from '../../shared/types';
import { feedParaVisitante, snapshotParaVisitante, type Visao } from '../publico/filtro';
import type { Office } from '../model/office';
import { isLoopbackHost } from './guard';

/** Cliente lento demais (buffer acumulado acima disto) é desconectado; o EventSource reconecta. */
const MAX_BUFFERED = 8 * 1024 * 1024;

export class Hub {
  private clients = new Set<ServerResponse>();
  /** Clientes que abriram a página por um Host local (os únicos que podem responder pedidos de permissão). */
  private local = new WeakSet<ServerResponse>();
  /** (Mundo dos Robôs) Visitantes da porta pública: cada um recebe só a versão filtrada (publico/filtro.ts). */
  private visoes = new Map<ServerResponse, Visao>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private pinger: ReturnType<typeof setInterval> | null = null;
  private lastFlush = 0;
  private unsubscribe: (() => void) | null = null;
  private snapshotCbs = new Set<(snap: OfficeSnapshot) => void>();
  private noticeCbs = new Set<(notice: Notice) => void>();
  private readonly throttleMs: number;
  private readonly pingMs: number;
  /** Quem pode responder pelo escritório; padrão: Host local. A porta remota (http/remote.ts) troca a regra. */
  private readonly canAnswer: (req: IncomingMessage) => boolean;

  constructor(
    private readonly office: Office,
    opts: { throttleMs?: number; pingMs?: number; canAnswer?: (req: IncomingMessage) => boolean } = {},
  ) {
    this.throttleMs = opts.throttleMs ?? 200;
    this.pingMs = opts.pingMs ?? 15_000;
    this.canAnswer = opts.canAnswer ?? ((req) => isLoopbackHost(req.headers.host));
  }

  start(): void {
    this.unsubscribe = this.office.onChange(() => this.schedule());
    this.pinger = setInterval(() => this.writeAll(': ping\n\n'), this.pingMs);
    this.pinger.unref?.();
  }

  stop(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    if (this.timer) clearTimeout(this.timer);
    if (this.pinger) clearInterval(this.pinger);
    this.timer = null;
    this.pinger = null;
    for (const c of this.clients) c.end();
    this.clients.clear();
  }

  get size(): number {
    return this.clients.size;
  }

  /** Avisado a cada snapshot novo transmitido (ex.: o gravador da linha do tempo). */
  onSnapshot(cb: (snap: OfficeSnapshot) => void): () => void {
    this.snapshotCbs.add(cb);
    return () => void this.snapshotCbs.delete(cb);
  }

  /**
   * Avisado a cada aviso transmitido (ex.: as notificações push). Chamado depois de o aviso já ter saído para os
   * clientes: quem escuta não muda a ordem nem o conteúdo do que o SSE envia, e uma exceção aqui não derruba a
   * transmissão.
   */
  onNotice(cb: (notice: Notice) => void): () => void {
    this.noticeCbs.add(cb);
    return () => void this.noticeCbs.delete(cb);
  }

  /** Páginas conectadas por um Host local (localhost/127.x): quem pode responder pelo escritório. */
  get localSize(): number {
    let n = 0;
    for (const c of this.clients) if (this.local.has(c) && !c.destroyed && !c.writableEnded) n++;
    return n;
  }

  /** Conecta um cliente: snapshot completo + últimos 50 itens do feed, depois o fluxo ao vivo. */
  attach(req: IncomingMessage, res: ServerResponse, visao?: Visao): void {
    req.socket.setTimeout(0);
    req.socket.setNoDelay(true);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    const snapshot = this.current();
    res.write('retry: 2000\n\n');
    if (visao) {
      res.write(frame('snapshot', snapshotParaVisitante(snapshot, visao)));
      res.write(frame('feed', feedParaVisitante(this.office.recentFeed(50), snapshot, visao)));
      this.visoes.set(res, visao);
    } else {
      res.write(frame('snapshot', snapshot));
      res.write(frame('feed', this.office.recentFeed(50)));
    }
    this.clients.add(res);
    if (!visao && this.canAnswer(req)) this.local.add(res);
    const drop = () => {
      this.clients.delete(res);
      this.visoes.delete(res);
    };
    req.on('close', drop);
    res.on('close', drop);
    res.on('error', drop);
  }

  /** Fecha a revisão agora e transmite o que houver. Devolve o snapshot atual. */
  flush(): OfficeSnapshot {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.lastFlush = Date.now();
    const r = this.office.commit();
    if (r.changed) {
      this.writeAll(frame('snapshot', r.snapshot), (v) => frame('snapshot', snapshotParaVisitante(r.snapshot, v)));
      for (const cb of this.snapshotCbs) {
        try {
          cb(r.snapshot);
        } catch {
          // quem escuta não atrapalha a transmissão
        }
      }
    }
    if (r.feed.length) this.writeAll(frame('feed', r.feed), (v) => feedVisivel(feedParaVisitante(r.feed, r.snapshot, v)));
    for (const n of r.notices) {
      // Avisos são do dono: visitante não recebe.
      this.writeAll(frame('notice', n), () => '');
      for (const cb of this.noticeCbs) {
        try {
          cb(n);
        } catch {
          // quem escuta não atrapalha a transmissão
        }
      }
    }
    return r.snapshot;
  }

  /** Snapshot atual (depois de transmitir o que estiver pendente), com `serverTime` de agora. */
  current(): OfficeSnapshot {
    return { ...this.flush(), serverTime: Date.now() };
  }

  private schedule(): void {
    if (this.timer) return;
    const wait = Math.max(0, this.lastFlush + this.throttleMs - Date.now());
    this.timer = setTimeout(() => {
      this.timer = null;
      this.flush();
    }, wait);
    this.timer.unref?.();
  }

  /**
   * Manda para todos. Com `paraVisitante`, quem é visitante recebe o texto dessa função (calculado uma vez por visão;
   * vazio = nada). Sem ela (o ping), todos recebem o mesmo.
   */
  private writeAll(chunk: string, paraVisitante?: (v: Visao) => string): void {
    const cache = new Map<string, string>();
    for (const c of this.clients) {
      if (c.destroyed || c.writableEnded) {
        this.clients.delete(c);
        this.visoes.delete(c);
        continue;
      }
      if (c.writableLength > MAX_BUFFERED) {
        this.clients.delete(c);
        this.visoes.delete(c);
        c.destroy();
        continue;
      }
      const v = paraVisitante ? this.visoes.get(c) : undefined;
      if (v) {
        let texto = cache.get(v.chave);
        if (texto === undefined) cache.set(v.chave, (texto = paraVisitante!(v)));
        if (texto) c.write(texto);
      } else c.write(chunk);
    }
  }
}

/** Frame do feed só se sobrou algum evento para o visitante. */
function feedVisivel(items: FeedItem[]): string {
  return items.length ? frame('feed', items) : '';
}

export function frame(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}
