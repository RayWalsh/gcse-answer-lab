import assert from 'node:assert/strict';
import {ownerAllowed,fixtures,makeReview,refineCoach,ids,parsePilotRequest} from './pilot.mjs';
import {cases} from '../assessments/phase3b/core.mjs';
import fs from 'node:fs';
const a='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const h=(oid=a,tid=b,auth='aad')=>new Headers({'x-ms-client-principal':Buffer.from(JSON.stringify({auth_typ:auth,claims:[{typ:'oid',val:oid},{typ:'tid',val:tid}]})).toString('base64')});
assert(ownerAllowed(h(),a,b));assert(!ownerAllowed(h(b),a,b));assert(!ownerAllowed(h(a,a),a,b));assert(!ownerAllowed(h(a,b,'fake'),a,b));assert(!ownerAllowed(new Headers(),a,b));assert(!ownerAllowed(h(),undefined,b));
assert.equal(ids.length,20);assert.equal(fixtures.length,20);assert.equal(new Set(ids).size,20);
const rawRows=fs.readFileSync(new URL('../assessments/phase3b/v32-gateway-2026-12-28.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
const rows=new Map(rawRows.map(r=>[r.fixtureId,r]));
const state=new Map();const ledger={read:async id=>state.get(id),reserve:async id=>{if(state.has(id))return false;state.set(id,{state:'reserved'});return true},finish:async(id,result)=>state.set(id,{state:'done',result})};
let calls=0;
const invoke=async body=>{calls++;const t=JSON.parse(body.messages[1].content);assert(body.max_completion_tokens===1800);const c=cases.find(c=>c.answer===t.answer.map(s=>s.text).join(' '));const r=rows.get(c?.id);if(!r)throw Error();return {model:r.model,choices:[{finish_reason:'stop',message:{content:JSON.stringify(r.assessment)}}],usage:{}}};
const review=makeReview({ledger,invoke});
assert.equal((await review({fixtureId:'bad'})).status,400);assert.equal((await review({fixtureId:ids[0],answer:'untrusted'})).status,400);assert.equal(calls,0);
const pair=await Promise.all([review({fixtureId:ids[0]}),review({fixtureId:ids[0]})]);assert(pair.some(r=>r.status===200));assert(pair.some(r=>r.status===409));assert.equal(calls,1);
const repeat=await makeReview({ledger,invoke})({fixtureId:ids[0]});assert.equal(repeat.body.delivery,'cached');assert.equal(calls,1);
for(const id of ids.slice(1,8)){const r=await review({fixtureId:id});assert.equal(r.status,200);assert.equal(r.body.coaching.focus,rows.get(id).coaching.focus);}
const failure=await review({fixtureId:ids[8]});assert.equal(failure.status,502);assert.equal((await review({fixtureId:ids[8]})).status,409);assert.equal(calls,9);
assert.equal(refineCoach(rows.get('ol17-b2'),cases.find(c=>c.id==='ol17-b2')).coaching.title,'Explain why it is qualitative');
const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');assert(!/<textarea|localStorage|sessionStorage|<input/.test(html));assert(html.includes("JSON.stringify({fixtureId:x.id})"));
console.log('PASS owner claims, tenant, fixed IDs, arbitrary text rejection, concurrent reservation, restart cache, no retries, prompt refinement, synthetic-only UI');

const origin='https://pilot.example.test';
const mk=(body,headers={})=>new Request(origin+'/review',{method:'POST',headers:{origin,'content-type':'application/json',...headers},body});
const payload=JSON.stringify({fixtureId:ids[1]});
assert.deepEqual((await parsePilotRequest(mk(payload),origin)).payload,{fixtureId:ids[1]});
assert.deepEqual((await parsePilotRequest(mk(payload,{'content-length':String(Buffer.byteLength(payload))}),origin)).payload,{fixtureId:ids[1]});
assert.equal((await parsePilotRequest(mk(payload,{'content-length':'0'}),origin)).status,413);
assert.equal((await parsePilotRequest(mk('x'.repeat(129)),origin)).status,413);
assert.equal((await parsePilotRequest(mk(payload,{origin:'https://other.example.test'}),origin)).status,403);
assert.equal((await parsePilotRequest(mk('{bad'),origin)).status,400);
const broken=makeReview({ledger:{read:async()=>{throw Object.assign(new Error('never expose secret'),{code:'identity-403'})}},invoke:async()=>{throw Error('should never invoke')}});
assert.equal((await broken({fixtureId:ids[1]})).body.diagnostic,'identity-403');
console.log('PASS body limits with absent/mismatched length, origin, invalid JSON, bounded diagnostic codes');

assert(html.includes("referrerPolicy:'same-origin'"));assert(html.includes("credentials:'same-origin'"));assert(fs.readFileSync(new URL('function.mjs',import.meta.url),'utf8').includes("'referrer-policy':'same-origin'"));
