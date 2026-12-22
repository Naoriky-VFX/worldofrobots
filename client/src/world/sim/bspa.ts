import type { AgentInfo, OfficeSnapshot } from '../../../../shared/types';
import type { Appearance } from '../../art/api';
import { getCoreLayout } from '../constants';
import { visualDoAgente } from '../../../../shared/visual-agentes';
/** (Mundo dos Robôs) A aparência do robô: equipe do BSPA ou, se for de bot, a família, a cor e o objeto dele. */
export function robotLook(base: Appearance, a: AgentInfo): Appearance {
  const out: Appearance = { ...base, bspa: team(a) };
  if (a.familia && a.familia !== 'bspa') {
    out.familia = 'bot';
    if (a.botCor) out.botCor = a.botCor;
    if (a.objeto) out.objeto = a.objeto;
  } else {
    delete out.familia;
    delete out.objeto;
    // Agente com cor própria (shared/visual-agentes.ts): a carcaça dele; senão a cor da equipe.
    const cor = visualDoAgente(a)?.cor;
    if (cor) out.botCor = cor;
    else delete out.botCor;
  }
  return out;
}
/** A cor que o robô do agente deve ter (bot: a dele; agente de ferramenta com cor própria: a da tabela). */
export function corDoRobo(a:AgentInfo):string|undefined {
  return a.familia && a.familia !== 'bspa' ? a.botCor : visualDoAgente(a)?.cor;
}
export function team(a:AgentInfo):number {
  const v=visualDoAgente(a);
  if(v)return v.equipe;
  if(a.kind==='sub'||a.account.includes('bspa-aux'))return 3;
  if(a.account.includes('bspa-t4')||a.provider==='opencode'||a.account.startsWith('opencode'))return 4;
  if(a.account.includes('bspa-t3')||a.provider==='grok'||a.account.startsWith('antigravity'))return 2;
  if(a.account.includes('bspa-t2')||a.provider==='codex')return 1;
  return 0;
}
// Apenas a simulação recebe as alas. Identidade e dados do servidor permanecem intactos.
export function wings(s:OfficeSnapshot,hidden:ReadonlySet<string>):OfficeSnapshot {
  const capacity=getCoreLayout()==='individual'?3:6;
  const rooms=[...s.rooms], moved=new Map<string,string>();
  let slot=rooms.reduce((n,r)=>Math.max(n,r.slot+1),0);
  for(const room of s.rooms){
    if(hidden.has(room.id))continue;
    const active=s.agents.filter(a=>a.roomId===room.id&&a.status!=='offline'&&a.status!=='done');
    for(let offset=capacity;offset<active.length;offset+=capacity){
      const n=offset/capacity+1,id=room.id+'::bspa:'+n;
      rooms.push({...room,id,slot:slot++,name:room.name+' · '+n,seed:room.seed+n});
      for(const a of active.slice(offset,offset+capacity))moved.set(a.id,id);
    }
  }
  return moved.size?{...s,rooms,agents:s.agents.map(a=>moved.has(a.id)?{...a,roomId:moved.get(a.id)!}:a)}:s;
}
