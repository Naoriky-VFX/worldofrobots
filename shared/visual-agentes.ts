// (Mundo dos Robôs) Cor e formato de cabeça dos agentes que entraram pelos detectores (sources/*/watcher.ts).
// Fonte única: o escritório (client/src/world/sim/bspa.ts) e a Cidade Viva (client/src/world/cidade-viva.ts, que
// manda `botCor` e `equipe` para a cidade) leem daqui.
// As 5 equipes antigas continuam iguais: 0 Claude (laranja, estrela), 1 Codex (menta, visor), 2 Antigravity
// (lavanda, antena suspensa), 3 ajudante/subagente (cinza, cabeça pequena), 4 OpenCode (azul, duas antenas).
// Aqui só entram os agentes novos: cada um com uma cor própria e uma das 5 cabeças.

export interface VisualAgente {
  /** Formato da cabeça: uma das 5 equipes (3 = cabeça pequena, usada nos subagentes). */
  equipe: number;
  /** Cor da carcaça (#rrggbb); ausente = a cor da equipe. */
  cor?: string;
}

/** Slug da ferramenta (o id da conta dos agentes externos) -> visual. */
export const VISUAL_AGENTES: Readonly<Record<string, { equipe: number; cor: string; nome: string }>> = {
  deepseek: { equipe: 1, cor: '#5B6CFF', nome: 'DeepSeek Harness' },
  kilo: { equipe: 4, cor: '#F5D547', nome: 'Kilo Code' },
  cline: { equipe: 1, cor: '#EDEFF5', nome: 'Cline' },
  roo: { equipe: 2, cor: '#FF6FB5', nome: 'Roo Code' },
  copilot: { equipe: 1, cor: '#A3E635', nome: 'GitHub Copilot' },
  hermes: { equipe: 2, cor: '#E5484D', nome: 'Hermes' },
  kiro: { equipe: 2, cor: '#C04CF0', nome: 'Kiro' },
};

/** Ferramenta pelo id da conta ("deepseek", "deepseek-2"...): o maior slug que bate no começo. */
function ferramentaDa(conta: string): string | undefined {
  const c = conta.toLowerCase();
  let achado: string | undefined;
  for (const slug of Object.keys(VISUAL_AGENTES)) {
    if (c.startsWith(slug) && (!achado || slug.length > achado.length)) achado = slug;
  }
  return achado;
}

/** Visual próprio do agente, se ele for de uma ferramenta com cor própria; senão undefined (fica a regra antiga). */
export function visualDoAgente(a: { account?: string; kind?: string }): VisualAgente | undefined {
  const slug = typeof a.account === 'string' ? ferramentaDa(a.account) : undefined;
  if (!slug) return undefined;
  const v = VISUAL_AGENTES[slug];
  return { equipe: a.kind === 'sub' ? 3 : v.equipe, cor: v.cor };
}
