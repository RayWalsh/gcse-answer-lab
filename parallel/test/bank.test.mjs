import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../calibration/bank/index.mjs';
import {questionCriteria} from '../calibration/criteria.mjs';
import {phase3b} from '../phase3b-pin.mjs';
const p=await phase3b();
const want={strong:4,concise:3,alternative:3,incomplete:3,superficial:2,incorrect:2,weak_application:2,ambiguous:1};

test('20 Analyse and 20 Justify with the requested category mix',()=>{
 assert.equal(cases.length,40);
 assert.equal(new Set(cases.map(c=>c.id)).size,40);
 for(const command of ['analyse','justify']){
  const got={};for(const c of cases.filter(c=>c.command===command))got[c.category]=(got[c.category]||0)+1;
  assert.deepEqual(got,want,command);
 }
});
test('evidence is literal student text; expectations are complete',()=>{
 for(const c of cases){
  for(const e of c.expected.evidence)assert.ok(c.answer.includes(e),`${c.id}: evidence not in answer: ${e}`);
  assert.ok(c.expected.evidence.length,c.id);
  assert.ok(c.expected.lumiFeedback&&c.expected.alternatives,c.id);
  assert.equal(c.expected.missingCriterion===null,['sufficient','uncertain'].includes(c.expected.outcome),c.id+' missing criterion vs outcome');
  assert.equal(c.expected.improvementOptional,c.expected.outcome==='sufficient',c.id);
  if(c.expected.outcome==='sufficient')assert.ok(Object.values(c.expected.criteria).every(s=>s==='demonstrated'),c.id);
 }
});
test('questions exist with matching command and marks, and are unused by the frozen 80',()=>{
 const used=new Set(p.bank.map(b=>b.questionId));
 for(const c of cases){
  const q=p.questions.find(q=>q.id===c.questionId);
  assert.equal(q.type,c.command,c.id);assert.equal(q.marks,c.marks,c.id);
  assert.ok(!used.has(c.questionId),c.id+' reuses a frozen benchmark question');
  assert.ok(questionCriteria[c.questionId],c.questionId);
  if(q.options)assert.deepEqual([...q.options],questionCriteria[c.questionId].options,c.questionId);
 }
});
test('no calibration answer duplicates a frozen benchmark answer',()=>{
 const frozen=new Set(p.bank.map(b=>b.answer.trim().toLowerCase()));
 for(const c of cases)assert.ok(!frozen.has(c.answer.trim().toLowerCase()),c.id);
});
