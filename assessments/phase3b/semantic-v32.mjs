// v3.2 step 1: atomic evidence selection, same assessment criteria and renderer.
// Synthetic-only. Never repair an invalid model result or infer evidence locally.
import {semanticProfile31,semanticTask31,instruction31,diagnose31,coach31} from './semantic-v31.mjs';
import {statusList} from './semantic-v3.mjs';
export const semanticProfile32=semanticProfile31.replace(/v3\.1$/,'v3.2');
const NONE='none';
function requiresEvidence(criterion,status){
 return ['demonstrated','partial'].includes(status)||(criterion==='accuracy'&&status==='not_demonstrated');
}
// Ordered distinct selections preserve v3.1's primary reference (first ID) and
// up to two supporting references. The frozen bank has <=4 segments per answer.
// Do not silently truncate an unexpectedly large input or extend this to learner text.
export function evidenceKeys(segments){
 if(!Array.isArray(segments)||segments.length>4)throw Error('v3.2 synthetic evidence segment bound exceeded');
 const ids=segments.map(s=>s.id),keys=[];
 const visit=(selected,remaining)=>{
  if(selected.length)keys.push(selected.join('+'));
  if(selected.length===3)return;
  for(const id of remaining)visit([...selected,id],remaining.filter(x=>x!==id));
 };
 visit([],ids);
 return keys;
}
export function semanticTask32(c){
 const t=semanticTask31(c);
 evidenceKeys(t.answer);if(t.previousAnswer!==null)evidenceKeys(t.previousAnswer);
 return {...t,examProfile:semanticProfile32};
}
export const instruction32=instruction31
 .replace('Use up to three IDs from the supplied numbered answer segments supporting each judgement. Demonstrated or partial requires evidence IDs; a material accuracy error also requires evidence IDs. For absent or uncertain evidence use an empty list. Do not invent IDs or use the question or case as student evidence.',
 'Select one permitted evidenceKey per criterion. Use a single ID or an ordered selection of two or three distinct IDs joined by +; put the most directly supporting segment first. Use only IDs from that answer. The value none means no evidence, not an ID. Demonstrated and partial MUST use a non-none evidenceKey. For accuracy, not_demonstrated means an actual material factual or conceptual error: cite its segment(s), never use none. If no substantive claim can be assessed, use accuracy uncertain (none when no relevant evidence); missing development alone is not an accuracy error. For other criteria not_demonstrated may be none when absent; uncertain may be none when evidence is insufficient. Do not invent IDs or use the question or case as student evidence.')
 .replace('Return status and evidenceIds only. Do not transcribe or generate quotations. Use current C IDs only for current assessment and previous P IDs only for previous assessment.',
 'Return status and evidenceKey only. Select permitted schema values exactly; no free text, quotations, empty strings, duplicates or mixed-answer references. Current evidence uses C IDs, previous evidence uses P IDs. Do not change a judgement merely to fit a citation; if a positive or incorrect-accuracy claim cannot be supported, reassess from the answer or use uncertain.');
// Azure supports nested anyOf, required properties, enums and $defs/$ref.
// It does not enforce array minItems/maxItems/uniqueItems. Encode the
// status/evidence relationship in disjoint object alternatives instead.
function rowSchema(keys,accuracy){
 const row=(statuses,values)=>({type:'object',properties:{status:{type:'string',enum:statuses},evidenceKey:{type:'string',enum:values}},required:['status','evidenceKey'],additionalProperties:false});
 const required=statusList.filter(s=>requiresEvidence(accuracy?'accuracy':'other',s));
 const optional=statusList.filter(s=>!required.includes(s));
 return {anyOf:[...(keys.length?[row(required,keys)]:[]),row(optional,[NONE,...keys])]};
}
export function schema32(t){
 const ids=Object.keys(t.assessment.criteria),defs={};
 const block=(segments,side)=>{
  const keys=evidenceKeys(segments);
  defs[side+'Accuracy']=rowSchema(keys,true);
  defs[side+'Other']=rowSchema(keys,false);
  return {type:'object',properties:Object.fromEntries(ids.map(id=>[id,{$ref:'#/$defs/'+side+(id==='accuracy'?'Accuracy':'Other')}])),required:ids,additionalProperties:false};
 };
 const current=block(t.answer,'current'),previous=t.previousAnswer===null?{type:'null'}:block(t.previousAnswer,'previous');
 return {type:'object',properties:{current,previous},required:['current','previous'],additionalProperties:false,$defs:defs};
}
export function semanticRequest32(c,deployment){
 const t=semanticTask32(c);
 return {model:deployment,messages:[{role:'developer',content:instruction32},{role:'user',content:JSON.stringify(t)}],reasoning_effort:'low',max_completion_tokens:1800,response_format:{type:'json_schema',json_schema:{name:'lumi_semantic_evidence_refs_v32',strict:true,schema:schema32(t)}}};
}
const own=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
// Explicit failure categories without storing rejected model prose or identifiers.
function decode(a,t){
 if(!own(a,['current','previous']))return {diagnostic:'root-keys'};
 const ids=Object.keys(t.assessment.criteria),out={};
 for(const [side,segments] of [['current',t.answer],['previous',t.previousAnswer]]){
  if(segments===null){if(a[side]!==null)return {diagnostic:side+'-unexpected'};out[side]=null;continue;}
  if(!own(a[side],ids))return {diagnostic:side+'-criterion-keys'};
  const allowed=new Set(segments.map(s=>s.id));out[side]={};
  for(const id of ids){
   const r=a[side][id],tag=side+'-'+id;
   if(!own(r,['status','evidenceKey'])||!statusList.includes(r.status)||typeof r.evidenceKey!=='string')return {diagnostic:tag+'-contract'};
   const refs=r.evidenceKey===NONE?[]:r.evidenceKey.split('+');
   if(refs.length>3)return {diagnostic:tag+'-too-many-evidence-ids'};
   if(new Set(refs).size!==refs.length)return {diagnostic:tag+'-duplicate-evidence-ids'};
   if(refs.some(x=>!allowed.has(x)))return {diagnostic:tag+'-unknown-evidence-ids'};
   if(requiresEvidence(id,r.status)&&!refs.length)return {diagnostic:tag+'-missing-evidence'};
   out[side][id]={status:r.status,evidenceIds:refs};
  }
 }
 // Keep the original independent evidence validation as a second gate.
 const diagnostic=diagnose31(out,t);
 return diagnostic?{diagnostic}:{diagnostic:null,assessment:out};
}
export function diagnose32(a,t){return decode(a,t).diagnostic;}
export function coach32(a,c){
 const parsed=decode(a,semanticTask32(c));
 return coach31(parsed.diagnostic?null:parsed.assessment,c);
}
export function interpretSemantic32(response,c){
 const choice=response?.choices?.[0],usage=response?.usage||{},t=semanticTask32(c);
 let assessment=null,diagnostic='incomplete';
 if(choice?.message?.refusal)diagnostic='refusal';
 else if(choice?.finish_reason==='stop')try{
  const a=JSON.parse(choice.message.content);diagnostic=diagnose32(a,t);if(!diagnostic)assessment=a;
 }catch{diagnostic='invalid-json';}
 return {fixtureId:c.id,model:response?.model??null,profile:semanticProfile32,valid:!!assessment,diagnostic,finishReason:choice?.finish_reason??null,usage:{input:usage.prompt_tokens??null,output:usage.completion_tokens??null,total:usage.total_tokens??null},assessment,coaching:coach32(assessment,c)};
}
