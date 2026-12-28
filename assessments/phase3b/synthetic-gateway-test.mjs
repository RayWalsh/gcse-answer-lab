import assert from 'node:assert/strict';
import {createPilot,listenPrivate,pilotIds} from './synthetic-gateway.mjs';
import {semanticTask32} from './semantic-v32.mjs';
let calls=0;
const mock=async c=>{calls++;const t=semanticTask32(c);const block=segments=>Object.fromEntries(Object.keys(t.assessment.criteria).map(id=>[id,{status:'uncertain',evidenceKey:'none'}]));return {model:'gpt-5-mini-2025-08-07',choices:[{finish_reason:'stop',message:{content:JSON.stringify({current:block(t.answer),previous:t.previousAnswer?block(t.previousAnswer):null})}}]}};
const p=createPilot({invoke:mock,limit:1});
const s=await listenPrivate(p);
try{
 const post=(body,auth=p.token)=>fetch(s.url,{method:'POST',headers:{authorization:'Bearer '+auth,'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await post({fixtureId:pilotIds[0]},'bad')).status,401);
 assert.equal((await post({fixtureId:pilotIds[0],answer:'untrusted data'})).status,400);
 assert.equal((await post({fixtureId:'unknown'})).status,400);
 assert.equal((await post({fixtureId:'x'.repeat(300)})).status,413);
 assert.equal(calls,0);
 const first=await post({fixtureId:pilotIds[0]});assert.equal(first.status,200);const value=await first.json();assert.equal(value.valid,true);assert.equal(value.coaching.focus,'uncertain');
 assert.equal((await post({fixtureId:pilotIds[0]})).status,200);assert.equal(calls,1);
 assert.equal((await post({fixtureId:pilotIds[1]})).status,429);
 const bad=createPilot({invoke:async()=>({model:'wrong'})});const b=await bad.review('Bearer '+bad.token,{fixtureId:pilotIds[0]});assert.equal(b.status,502);assert.equal((await bad.review('Bearer '+bad.token,{fixtureId:pilotIds[0]})).status,409);
 console.log('PASS private synthetic gateway: authentication, exact allowlist, arbitrary-text rejection, body cap, deduplication, quota, verified model and safe abstention');
}finally{await s.close()}
