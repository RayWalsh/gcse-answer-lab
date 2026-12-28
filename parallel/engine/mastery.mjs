// Deterministic mastery stages. XP, time, completions and self-review are not inputs.
import {COMMANDS,REQUIRED,SKILLS,STAGES} from './taxonomy.mjs';
import {annotate} from './evidence.mjs';
export const RULES=Object.freeze({
 developingAssisted:2,   // successes with support, if no unaided success yet
 independentQuestions:2, // successes on different unseen questions, unaided
 consistentQuestions:4,consistentTopics:2,consistentSpanDays:7,
 window:5,windowSuccess:0.8,slipStreak:2
});
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
// success | miss | partial | null (nothing learnt, e.g. uncertain)
export function outcomeOf(record,criteria){
 if(record.status!=='assessed'||record.activity!=='written')return null;
 const states=criteria.filter(c=>c in record.criteria).map(c=>record.criteria[c]);
 if(!states.length||states.includes('uncertain'))return null;
 if(states.every(s=>s==='demonstrated'))return 'success';
 return states.includes('not_demonstrated')?'miss':'partial';
}
export function stageFor(records,criteria,{drills=[]}={}){
 const obs=records.map(r=>({r,o:outcomeOf(r,criteria)})).filter(x=>x.o);
 const ind=obs.filter(x=>x.r.transfer);
 const okInd=ind.filter(x=>x.o==='success'),okAny=obs.filter(x=>x.o==='success');
 const distinct=list=>new Set(list.map(x=>x.r.questionId)).size;
 let stage=(obs.length||drills.length)?'learning':'not_assessed';
 if(okInd.length>=1||distinct(okAny)>=RULES.developingAssisted)stage='developing';
 if(distinct(okInd)>=RULES.independentQuestions)stage='independent';
 const recent=ind.slice(-RULES.window);
 if(distinct(okInd)>=RULES.consistentQuestions&&new Set(okInd.map(x=>x.r.topic)).size>=RULES.consistentTopics
  &&days(okInd[0].r.at,okInd.at(-1).r.at)>=RULES.consistentSpanDays
  &&recent.filter(x=>x.o==='success').length/recent.length>=RULES.windowSuccess)stage='consistent';
 // One slip never demotes. Two unaided misses in a row drop one stage, never below learning.
 const tail=ind.slice(-RULES.slipStreak);
 const refresh=tail.length===RULES.slipStreak&&tail.every(x=>x.o==='miss');
 if(refresh&&STAGES.indexOf(stage)>STAGES.indexOf('learning'))stage=STAGES[STAGES.indexOf(stage)-1];
 const last=obs.slice(-4).map(x=>x.o);
 return {stage,refresh,mixed:last.includes('success')&&last.includes('miss'),
  observations:obs.length,independentSuccesses:distinct(okInd),assistedSuccesses:distinct(okAny.filter(x=>!x.r.transfer)),
  lastSuccessAt:okAny.at(-1)?.r.at??null,lastAt:obs.at(-1)?.r.at??null,
  provisional:obs.some(x=>!x.r.validated)};
}
export function computeMastery(records){
 const all=annotate(records);
 const command=Object.fromEntries(COMMANDS.map(c=>[c,stageFor(all.filter(r=>r.command===c),REQUIRED[c])]));
 const skill=Object.fromEntries(Object.entries(SKILLS).map(([k,v])=>[k,stageFor(all,v.criteria,{drills:all.filter(r=>r.skill===k)})]));
 const unaided=all.filter(r=>r.transfer&&r.status==='assessed');
 const transfer={attempts:unaided.length,successes:unaided.filter(r=>outcomeOf(r,REQUIRED[r.command])==='success').length};
 return {command,skill,transfer,records:all,abstained:all.filter(r=>r.status!=='assessed').length};
}
// Celebrate each (area, stage) once, ever. Demotion then recovery never re-rewards.
export function newMilestones(mastery,ledger=[]){
 const have=new Set(ledger),out=[];
 for(const [group,areas] of [['command',mastery.command],['skill',mastery.skill]])
  for(const [name,m] of Object.entries(areas))
   for(const stage of STAGES.slice(2,STAGES.indexOf(m.stage)+1)){const key=`${group}:${name}:${stage}`;if(!have.has(key))out.push(key);}
 return out;
}
