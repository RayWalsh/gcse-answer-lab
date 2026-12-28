// Assessment evidence. Deliberately holds NO answer text, names or free text.
import {COMMANDS,REQUIRED,SKILLS} from './taxonomy.mjs';
export const SUPPORT=['guided','assisted','independent'];
export const STATUS=['assessed','abstained','unavailable'];
export const CRITERION_STATES=['demonstrated','partial','not_demonstrated','uncertain'];
export function validateEvidence(e){
 const errors=[];
 if(!e||typeof e!=='object')return ['not an object'];
 const allowed=['id','at','source','profile','validated','questionId','topic','command','support','status','criteria','activity','skill'];
 for(const k of Object.keys(e))if(!allowed.includes(k))errors.push('unexpected field '+k);
 for(const k of ['id','source','questionId','topic'])if(typeof e[k]!=='string'||!e[k])errors.push('missing '+k);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(e.at||''))errors.push('bad date');
 // A drill practises one skill and belongs to no command word.
 if(e.activity==='drill'){if(e.command!==null||!(e.skill in SKILLS))errors.push('drill needs a skill and no command');}
 else if(!COMMANDS.includes(e.command)||e.skill!==undefined)errors.push('bad command');
 if(!SUPPORT.includes(e.support))errors.push('bad support');
 if(!STATUS.includes(e.status))errors.push('bad status');
 if(!['written','drill'].includes(e.activity))errors.push('bad activity');
 if(typeof e.validated!=='boolean')errors.push('validated must be boolean');
 if(e.status==='assessed'&&e.activity==='written'){
  const need=REQUIRED[e.command]||[];
  if(!e.criteria||Object.keys(e.criteria).sort().join()!==[...need].sort().join())errors.push('criteria do not match command');
  else if(Object.values(e.criteria).some(s=>!CRITERION_STATES.includes(s)))errors.push('bad criterion state');
 }else if(e.criteria!==null)errors.push('criteria only for assessed written work');
 return errors;
}
// Marks which records are a first, unaided meeting with a question. A question already met in
// any form (drilled, assisted, attempted) cannot later count as independent transfer.
export function annotate(records){
 const seen=new Set(),ids=new Set();
 return [...records].map((r,i)=>[r,i]).sort((a,b)=>a[0].at.localeCompare(b[0].at)||a[1]-b[1]).map(([r])=>r)
  .filter(r=>!validateEvidence(r).length&&!ids.has(r.id)&&(ids.add(r.id),true))
  .map(r=>{const fresh=!seen.has(r.questionId);seen.add(r.questionId);return {...r,fresh,transfer:fresh&&r.support==='independent'&&r.activity==='written'};});
}
