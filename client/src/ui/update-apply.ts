// "Atualizar agora" (Configurações › Sobre): textos dos passos e do resultado de uma atualização feita pelo servidor
// (server/updates/apply.ts). Só lógica pura: a seção em si fica em version.ts.
import type { UpdateApplyInfo, UpdateApplyJob, UpdateApplyStepId } from '../../../shared/types';
import { tr } from '../../../shared/i18n';

/** Intervalo da consulta do andamento enquanto o servidor trabalha. */
export const APPLY_POLL_MS = 1_000;
/** "O botão aparece?" é perguntado de novo no máximo a cada 15 s (cada pergunta roda git status no servidor). */
export const APPLY_INFO_TTL_MS = 15_000;

export function stepLabel(id: UpdateApplyStepId): string {
  switch (id) {
    case 'check':
      return tr('Conferir a pasta (clone git, sem mudanças locais)');
    case 'fetch':
      return tr('Baixar a versão nova do GitHub');
    case 'merge':
      return tr('Avançar o código até a versão nova');
    case 'deps':
      return tr('Instalar dependências (npm ci, só se mudaram)');
    case 'build':
      return tr('Montar a versão nova (npm run build)');
    case 'restart':
      return tr('Reiniciar o Mundo dos Robôs');
  }
}

const MARKS: Record<UpdateApplyJob['steps'][number]['state'], string> = { pending: '·', running: '…', done: '✓', skipped: '–', failed: '✗' };

export function stepLines(job: UpdateApplyJob): { id: UpdateApplyStepId; state: UpdateApplyJob['steps'][number]['state']; mark: string; text: string }[] {
  return job.steps.map((s) => ({ id: s.id, state: s.state, mark: MARKS[s.state] ?? '·', text: stepLabel(s.id) }));
}

export type ApplyTone = 'pending' | 'ok' | 'warn' | 'new';

/** Linha de resultado embaixo dos passos. */
export function applySummary(job: UpdateApplyJob): { tone: ApplyTone; text: string } {
  switch (job.state) {
    case 'running':
      return { tone: 'pending', text: tr('Atualizando para a v{0}…', [job.target]) };
    case 'restarting':
      return { tone: 'new', text: tr('Versão v{0} pronta. Reiniciando: a página recarrega sozinha quando o servidor voltar.', [job.target]) };
    case 'done':
      if (job.restart === 'manual') return { tone: 'new', text: tr('Versão v{0} pronta. Reinicie o Mundo dos Robôs para terminar.', [job.target]) };
      return { tone: 'ok', text: job.message ? tr('Nada a fazer: {0}.', [job.message]) : tr('Atualização concluída.') };
    case 'failed': {
      const back =
        job.rolledBack === true
          ? tr(' Nada mudou: o Mundo dos Robôs segue na versão de antes.')
          : job.rollbackProblems?.length
            ? tr(' Não deu para desfazer tudo: {0}.', [job.rollbackProblems.join('; ')])
            : '';
      return { tone: 'warn', text: tr('A atualização não foi feita: {0}.{1}', [job.error ?? tr('erro desconhecido'), back]) };
    }
  }
}

/** Continua perguntando o andamento? (no reinício, até o servidor cair e a página recarregar). */
export function shouldPoll(job: UpdateApplyJob | undefined): boolean {
  return job?.state === 'running' || job?.state === 'restarting';
}

// A leitura das respostas do servidor fica em net/update-apply-parse.ts (o store usa sem puxar a interface).
export { parseApplyInfo, parseApplyJob } from '../net/update-apply-parse';
