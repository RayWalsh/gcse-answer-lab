// Synthetic-only Azure OpenAI benchmark. No learner input, no persistent credentials.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {cases,coachInstruction,modelTask,validateResponse,focusList} from './core.mjs';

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
 if(args.some(a=>!['--live','--all'].includes(a)&&!a.startsWith('--cases=')))throw Error('Use --cases=id,id or --all; add --live explicitly.');
 const all=args.includes('--all'),chosenArg=args.find(a=>a.startsWith('--cases='));
 if(all&&chosenArg)throw Error('Choose either --all or --cases');
 const chosen=selectFixtures(all?cases.map(c=>c.id):chosenArg?chosenArg.slice(8).split(','):['ex1-b1','ex1-b2','ex1-b3']);
 const deployment=process.env.LUMEN8_AZURE_DEPLOYMENT||'lumi-coach-v1';
 if(!/^[a-zA-Z0-9_-]{1,64}$/.test(deployment))throw Error('Invalid deployment name');
 if(!args.includes('--live')){
  console.log(JSON.stringify({mode:'dry-run',count:chosen.length,maxOutputTokens:chosen.length*1100,fixtures:chosen.map(c=>c.id)},null,2));return;
 }
 const url=azureUrl(process.env.LUMEN8_AZURE_ENDPOINT||'');
 // Access token remains in process memory; never printed or written to disk.
 const token=execFileSync('az',['account','get-access-token','--resource','https://cognitiveservices.azure.com','--query','accessToken','-o','tsv'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 if(!token)throw Error('No Entra token; authenticate in Azure Cloud Shell');
 for(let i=0;i<chosen.length;i++){
  const c=chosen[i],start=Date.now();
  // One request per fixture, no retry, timeout and completion-token ceiling.
  const res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(requestBody(c,deployment)),redirect:'error',signal:AbortSignal.timeout(90000)});
  if(!res.ok)throw Error('Azure HTTP '+res.status+' on '+c.id+'; stopped without retry');
  const result=interpret(await res.json(),c);
  console.log(JSON.stringify({...result,latencyMs:Date.now()-start}));
  if(i+1<chosen.length)await new Promise(r=>setTimeout(r,18000));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run().catch(e=>{console.error(e.message);process.exitCode=1});
