// Explainable, deterministic recommendations. Every item carries the rule and the reason.
import {COMMANDS,REQUIRED,SKILLS,STAGES} from './taxonomy.mjs';
import {computeMastery,outcomeOf} from './mastery.mjs';
export const REINFORCE_AFTER_DAYS=14;
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const atLeast=(m,s)=>STAGES.indexOf(m.stage)>=STAGES.indexOf(s);
export function unseen(catalogue,records,command,topic){
 const met=new Set(records.map(r=>r.questionId));
 const list=catalogue.questions.filter(q=>q.command===command&&!met.has(q.id));
 return list.find(q=>q.topic===topic)||list[0]||null;
}
export function weakness(records){
 const recent=records.filter(r=>r.status==='assessed'&&r.activity==='written').slice(-5);
 const counts=Object.entries(SKILLS).map(([key,s],order)=>{
  const obs=recent.map(r=>outcomeOf(r,s.criteria)).filter(Boolean);
  return {key,order,label:s.label,failures:obs.filter(o=>o!=='success').length,seen:obs.length,latest:obs.at(-1)};
 }).filter(w=>w.failures>=2&&w.latest!=='success'); // recurring AND not since fixed
 return counts.sort((a,b)=>b.failures-a.failures||a.order-b.order)[0]||null;
}
// Highest command word worth attempting: the next one opens once the previous is Developing.
export function frontier(mastery){
 let last=COMMANDS[0];
 for(const c of COMMANDS){last=c;if(!atLeast(mastery.command[c],'developing'))break;}
 return last;
}
export function recommend({records=[],catalogue,today,unfinished=null,topic='1.1',lastActivity=null}){
 const m=computeMastery(records),all=m.records,out=[];
 const add=(rule,destination,type,title,why,extra={})=>out.push({rule,destination,type,title,why,...extra});
 const independent=(rule,command,title,why)=>{const q=unseen(catalogue,all,command,topic);if(q)add(rule,'lab','challenge',title,why,{command,questionId:q.id});};
 const drill=(rule,skill,title,why)=>{const d=catalogue.drills.find(d=>d.skill===skill&&d.id!==lastActivity);if(d)add(rule,'training','drill',title,why,{skill,drillId:d.id});};
 if(unfinished)add('resume','journey','resume','Finish your saved answer','You already started this one. It is saved where you left it.',{questionId:unfinished.questionId});
 const written=all.filter(r=>r.activity==='written'&&r.status==='assessed');
 if(!written.length){
  independent('starter','outline','Try one short answer','I have not seen enough of your writing to suggest a focus yet. One 2-mark answer is a good start.');
 }else{
  const tail=written.filter(r=>r.support==='independent').slice(-2);
  const struggling=tail.length===2&&tail.every(r=>outcomeOf(r,REQUIRED[r.command])==='miss');
  const w=weakness(all);
  if(struggling)drill('confidence',w?.key||'reasoning','A quick win first','The last two were tough. A short exercise on one skill, then try writing again.');
  else if(w)drill('weakness',w.key,`Practise: ${w.label.toLowerCase()}`,`This needed work in ${w.failures} of your last ${w.seen} assessed answers.`);
  if(struggling){const easier=COMMANDS.find(c=>atLeast(m.command[c],'developing'))||'outline';independent('confidence',easier,`Then a ${easier} answer`,'A shorter question you have shown you can handle.');}
  for(const c of COMMANDS)if(m.command[c].refresh)independent('refresh',c,`Refresh ${c}`,'Two recent unaided answers missed something. A fresh question will rebuild it.');
  for(const c of COMMANDS){
   const s=m.command[c];
   if(s.stage==='developing'&&!s.refresh&&!struggling)independent('prove',c,`Show you can ${c} on your own`,s.independentSuccesses?'One more unaided success on a new question would show it is secure.':'You have done this with help. Now try a new question without it.');
  }
  for(const c of COMMANDS){
   const s=m.command[c];
   if(!s.refresh&&atLeast(s,'independent')&&s.lastSuccessAt&&days(s.lastSuccessAt,today)>=REINFORCE_AFTER_DAYS)independent('spaced',c,`Keep ${c} sharp`,`It has been ${days(s.lastSuccessAt,today)} days. A new question checks it has stuck.`);
  }
  const next=frontier(m);
  if(!struggling&&!atLeast(m.command[next],'developing'))independent('progress',next,`Next challenge: ${next}`,m.command[next].stage==='not_assessed'?'You are ready to try the next command word.':'Keep building this command word with a new question.');
 }
 if(all.at(-1)?.status==='abstained')add('uncertain','lab','note','Your last answer could not be assessed','That is not a mark against you. Try a new question, or show the answer to your teacher.');
 const mission=catalogue.missions.find(x=>!x.done&&x.topic===topic)||catalogue.missions.find(x=>!x.done)||null;
 return {items:dedupe(out),syllabus:mission,mastery:m};
}
function dedupe(items){
 const seen=new Set();
 return items.filter(i=>{const key=i.questionId||i.drillId||i.type+i.rule;return !seen.has(key)&&(seen.add(key),true);});
}
