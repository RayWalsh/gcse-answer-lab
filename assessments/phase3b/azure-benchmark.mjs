// Synthetic-only Azure OpenAI benchmark. No learner input, no persistent credentials.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {cases,coachInstruction,modelTask,validateResponse,focusList,examProfile} from './core.mjs';
import {semanticProfile,semanticRequest,interpretSemantic} from './semantic-v3.mjs';
import {semanticProfile31,semanticRequest31,interpretSemantic31} from './semantic-v31.mjs';
import {semanticProfile32,semanticRequest32,interpretSemantic32} from './semantic-v32.mjs';

export function selectFixtures(ids){
 const chosen=ids.map(id=>cases.find(c=>c.id===id));
 if(!ids.length||ids.length>80||chosen.some(c=>!c)||new Set(ids).size!==ids.length)throw Error('Select 1–80 unique known synthetic fixture IDs');
 return chosen;
}
const changes=['improved','regressed','mixed','unchanged','uncertain','not_applicable'];
export function requestBody(c,deployment){
 const schema={type:'object',properties:{strength:{type:'string'},evidenceQuote:{type:['string','null']},focus:{type:'string',enum:focusList},action:{type:'string'},question:{type:'string'},change:{type:'string',enum:c.priorId?changes.slice(0,-1):['not_applicable']}},required:['strength','evidenceQuote','focus','action','question','change'],additionalProperties:false};
 const instructions=coachInstruction+' Each of strength, action and question must have no more than 240 characters, ideally one short sentence. evidenceQuote must be one exact contiguous substring of the current answer, including its spelling, or null when unsupported.';
 return {model:deployment,messages:[{role:'developer',content:instructions},{role:'user',content:JSON.stringify(modelTask(c))}],reasoning_effort:'low',max_completion_tokens:1100,response_format:{type:'json_schema',json_schema:{name:'lumi_formative_feedback',strict:true,schema}}};
}
export function azureUrl(endpoint){
 const u=new URL(endpoint);
 if(u.protocol!=='https:'||!/^[-a-z0-9]+\.openai\.azure\.com$/i.test(u.host)||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('Expected an HTTPS Azure OpenAI resource origin only');
 return new URL('/openai/v1/chat/completions',u);
}
// Check actual ARM metadata, not a caller-provided region label or endpoint.
export function verifiedRegionalUrl(account,deployment,allowGlobalSynthetic=false){
 const location=String(account?.location||'').toLowerCase().replace(/\s/g,'');
 if(!['uksouth','ukwest'].includes(location)||!(deployment?.sku?.name==='Standard'||(allowGlobalSynthetic===true&&deployment?.sku?.name==='GlobalStandard')))
  throw Error('Expected UK Azure resource with Standard deployment, or explicitly approved GlobalStandard synthetic-only run');
 if(account?.kind!=='OpenAI'||account?.properties?.disableLocalAuth!==true||deployment?.properties?.provisioningState!=='Succeeded')
  throw Error('Expected a provisioned Azure OpenAI resource with Entra-only authentication');
 if(!deployment?.properties?.model?.version)throw Error('Model version must be verified');
 return azureUrl(account.properties.endpoint);
}
function armJson(args){
 return JSON.parse(execFileSync('az',[...args,'--output','json','--only-show-errors'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}));
}
function regionalDeployment(name,allowGlobalSynthetic){
 const group=process.env.LUMEN8_AZURE_RESOURCE_GROUP,account=process.env.LUMEN8_AZURE_ACCOUNT;
 if(!group||!account)throw Error('Set resource group and account for UK regional deployment verification');
 const args=['--resource-group',group,'--name',account];
 const resource=armJson(['cognitiveservices','account','show',...args]);
 const deployment=armJson(['cognitiveservices','account','deployment','show',...args,'--deployment-name',name]);
 const url=verifiedRegionalUrl(resource,deployment,allowGlobalSynthetic);
 const model=deployment.properties.model;
 if(!process.env.LUMEN8_AZURE_MODEL||!process.env.LUMEN8_AZURE_MODEL_VERSION||model.name!==process.env.LUMEN8_AZURE_MODEL||model.version!==process.env.LUMEN8_AZURE_MODEL_VERSION)
  throw Error('Actual deployment model/version must match explicitly approved configuration');
 return {url,rateLimits:deployment.properties.rateLimits||[]};
}
export function verifiedPace(rateLimits,requested){
 if(requested===undefined)return 18000;
 const ms=Number(requested);
 if(!Number.isInteger(ms)||ms<2000||ms>18000)throw Error('Benchmark pace must be 2000–18000 ms');
 if(ms<18000&&(!rateLimits.some(r=>r.key==='token'&&r.renewalPeriod===60&&r.count>=100000)||!rateLimits.some(r=>r.key==='request'&&r.renewalPeriod===60&&r.count>=100)))throw Error('Faster benchmark requires verified 100k TPM / 100 RPM capacity');
 return ms;
}
export function retryDelayMs(headers,now=Date.now()){
 const ms=[headers.get('retry-after-ms'),headers.get('x-ms-retry-after-ms')].filter(v=>v!==null).map(Number).filter(Number.isFinite);
 const raw=headers.get('retry-after');
 if(raw!==null){const n=Number(raw);if(Number.isFinite(n))ms.push(n*1000);else if(Number.isFinite(Date.parse(raw)))ms.push(Date.parse(raw)-now);}
 const delay=Math.max(65000,...ms);
 if(delay>180000)throw Error('Service requested cooldown beyond pilot limit; stop and resume later');
 return delay;
}
export function interpret(response,c){
 const choice=response.choices?.[0],usage=response.usage||{};
 let feedback=null,diagnostic='incomplete';
 if(choice?.finish_reason==='stop')try{
  const result=JSON.parse(choice.message.content),task=modelTask(c);
  if(validateResponse(result,task)){feedback=result;diagnostic=null;}
  else if(!result||typeof result!=='object')diagnostic='not-object';
  else if(result.evidenceQuote!==null&&(typeof result.evidenceQuote!=='string'||!task.answer.includes(result.evidenceQuote)||!result.evidenceQuote.trim()))diagnostic='quote-not-exact';
  else if(!['strength','action','question'].every(k=>typeof result[k]==='string'&&result[k].trim()&&result[k].length<=240))diagnostic='invalid-text-length';
  else diagnostic='contract-mismatch';
 }catch{diagnostic='invalid-json'}
 return {fixtureId:c.id,model:response.model||null,valid:!!feedback,diagnostic,finishReason:choice?.finish_reason||null,usage:{input:usage.prompt_tokens??null,output:usage.completion_tokens??null,total:usage.total_tokens??null},feedback};
}
async function run(){
 const args=process.argv.slice(2);
 if(args.some(a=>!['--live','--all','--allow-global-synthetic','--allow-429-cooldown','--semantic-v3','--semantic-v31','--semantic-v32'].includes(a)&&!a.startsWith('--cases=')))throw Error('Use --cases=id,id or --all; add --live explicitly; --allow-global-synthetic is only for the approved synthetic benchmark.');
 const allowGlobalSynthetic=args.includes('--allow-global-synthetic'),semanticV3=args.includes('--semantic-v3'),semanticV31=args.includes('--semantic-v31'),semanticV32=args.includes('--semantic-v32');
 if([semanticV3,semanticV31,semanticV32].filter(Boolean).length>1)throw Error('Select only one semantic version');
 const all=args.includes('--all'),chosenArg=args.find(a=>a.startsWith('--cases='));
 if(all&&chosenArg)throw Error('Choose either --all or --cases');
 const chosen=selectFixtures(all?cases.map(c=>c.id):chosenArg?chosenArg.slice(8).split(','):['ex1-b1','ex1-b2','ex1-b3']);
 const deployment=process.env.LUMEN8_AZURE_DEPLOYMENT||'lumi-coach-v1';
 if(!/^[a-zA-Z0-9_-]{1,64}$/.test(deployment))throw Error('Invalid deployment name');
 if(!args.includes('--live')){
  console.log(JSON.stringify({mode:'dry-run',examProfile:semanticV32?semanticProfile32:semanticV31?semanticProfile31:semanticV3?semanticProfile:examProfile.id,requiredDeployment:allowGlobalSynthetic?'UK resource Standard or GlobalStandard (synthetic only)':'UK regional Standard',count:chosen.length,maxOutputTokens:chosen.length*((semanticV3||semanticV31||semanticV32)?1800:1100),fixtures:chosen.map(c=>c.id)},null,2));return;
 }
 const {url,rateLimits}=regionalDeployment(deployment,allowGlobalSynthetic);
 let paceMs=verifiedPace(rateLimits,process.env.LUMEN8_AZURE_PACE_MS);
 const allowCooldown=args.includes('--allow-429-cooldown');
 let throttleCount=0;
 // Access token remains in process memory; never printed or written to disk.
 const token=execFileSync('az',['account','get-access-token','--resource','https://cognitiveservices.azure.com','--query','accessToken','-o','tsv'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 if(!token)throw Error('No Entra token; authenticate in Azure Cloud Shell');
 for(let i=0;i<chosen.length;i++){
  const c=chosen[i],start=Date.now();
  // One accepted response per fixture; optionally wait for a rejected 429 only.
  const send=()=>fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(semanticV32?semanticRequest32(c,deployment):semanticV31?semanticRequest31(c,deployment):semanticV3?semanticRequest(c,deployment):requestBody(c,deployment)),redirect:'error',signal:AbortSignal.timeout(90000)});
  let res=await send();
  if(res.status===429&&allowCooldown&&throttleCount<4){
   throttleCount++;const delay=retryDelayMs(res.headers);
   await res.body?.cancel();console.error('429 cooldown '+delay+' ms on '+c.id+'; one retry only');
   paceMs=Math.max(paceMs,12000);await new Promise(r=>setTimeout(r,delay));res=await send();
  }
  if(!res.ok)throw Error('Azure HTTP '+res.status+' on '+c.id+'; stopped');
  const payload=await res.json();
  const result=semanticV32?interpretSemantic32(payload,c):semanticV31?interpretSemantic31(payload,c):semanticV3?interpretSemantic(payload,c):interpret(payload,c);
  console.log(JSON.stringify({...result,latencyMs:Date.now()-start}));
  if(i+1<chosen.length)await new Promise(r=>setTimeout(r,paceMs));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run().catch(e=>{console.error(e.message);process.exitCode=1});
