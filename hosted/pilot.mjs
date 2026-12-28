// Isolated synthetic pilot. Never accept arbitrary learner input or use the production app.
import {cases,read} from '../assessments/phase3b/core.mjs';
import {semanticRequest32,interpretSemantic32} from '../assessments/phase3b/semantic-v32.mjs';
import vm from 'node:vm';
export const ids=Object.freeze(['ol1-b2','ol5-b5','ol17-b2','ol22-b3','ex1-b3','ex10-b5','ex16-b1','ex20-b2','an1-b2','an1-b4','an9-b5','an16-b1','an22-b3','an22-b4','ju1-b2','ju1-b5','ju10-b1','ju15-b3','ju22-b2','ju22-b3']);
const known=new Map(cases.filter(c=>ids.includes(c.id)).map(c=>[c.id,c]));
if(known.size!==ids.length)throw Error('Frozen fixture mismatch');
const qs=vm.runInNewContext(read('src/lumen8/data.js')+'\nquestions');
export const fixtures=ids.map(id=>{const c=known.get(id),q=qs.find(q=>q.id===c.questionId);return {id,question:c.question,answer:c.answer,model:q.model}});
const guid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function ownerAllowed(headers,owner,tenant){
 if(!guid.test(owner??'')||!guid.test(tenant??''))return false;
 try{const p=JSON.parse(Buffer.from(headers.get('x-ms-client-principal')||'','base64').toString('utf8'));
  const claims=p.claims,values=(types)=>claims.filter(c=>types.includes(c.typ)).map(c=>c.val);
  const oid=values(['oid','http://schemas.microsoft.com/identity/claims/objectidentifier']);
  const tid=values(['tid','http://schemas.microsoft.com/identity/claims/tenantid']);
  return p.auth_typ==='aad'&&oid.length>=1&&tid.length>=1&&oid.every(x=>x===owner)&&tid.every(x=>x===tenant);
 }catch{return false;}
}
// No model-generated prose: this small renderer change addresses a previously observed vague prompt.
export function refineCoach(r,c){
 if(!r.valid||!r.coaching||r.coaching.focus==='uncertain')return r;
 const x={...r.coaching};const strong=Object.values(x.criterionStates??{}).filter(e=>e.status==='demonstrated'&&e.quote&&e.label!=='Accurate business knowledge');
 if(strong.length)x.strength='You have demonstrated '+strong.map(e=>e.label.toLowerCase()).slice(0,2).join(' and ')+'.';
 if(c.questionId==='ol17'&&x.focus==='reason'){x.title='Explain why it is qualitative';x.question='What makes the survey comment qualitative rather than quantitative?';}
 if(c.question.type==='explain'&&x.focus==='reason'){x.title='Develop your point';x.question='How or why does your idea answer this particular question?';}
 if(c.questionId==='ex20'&&['reason','development'].includes(x.focus)){x.title='Link the map to a decision';x.question='How could the information on the map help the entrepreneur decide what to investigate?';}
 return {...r,coaching:x,renderer:'hosted-r1'};
}

// Azure proxies can omit Content-Length. Enforce the same byte ceiling on
// the actual body stream, even when the transport header is absent.
export async function parsePilotRequest(req,origin){
 if(req.headers.get('origin')!==origin||req.headers.get('content-type')!=='application/json')return {status:403,body:{error:'Same-origin JSON required',diagnostic:'request-origin-or-type'}};
 const length=req.headers.get('content-length');
 if(length!==null&&(!/^\d+$/.test(length)||Number(length)<2||Number(length)>128))return {status:413,body:{error:'Invalid request length',diagnostic:'request-length'}};
 let reader;
 try{
  reader=req.body?.getReader();
  if(!reader)return {status:400,body:{error:'Invalid JSON',diagnostic:'request-body'}};
  const chunks=[];let total=0;
  for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;
   if(total>128){await reader.cancel();return {status:413,body:{error:'Invalid request length',diagnostic:'request-length'}};}
   chunks.push(Buffer.from(value));
  }
  if(total<2||(length!==null&&Number(length)!==total))return {status:413,body:{error:'Invalid request length',diagnostic:'request-length'}};
  return {payload:JSON.parse(Buffer.concat(chunks).toString('utf8'))};
 }catch{return {status:400,body:{error:'Invalid JSON',diagnostic:'request-body'}};}
 finally{reader?.releaseLock();}
}
const diagnosticCodes=/^(?:identity-(?:missing|response|network|[1-5]\d\d)|ledger-(?:route|read|reserve|finish|network)(?:-[1-5]\d\d)?|model-(?:configuration|network|[1-5]\d\d))$/;

export function makeReview({ledger,invoke,now=Date.now}){
 return async payload=>{
  if(!payload||typeof payload!=='object'||Array.isArray(payload)||Object.keys(payload).length!==1||!known.has(payload.fixtureId))return {status:400,body:{error:'Select an approved synthetic answer.'}};
  const id=payload.fixtureId,c=known.get(id);
  let stage='ledger-read';
  try{
   const previous=await ledger.read(id);
   if(previous)return previous.state==='done'?{status:200,body:{...previous.result,delivery:'cached'}}:{status:409,body:{error:'Already attempted. No retry; choose another synthetic answer.'}};
   // Persistent atomic create, never cleared or retried. Each of 20 IDs costs at most one invocation.
   stage='ledger-reserve';const won=await ledger.reserve(id);
   if(!won)return {status:409,body:{error:'This answer was already requested.'}};
   const start=now();
   stage='model-invoke';const raw=await invoke(semanticRequest32(c,'lumi-coach-v1'));
   stage='model-validate';const result=interpretSemantic32(raw,c);
   if(result.model!=='gpt-5-mini-2025-08-07')return {status:502,body:{error:'Model identity did not match. No assessment issued.',diagnostic:'model-identity'}};
   const reviewed={...refineCoach(result,c),latencyMs:now()-start};
   stage='ledger-finish';await ledger.finish(id,reviewed);
   return {status:200,body:{...reviewed,delivery:'fresh'}};
  }catch(e){return {status:502,body:{error:'Assessment unavailable. No automatic retry; compare with the example.',diagnostic:diagnosticCodes.test(e?.code??'')?e.code:stage}};}
 };
}
