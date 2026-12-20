// (Mundo dos Robôs) Vocabulário do conector de bots, comum ao servidor (server/bots/) e ao cliente.
// O protocolo está em docs/CONECTOR-DE-BOTS.md.

/** Objetos que um robô de bot pode segurar: a "cara" da função dele. A arte desenha cada um (ObjetoRobo). */
export const OBJETOS_ROBO = [
  'antena', 'cartoes', 'claquete', 'seta', 'balao', 'coracao', 'livro', 'lupa', 'carimbo', 'lousa', 'cubo_luz',
  'prancheta', 'microfone', 'lua', 'fichario', 'caderninho', 'calculadora', 'pasta', 'envelope', 'cofre', 'grafico',
  'engrenagem', 'escudo', 'fone', 'chave', 'relogio', 'nenhum',
] as const;
export type ObjetoRoboId = (typeof OBJETOS_ROBO)[number];

/** O que um robô de bot está fazendo. */
export const BOT_EVENTOS = ['trabalhando', 'parado', 'erro'] as const;
export type BotEventoNome = (typeof BOT_EVENTOS)[number];

/** Slug de bot e de robô: letras minúsculas, números e hífen (ex.: "geralt", "pre-analise"). */
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
/** Cor em hex de 6 dígitos (#22d3ee). */
export const COR_RE = /^#[0-9a-fA-F]{6}$/;

/** Família fixa dos agentes de programação. */
export const FAMILIA_BSPA = 'bspa';
/** Prefixo dos ids de sala (prédio) e de robô dos bots: "bot:geralt", "bot:geralt:entrada". */
export const BOT_PREFIXO = 'bot:';

export function salaDoBot(bot: string): string {
  return `${BOT_PREFIXO}${bot}`;
}

export function idDoRobo(bot: string, robo: string): string {
  return `${BOT_PREFIXO}${bot}:${robo}`;
}

/** Botão "Mundo": todas as famílias juntas. */
export const FAMILIA_MUNDO = 'mundo';

/** Família de um agente ou sala: a do bot, ou "bspa" para os agentes de programação. */
export function familiaDe(x: { familia?: string }): string {
  return x.familia || FAMILIA_BSPA;
}

/** Passa no filtro de família da barra ("mundo" deixa passar todas). */
export function naFamilia(x: { familia?: string }, filtro: string | undefined): boolean {
  return !filtro || filtro === FAMILIA_MUNDO || familiaDe(x) === filtro;
}
