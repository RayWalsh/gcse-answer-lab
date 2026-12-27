// Descriptive regression against public authored labels, NOT examiner accuracy.
import fs from 'node:fs';
import {cases} from './core.mjs';
import {semanticProfile,semanticTask,validateAssessment,coachFromAssessment,allRubrics} from './semantic-v3.mjs';
import {semanticProfile31,semanticTask31,diagnose31,coach31} from './semantic-v31.mjs';
import {semanticProfile32,semanticTask32,diagnose32,coach32} from './semantic-v32.mjs';
const paths=process.argv.slice(2);if(!paths.length)throw Error('Provide synthetic JSONL result files');
const rows=paths.flatMap(path=>fs.readFileSync(path,'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse));
const profile=rows[0]?.profile;if(![semanticProfile,semanticProfile31,semanticProfile32].includes(profile))throw Error('Unknown semantic profile');
const is31=profile===semanticProfile31,is32=profile===semanticProfile32;
const seen=new Set();
const review=rows.map(r=>{
 const c=cases.find(x=>x.id===r.fixtureId);if(!c||seen.has(r.fixtureId)||r.profile!==profile)throw Error('Unknown, duplicate or wrong-profile fixture '+r.fixtureId);seen.add(r.fixtureId);
 const t=semanticTask(c),valid=is32?diagnose32(r.assessment,semanticTask32(c))===null:is31?diagnose31(r.assessment,semanticTask31(c))===null:validateAssessment(r.assessment,t);
 if(valid!==r.valid)throw Error('Inconsistent validated status '+r.fixtureId);
 const coaching=is32?coach32(r.assessment,c):is31?coach31(r.assessment,c):coachFromAssessment(r.assessment,t,allRubrics[c.questionId]);
 if(JSON.stringify(coaching)!==JSON.stringify(r.coaching))throw Error('Coaching does not match deterministic renderer '+r.fixtureId);
 return {id:c.id,format:c.question.type,category:c.category,expected:c.expected.focus,actual:coaching.focus,change:coaching.change,valid,diagnostic:r.diagnostic,statuses:Object.fromEntries(Object.entries(r.assessment?.current??{}).map(([id,row])=>[id,row.status]))};
});
const valid=review.filter(x=>x.valid);
const count=(category,change)=>({n:review.filter(x=>x.category===category).length,correct:valid.filter(x=>x.category===category&&x.change===change).length});
const strong=review.filter(x=>x.expected==='refine'),tokens=k=>rows.reduce((s,r)=>s+(r.usage?.[k]||0),0);
console.log(JSON.stringify({profile,count:rows.length,complete:rows.length===cases.length,valid:valid.length,invalid:review.length-valid.length,strong:{n:strong.length,refine:strong.filter(x=>x.valid&&x.actual==='refine').length},exactFocusMatches:valid.filter(x=>x.actual===x.expected).length,improved:count('improved','improved'),regressed:count('regression','regressed'),tokens:{input:tokens('input'),output:tokens('output'),total:tokens('total')},review},null,2));
