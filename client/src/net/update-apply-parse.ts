// (Mundo dos Robôs) Leitura das respostas de /api/updates/apply, separada da interface (ui/update-apply.ts) para o
// store poder usar sem importar nada de ui/.
import type { UpdateApplyInfo, UpdateApplyJob, UpdateApplyStepId } from '../../../shared/types';

const STEP_IDS = new Set<UpdateApplyStepId>(['check', 'fetch', 'merge', 'deps', 'build', 'restart']);
const STEP_STATES = new Set(['pending', 'running', 'done', 'skipped', 'failed']);
const JOB_STATES = new Set(['running', 'restarting', 'done', 'failed']);

function parseJob(v: unknown): UpdateApplyJob | undefined {
  const j = v as Partial<UpdateApplyJob> | null;
  if (!j || typeof j !== 'object' || !JOB_STATES.has(j.state as string) || typeof j.target !== 'string' || !Array.isArray(j.steps)) return undefined;
  const steps = j.steps.filter((s) => s && STEP_IDS.has(s.id) && STEP_STATES.has(s.state));
  const str = (x: unknown) => (typeof x === 'string' ? x : undefined);
  return {
    state: j.state!,
    target: j.target,
    startedAt: typeof j.startedAt === 'number' ? j.startedAt : 0,
    finishedAt: typeof j.finishedAt === 'number' ? j.finishedAt : undefined,
    steps,
    restart: j.restart === 'auto' || j.restart === 'manual' ? j.restart : undefined,
    message: str(j.message),
    error: str(j.error),
    output: str(j.output),
    rolledBack: typeof j.rolledBack === 'boolean' ? j.rolledBack : undefined,
    rollbackProblems: Array.isArray(j.rollbackProblems) ? j.rollbackProblems.filter((p): p is string => typeof p === 'string') : undefined,
  };
}

/** Resposta do GET /api/updates/apply (null: servidor antigo ou resposta torta). */
export function parseApplyInfo(v: unknown): UpdateApplyInfo | null {
  const i = v as Partial<UpdateApplyInfo> | null;
  if (!i || typeof i !== 'object' || typeof i.supported !== 'boolean') return null;
  return {
    supported: i.supported,
    reason: typeof i.reason === 'string' ? i.reason : undefined,
    blocked: typeof i.blocked === 'string' ? i.blocked : undefined,
    job: parseJob(i.job),
  };
}

export { parseJob as parseApplyJob };
