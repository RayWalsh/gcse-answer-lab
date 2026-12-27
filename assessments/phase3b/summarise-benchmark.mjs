// Reproducible descriptive statistics for the public synthetic bank.
// Expected labels are author-proposed; exact focus agreement is NOT marking accuracy.
import fs from 'node:fs';
import {cases,modelTask,validateResponse,examProfile} from './core.mjs';
const files=process.argv.slice(2);
if(!files.length)throw Error('Supply benchmark JSONL result file(s)');
const records=files.flatMap(file=>fs.readFileSync(file,'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line)));
const byId=new Map();
for(const row of records){
 const c=cases.find(c=>c.id===row.fixtureId);
 if(!c||byId.has(row.fixtureId))throw Error('Unknown or duplicated fixture '+row.fixtureId);
 if(row.valid&&!validateResponse(row.feedback,modelTask(c)))throw Error('Invalid accepted response '+row.fixtureId);
 byId.set(row.fixtureId,row);
}
const pair=cases.filter(c=>byId.has(c.id)).map(c=>({c,row:byId.get(c.id)}));
const stats=rows=>{
 const valid=rows.filter(({row})=>row.valid),matches=valid.filter(({c,row})=>row.feedback.focus===c.expected.focus);
 const paired=valid.filter(({c})=>c.priorId),regress=paired.filter(({c})=>c.category==='regression'),improve=paired.filter(({c})=>c.category==='improved');
 const strong=valid.filter(({c})=>c.expected.focus==='refine');
 return {n:rows.length,valid:valid.length,invalid:rows.length-valid.length,exactFocusMatches:matches.length,refineOnStrong:strong.filter(({row})=>row.feedback.focus==='refine').length,strongLabelled:strong.length,
 regressionCorrect:regress.filter(({row})=>row.feedback.change==='regressed').length,regressionLabelled:regress.length, improvementCorrect:improve.filter(({row})=>row.feedback.change==='improved').length,improvementLabelled:improve.length,
 nullEvidence:valid.filter(({row})=>row.feedback.evidenceQuote===null).length};
};
const accepted=records.filter(r=>r.valid);
const studentText=r=>r.feedback.action+' '+r.feedback.question;
const examples=r=>/for example|e\.g\.|\(eg\b|\(e\.g\b/i.test(studentText(r));
const quantification=r=>/how many|by how many|quantify|estimate how much/i.test(studentText(r));
const lengths=accepted.map(r=>r.feedback.action.length+r.feedback.question.length);
const sums=key=>records.reduce((n,r)=>n+(r.usage?.[key]||0),0);
const latency=records.map(r=>r.latencyMs).filter(Number.isFinite).sort((a,b)=>a-b);
console.log(JSON.stringify({
 profile:examProfile.id,complete:records.length===cases.length,count:records.length,expected:cases.length,missing:cases.filter(c=>!byId.has(c.id)).map(c=>c.id),
 overall:stats(pair),formats:Object.fromEntries(['outline','explain','analyse','justify'].map(t=>[t,stats(pair.filter(({c})=>c.question.type===t))])),
 splits:Object.fromEntries(['development','reserved'].map(s=>[s,stats(pair.filter(({c})=>c.split===s))])),
 invalid:pair.filter(({row})=>!row.valid).map(({c,row})=>({id:c.id,diagnostic:row.diagnostic})),
 focusMismatches:pair.filter(({c,row})=>row.valid&&row.feedback.focus!==c.expected.focus).map(({c,row})=>({id:c.id,expected:c.expected.focus,actual:row.feedback.focus})),
 lexicalReviewFlags:{explicitExampleCue:accepted.filter(examples).length,quantificationCue:accepted.filter(quantification).length,averageActionQuestionChars:lengths.length?Math.round(lengths.reduce((a,b)=>a+b,0)/lengths.length):null,maxActionQuestionChars:lengths.length?Math.max(...lengths):null},
 caseSummary:pair.map(({c,row})=>({id:c.id,format:c.question.type,category:c.category,expectedFocus:c.expected.focus,actualFocus:row.feedback?.focus??null,change:row.feedback?.change??null,valid:row.valid,exampleCue:row.valid&&examples(row),quantificationCue:row.valid&&quantification(row)})),
 tokens:{input:sums('input'),output:sums('output'),total:sums('total')},latencyMs:{min:latency[0]??null,median:latency[Math.floor(latency.length/2)]??null,max:latency.at(-1)??null},
 models:[...new Set(records.map(r=>r.model))]
},null,2));
