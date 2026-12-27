import assert from 'node:assert/strict';
import {cases} from './core.mjs';
import {evidenceSegments,semanticTask31,semanticRequest31,diagnose31,coach31,interpretSemantic31} from './semantic-v31.mjs';
for(const c of cases){
 const t=semanticTask31(c);assert(t.answer.every(s=>c.answer.includes(s.text)&&s.text.length<=200));
 const prior=cases.find(x=>x.id===c.priorId);if(prior)assert(t.previousAnswer.every(s=>prior.answer.includes(s.text)&&s.text.length<=200));
 assert(!('expected'in t));assert(!('school'in t));
 const body=semanticRequest31(c,'lumi');assert(body.response_format.json_schema.strict);
}
assert(evidenceSegments('x'.repeat(450),'C').every(s=>s.text.length<=200));
const c=cases.find(c=>c.id==='an1-b2'),t=semanticTask31(c);
const block=(segments)=>Object.fromEntries(Object.keys(t.assessment.criteria).map(id=>[id,{status:'demonstrated',evidenceIds:[segments[0].id]}]));
const good={current:block(t.answer),previous:block(t.previousAnswer)};
assert.equal(diagnose31(good,t),null);assert.equal(coach31(good,c).focus,'refine');
const wrong=structuredClone(good);wrong.current.reason.evidenceIds=['P1'];assert.match(diagnose31(wrong,t),/invalid-evidence-ids/);assert.equal(coach31(wrong,c).focus,'uncertain');
const absent=structuredClone(good);absent.current.reason.evidenceIds=[];assert.match(diagnose31(absent,t),/missing-evidence/);
const extra={...good,marks:6};assert.equal(diagnose31(extra,t),'root-keys');
const first=cases[0],ft=semanticTask31(first),a={current:Object.fromEntries(Object.keys(ft.assessment.criteria).map(id=>[id,{status:id==='reason'?'not_demonstrated':'demonstrated',evidenceIds:id==='reason'?[]:['C1']}])),previous:null};
assert.match(coach31(a,first).question,/business opportunity/);
const liveShape={choices:[{finish_reason:'stop',message:{content:JSON.stringify(good)}}]};
assert(interpretSemantic31(liveShape,c).valid);assert(!interpretSemantic31({...liveShape,choices:[{finish_reason:'stop',message:{content:JSON.stringify(wrong)}}]},c).valid);
console.log('PASS: 80 segmented synthetic inputs, exact source spans, cross-answer ID rejection, missing evidence, schema, fallback and opportunity-specific prompt. No network.');
