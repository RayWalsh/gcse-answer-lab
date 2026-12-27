import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cases} from './core.mjs';
import {semanticTask31,diagnose31} from './semantic-v31.mjs';
import {statusList} from './semantic-v3.mjs';
import {semanticTask32,semanticRequest32,diagnose32,coach32,interpretSemantic32,evidenceKeys,instruction32} from './semantic-v32.mjs';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const frozen=execFileSync(process.execPath,[here('./resume-v31.mjs'),'--jsonl',here('./v31-azure-full-2026-12-27.jsonl')],{encoding:'utf8'}).trim().split('\n').map(JSON.parse);
// Lightweight portable evaluator for the exact supported subset used by schema32.
function allows(s,value,root){
 if(s.$ref)return allows(root.$defs[s.$ref.split('/').at(-1)],value,root);
 if(s.anyOf)return s.anyOf.some(x=>allows(x,value,root));
 if(s.type==='null')return value===null;
 if(s.type==='string')return typeof value==='string'&&(!s.enum||s.enum.includes(value));
 if(s.type==='object')return value!==null&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===s.required.length&&s.required.every(k=>Object.hasOwn(value,k)&&allows(s.properties[k],value[k],root));
 throw Error('Unexpected schema feature');
}
const encode=a=>Object.fromEntries(Object.entries(a).map(([side,block])=>[side,block===null?null:Object.fromEntries(Object.entries(block).map(([id,row])=>[id,{status:row.status,evidenceKey:row.evidenceIds.join('+')||'none'}]))]));
const response=(a,finish_reason='stop')=>({choices:[{finish_reason,message:{content:JSON.stringify(a)}}]});
const good=(t)=>Object.fromEntries(['current','previous'].map(side=>{
 const segments=side==='current'?t.answer:t.previousAnswer;
 return [side,segments===null?null:Object.fromEntries(Object.keys(t.assessment.criteria).map(id=>[id,{status:'uncertain',evidenceKey:'none'}]))];
}));
const fallback=(a,c,s)=>{
 assert(!allows(s,a,s),c.id+' invalid schema passed');
 assert(diagnose32(a,semanticTask32(c)),c.id+' invalid local validation passed');
 const r=interpretSemantic32(response(a),c);
 assert.equal(r.valid,false);assert.equal(r.assessment,null);assert.equal(r.coaching.focus,'uncertain');assert.equal(r.coaching.hint,null);assert.equal(r.coaching.criterionStates,null);
};
assert(instruction32.includes('accuracy uncertain')&&!instruction32.includes('evidenceIds'));
assert.equal(frozen.length,80);assert.equal(frozen.filter(r=>r.valid).length,73);
const proxyFailures={
 'ol22-b4':'missing','an9-b3':'invalid','an16-b3':'missing','ju10-b1':'missing',
 'ju15-b3':'invalid','ju22-b2':'invalid','ju22-b4':'invalid'
};
let rowChecks=0,unchanged=0,failureChecks=0;
for(const c of cases){
 const t=semanticTask32(c),old=semanticTask31(c),request=semanticRequest32(c,'lumi'),schema=request.response_format.json_schema.schema;
 assert(request.response_format.json_schema.strict);assert.equal(request.messages[0].role,'developer');assert(!('expected' in t)&&!('illustrative' in t)&&!('school' in t));
 assert.deepEqual({...t,examProfile:old.examProfile},old,'Only transport/profile may change at step 1');
 assert(!JSON.stringify(schema).includes('minItems')&&!JSON.stringify(schema).includes('uniqueItems'));
 const base=good(t);assert(allows(schema,base,schema));assert.equal(diagnose32(base,t),null);
 // Exhaust all enum candidates across statuses and each side, including hostile reference forms.
 for(const [side,segments] of [['current',t.answer],['previous',t.previousAnswer]]){
  if(segments===null)continue;
  const keys=evidenceKeys(segments);
  assert.equal(keys.length,new Set(keys).size);
  for(const id of Object.keys(t.assessment.criteria)){
   for(const status of statusList){
    for(const evidenceKey of ['none',...keys,'','C999','P999',side==='current'?'P1':'C1',segments[0].id+'+'+segments[0].id,'C1+C2+C3+C4','none+C1',null,[],['C1']]){
     const a=structuredClone(base);a[side][id]={status,evidenceKey};
     const required=['demonstrated','partial'].includes(status)||(id==='accuracy'&&status==='not_demonstrated');
     const expected=keys.includes(evidenceKey)||(!required&&evidenceKey==='none');
     assert.equal(allows(schema,a,schema),expected,c.id+' schema '+side+' '+id+' '+status+' '+evidenceKey);
     assert.equal(diagnose32(a,t)===null,expected,c.id+' validator '+side+' '+id+' '+status+' '+evidenceKey);
     rowChecks++;
    }
   }
  }
 }
 const historical=frozen.find(r=>r.fixtureId===c.id);
 if(historical.valid){
  const a=encode(historical.assessment);assert(allows(schema,a,schema));assert.equal(diagnose32(a,t),null);
  assert.deepEqual(coach32(a,c),historical.coaching,'Transport-only change must not alter accepted coaching: '+c.id);unchanged++;
 }else{
  const kind=proxyFailures[c.id];assert(kind);assert.match(historical.diagnostic,new RegExp(kind==='missing'?'missing-evidence':'invalid-evidence-ids'));
  // These are constructed proxies for retained diagnostic classes, NOT recovered model payloads.
  const a=structuredClone(base);
  a.current.accuracy={status:'not_demonstrated',evidenceKey:kind==='missing'?'none':'C999'};
  fallback(a,c,schema);failureChecks++;
  if(kind==='invalid'){
   for(const key of [t.answer[0].id+'+'+t.answer[0].id,'C1+C2+C3+C4','P1']){
    a.current.accuracy.evidenceKey=key;fallback(a,c,schema);failureChecks++;
   }
  }
  // Honest absence/uncertainty is representable without inventing an accuracy evidence reference.
  assert(allows(schema,base,schema));assert.equal(coach32(base,c).focus,'uncertain');
 }
 // Malformed transport must be rejected; no attempt to reinterpret or repair it.
 const malformed=[{...base,marks:9},{...base,current:{}},{...base,current:{...base.current,accuracy:{...base.current.accuracy,quote:'made up'}}},{...base,previous:t.previousAnswer===null?base.current:null}];
 for(const a of malformed)fallback(a,c,schema);
 assert.equal(interpretSemantic32(response(base,'length'),c).valid,false);
 assert.equal(interpretSemantic32({choices:[{finish_reason:'stop',message:{content:'not JSON'}}]},c).diagnostic,'invalid-json');
 assert.equal(interpretSemantic32({choices:[{finish_reason:'stop',message:{refusal:'refused',content:JSON.stringify(base)}}]},c).diagnostic,'refusal');
}
assert.equal(unchanged,73);
assert.equal(failureChecks,19);
assert.throws(()=>evidenceKeys(Array.from({length:5},(_,i)=>({id:'C'+(i+1)}))));
assert.deepEqual(evidenceKeys([]),[]);
console.log('PASS: 80 fixture contracts; '+rowChecks+' schema/validator checks; 73 historical accepted results unchanged; 7 historical failure classes exercised using '+failureChecks+' constructed rejection proxies. No network or live model retest.');
