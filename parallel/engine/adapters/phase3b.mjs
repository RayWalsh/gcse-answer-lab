// Phase 3B (v3.x interpretSemantic output) -> evidence. Reads only criterion statuses:
// no model prose, no quotes, no answer text crosses this boundary.
import {REQUIRED,COMMANDS} from '../taxonomy.mjs';
import {validateEvidence,CRITERION_STATES} from '../evidence.mjs';
export function fromPhase3b(result,context,{validated=false}={}){
 const {id,at,questionId,topic,command,support}=context;
 const base={id,at,questionId,topic,command,support,activity:'written',source:'phase3b',profile:String(result?.profile||'unknown'),validated:validated===true};
 const abstain=(status='abstained')=>({...base,status,criteria:null});
 if(!result)return abstain('unavailable');
 if(result.valid!==true||!result.assessment?.current||!COMMANDS.includes(command))return abstain();
 const current=result.assessment.current,need=REQUIRED[command];
 if(Object.keys(current).sort().join()!==[...need].sort().join())return abstain();
 if(need.some(c=>!CRITERION_STATES.includes(current[c]?.status)))return abstain();
 const e={...base,status:'assessed',criteria:Object.fromEntries(need.map(c=>[c,current[c].status]))};
 return validateEvidence(e).length?abstain():e;
}
// Contract only. A live adapter needs the approved authenticated backend and privacy gates.
export const liveExaminer=Object.freeze({name:'phase3b-live',validated:false,profile:'not-connected',
 async assess(){throw Error('No live examiner is connected. Requires explicit approval.');}});
