import assert from 'node:assert/strict';
import {cases} from './core.mjs';
import {allRubrics,semanticTask,semanticRequest,validateAssessment,coachFromAssessment,chooseFocus,revisionDirection,interpretSemantic} from './semantic-v3.mjs';
const get=id=>cases.find(c=>c.id===id);
assert.equal(Object.keys(allRubrics).length,82);
for(const c of cases){
 const t=semanticTask(c),body=semanticRequest(c,'lumi');
 assert(!JSON.stringify(body).includes('illustrative":{"strength'));
 assert(!('expected' in t));assert(!('school' in t));assert(!('fixtureId' in t));
 assert.deepEqual(Object.keys(t.assessment.criteria),allRubrics[c.questionId].criterionIds);
 assert.equal(body.response_format.json_schema.strict,true);
 if(c.question.type==='explain')assert(!('context' in t.assessment.criteria));
 if(c.question.type==='outline')assert(!('development' in t.assessment.criteria));
 if(c.question.type==='analyse')assert(!('judgement' in t.assessment.criteria));
}
const row=(status,quote=null)=>({status,quote});
function sample(c,overrides={},previousOverrides={}){
 const task=semanticTask(c),base=(answer,override)=>Object.fromEntries(Object.keys(task.assessment.criteria).map(id=>[id,override[id]||row('demonstrated',answer.slice(0,30))]));
 return {current:base(task.answer,overrides),previous:task.previousAnswer===null?null:base(task.previousAnswer,previousOverrides)};
}
function coach(c,assessment){return coachFromAssessment(assessment,semanticTask(c),allRubrics[c.questionId]);}
// Mock semantic outputs, intentionally not a live model-quality measurement.
for(const c of cases.filter(c=>c.expected.focus==='refine')){
 const a=sample(c);assert(validateAssessment(a,semanticTask(c)));const r=coach(c,a);
 assert.equal(r.focus,'refine',c.id);assert.equal(r.hint,null);assert.match(r.question,/move on/);
}
const a=get('ex1-b1'),t=semanticTask(a),partial=sample(a,{point:row('partial','AI chatbot'),reason:row('not_demonstrated'),development:row('not_demonstrated')});
assert.equal(coach(a,partial).focus,'point');
const inaccurate=sample(a,{accuracy:row('not_demonstrated','AI chatbot')});assert.equal(coach(a,inaccurate).focus,'accuracy');
const vague=sample(a,{accuracy:row('uncertain'),point:row('not_demonstrated')});assert.equal(coach(a,vague).focus,'point');
const ambiguous=sample(a,{reason:row('uncertain')});assert.equal(coach(a,ambiguous).focus,'uncertain');
assert(!validateAssessment(sample(a,{reason:row('demonstrated','invented answer')}),t));
assert(!validateAssessment(sample(a,{reason:row('partial')}),t));
assert(!validateAssessment(sample(a,{accuracy:row('not_demonstrated')}),t));
assert(!validateAssessment({...partial,marks:3},t));
assert(!validateAssessment({...partial,previous:partial.current},t));
assert.equal(coach(a,{current:{}}).focus,'uncertain');
assert.equal(coach(a,{current:{}}).criterionStates,null);
const j=get('ju15-b2'),improve=sample(j,{}, {depth:row('not_demonstrated'),tradeoff:row('not_demonstrated')});
assert.equal(revisionDirection(improve),'improved');assert.equal(chooseFocus(improve),'refine');
const reg=get('ju22-b3'),regressed=sample(reg,{reason:row('not_demonstrated'),tradeoff:row('not_demonstrated')});
assert.equal(revisionDirection(regressed),'regressed');assert.equal(chooseFocus(regressed),'regression');
const mixed=sample(j,{reason:row('partial',j.answer.slice(0,20))},{tradeoff:row('not_demonstrated')});assert.equal(revisionDirection(mixed),'mixed');
const response={choices:[{finish_reason:'stop',message:{content:JSON.stringify(improve)}}]};
assert(interpretSemantic(response,j).valid);assert(!interpretSemantic({...response,choices:[{finish_reason:'length',message:response.choices[0].message}]},j).valid);
console.log('PASS: 82 rubrics, 80 synthetic request contracts, 32 sufficient-answer mocked stop cases, revision, evidence validation, invalid-response fallback. No live inference.');
