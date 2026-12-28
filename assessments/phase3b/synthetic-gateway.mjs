/* Private loopback-only synthetic pilot. No learner text, no public endpoint,
   no credentials in source/browser. Hosted Azure adapter requires separate
   identity, access, rate/budget and privacy gates. */
import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {cases} from './core.mjs';
import {semanticRequest32,interpretSemantic32} from './semantic-v32.mjs';
import {verifiedRegionalUrl} from './azure-benchmark.mjs';

export const pilotIds=Object.freeze(['ol1-b2','ol5-b5','ol17-b2','ol22-b3','ex1-b3','ex10-b5','ex16-b1','ex20-b2']);
const known=new Map(cases.filter(c=>pilotIds.includes(c.id)).map(c=>[c.id,c]));
export function createPilot({invoke,limit=8,token=randomBytes(32).toString('hex')}={}){
 if(typeof invoke!=='function'||!Number.isInteger(limit)||limit<1||limit>pilotIds.length||!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid bounded pilot configuration');
 const cache=new Map(),attempted=new Set();let busy=false;
 const authenticate=h=>{const value=typeof h==='string'?h:'';const expected='Bearer '+token;const actual=Buffer.from(value),want=Buffer.from(expected);return actual.length===want.length&&timingSafeEqual(actual,want);};
 async function review(auth,payload){
  if(!authenticate(auth))return {status:401,body:{error:'Unauthorised'}};
  if(!payload||typeof payload!=='object'||Array.isArray(payload)||Object.keys(payload).length!==1||!known.has(payload.fixtureId))return {status:400,body:{error:'Only an approved synthetic fixture ID is accepted'}};
  const id=payload.fixtureId;
  if(cache.has(id))return {status:200,body:cache.get(id)};
  if(attempted.has(id))return {status:409,body:{error:'Already attempted; no automatic retry'}};
  if(attempted.size>=limit||busy)return {status:429,body:{error:'Synthetic pilot limit reached or another review is running'}};
  attempted.add(id);busy=true;
  try{
   const start=Date.now(),raw=await invoke(known.get(id));
   const result=interpretSemantic32(raw,known.get(id));
   if(result.model!=='gpt-5-mini-2025-08-07')return {status:502,body:{error:'Unexpected model identity; assessment withheld'}};
   const body={...result,latencyMs:Date.now()-start};
   cache.set(id,body);return {status:200,body};
  }catch{return {status:502,body:{error:'Assessment unavailable; no retry or invented feedback'}}}
  finally{busy=false}
 }
 return {token,review};
}
export async function listenPrivate(pilot){
 const server=createServer(async(req,res)=>{
  const send=(status,body)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(body))};
  if(req.method!=='POST'||req.url!=='/review')return send(404,{error:'Not found'});
  if(req.headers['content-type']!=='application/json')return send(415,{error:'Expected JSON'});
  let buf='',overflow=false;
  for await(const chunk of req){if(overflow)continue;buf+=chunk.toString();if(Buffer.byteLength(buf)>256){overflow=true;buf=''}}
  if(overflow)return send(413,{error:'Payload too large'});
  let payload;try{payload=JSON.parse(buf)}catch{return send(400,{error:'Invalid JSON'})}
  const result=await pilot.review(req.headers.authorization,payload);send(result.status,result.body);
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 return {url:'http://127.0.0.1:'+server.address().port+'/review',close:()=>new Promise((ok,fail)=>server.close(e=>e?fail(e):ok()))};
}
function arm(args){return JSON.parse(execFileSync('az',[...args,'--output','json','--only-show-errors'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}))}
export function azureInvoke(){
 const resource=arm(['cognitiveservices','account','show','-g','rg-lumen8-dev','-n','lumen8-ai-dev']);
 const dep=arm(['cognitiveservices','account','deployment','show','-g','rg-lumen8-dev','-n','lumen8-ai-dev','--deployment-name','lumi-coach-v1']);
 const url=verifiedRegionalUrl(resource,dep,true);
 if(dep.properties.model.name!=='gpt-5-mini'||dep.properties.model.version!=='2025-08-07'||dep.sku.capacity!==5)throw Error('Unexpected deployment configuration');
 const access=execFileSync('az',['account','get-access-token','--resource','https://cognitiveservices.azure.com','--query','accessToken','-o','tsv'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 if(!access)throw Error('No Azure credential');
 return async c=>{
  const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify(semanticRequest32(c,'lumi-coach-v1')),redirect:'error',signal:AbortSignal.timeout(90000)});
  if(!r.ok)throw Error('Azure request failed');
  return r.json();
 };
}
// Private integration run, exact fixed IDs, no arbitrary answer text, no exposed port.
async function cli(){
 if(process.argv.length!==3||process.argv[2]!=='--live-fixed-eight')throw Error('No calls made. Use explicit --live-fixed-eight in authenticated approved Cloud Shell.');
 const pilot=createPilot({invoke:azureInvoke()}),server=await listenPrivate(pilot);
 try {for(const [i,fixtureId] of pilotIds.entries()){
  const response=await fetch(server.url,{method:'POST',headers:{authorization:'Bearer '+pilot.token,'content-type':'application/json'},body:JSON.stringify({fixtureId})});
  if(!response.ok)throw Error('Gateway returned '+response.status+' for '+fixtureId+'; stopped');
  console.log(JSON.stringify(await response.json()));
  if(i+1<pilotIds.length)await new Promise(r=>setTimeout(r,18000));
 }}finally{await server.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)cli().catch(e=>{console.error(e.message);process.exitCode=1});
