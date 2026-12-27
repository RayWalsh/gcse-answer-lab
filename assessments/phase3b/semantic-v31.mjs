// v3.1: evidence references instead of model-transcribed quotes. Synthetic only.
import {semanticTask,semanticInstruction,allRubrics,statusList,coachFromAssessment,validateAssessment} from './semantic-v3.mjs';
export const semanticProfile31='eng-gcse-business-pearson-edexcel-1bs0-v3.1';
export function evidenceSegments(answer,prefix){
 if(answer===null)return null;
 const out=[];
 for(const sentence of new Intl.Segmenter('en-GB',{granularity:'sentence'}).segment(answer)){
  let rest=sentence.segment.trim();
  while(rest){
   let n=rest.length<=200?rest.length:rest.lastIndexOf(' ',200);
   if(n<1)n=Math.min(200,rest.length);
   const text=rest.slice(0,n).trim();if(text)out.push({id:prefix+(out.length+1),text});
   rest=rest.slice(n).trim();
  }
 }
 return out;
}
const demandOverrides={
 ex1:'An operating benefit alone (such as reducing staff) is a plausible start, but establish how a technology change enables a business opportunity: a new or improved offer, access to a market, or a viable venture. The answer need not name a particular industry. A generic business benefit disconnected from opportunity is incomplete.',
 ex9:'Added value is the difference between selling price and bought-in input cost; sales volume or profit alone is not added value.',
 ex10:'Branding can increase willingness to pay; sales or profit alone does not establish increased added value.',
 ex11:'Added value depends on selling price relative to bought-in input costs, not profit alone.',
 ex16:'Secondary research uses already existing information; distinguish this from collecting new first-hand data.',
 ex20:'A market map may show possible opportunities or crowded positions; a gap is not proof of demand.',
 ex25:'Added value is not the same as profit; accept valid willingness-to-pay or bought-in-input reasoning.',
 ol17:'Accept accurate paraphrases of the written preferences in the case. The numerical percentage is quantitative, not qualitative.',
 an9:'Do not conflate selling price, revenue, added value and profit. Conditional effects, not unsupported calculations, can demonstrate analysis.',
 an16:'Visitor figures are not actual bike-hire demand; they may be useful conditionally.',
 ju15:'A supported conditional decision about tasting OR questionnaire may meet the demand. Evaluation of one choice is sufficient; numerical thresholds or balanced comparison are not required.'
};
export function semanticTask31(c){
 const t=semanticTask(c);
 return {...t,examProfile:semanticProfile31,assessment:{...t.assessment,questionSpecificDemand:demandOverrides[c.questionId]??'Apply the exact question and non-exhaustive topical rubric, not the presence of keywords.'},answer:evidenceSegments(t.answer,'C'),previousAnswer:evidenceSegments(t.previousAnswer,'P')};
}
export const instruction31=semanticInstruction.split(' ').join(' ').replace('Use evidence as the shortest exact contiguous quote supporting a judgement. For demonstrated or partial give a quote; for absence use null. For accuracy not_demonstrated give an exact quote of the substantive error. Do not quote the question or invent evidence. Uncertain may use null.','Use up to three IDs from the supplied numbered answer segments supporting each judgement. Demonstrated or partial requires evidence IDs; a material accuracy error also requires evidence IDs. For absent or uncertain evidence use an empty list. Do not invent IDs or use the question or case as student evidence.').replace('Keep evidence quotes under 220 characters, literal including spelling. No prose apart from quotes.','Return status and evidenceIds only. Do not transcribe or generate quotations. Use current C IDs only for current assessment and previous P IDs only for previous assessment.');
export function schema31(t){
 const ids=Object.keys(t.assessment.criteria);
 const block=segments=>{
  const row={type:'object',properties:{status:{type:'string',enum:statusList},evidenceIds:{type:'array',items:{type:'string',enum:segments.map(s=>s.id)}}},required:['status','evidenceIds'],additionalProperties:false};
  return {type:'object',properties:Object.fromEntries(ids.map(id=>[id,row])),required:ids,additionalProperties:false};
 };
 return {type:'object',properties:{current:block(t.answer),previous:t.previousAnswer===null?{type:'null'}:block(t.previousAnswer)},required:['current','previous'],additionalProperties:false};
}
export function semanticRequest31(c,deployment){
 const t=semanticTask31(c);
 return {model:deployment,messages:[{role:'developer',content:instruction31},{role:'user',content:JSON.stringify(t)}],reasoning_effort:'low',max_completion_tokens:1800,response_format:{type:'json_schema',json_schema:{name:'lumi_semantic_evidence_refs_v31',strict:true,schema:schema31(t)}}};
}
const own=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===[...keys].sort().join('|');
export function diagnose31(a,t){
 if(!own(a,['current','previous']))return 'root-keys';
 const ids=Object.keys(t.assessment.criteria);
 for(const [key,segments] of [['current',t.answer],['previous',t.previousAnswer]]){
  if(segments===null){if(a[key]!==null)return key+'-unexpected';continue;}
  if(!own(a[key],ids))return key+'-criterion-keys';
  const allowed=new Set(segments.map(s=>s.id));
  for(const id of ids){
   const r=a[key][id],tag=key+'-'+id;
   if(!own(r,['status','evidenceIds'])||!statusList.includes(r.status)||!Array.isArray(r.evidenceIds))return tag+'-contract';
   if(r.evidenceIds.length>3||r.evidenceIds.length!==new Set(r.evidenceIds).size||r.evidenceIds.some(x=>!allowed.has(x)))return tag+'-invalid-evidence-ids';
   if((['demonstrated','partial'].includes(r.status)||(id==='accuracy'&&r.status==='not_demonstrated'))&&!r.evidenceIds.length)return tag+'-missing-evidence';
  }
 }
 return null;
}
export function coach31(a,c){
 const t=semanticTask31(c),base=semanticTask(c),rubric=allRubrics[c.questionId];
 if(diagnose31(a,t))return coachFromAssessment(null,base,rubric);
 const convert=(block,segments)=>block===null?null:Object.fromEntries(Object.entries(block).map(([id,r])=>[id,{status:r.status,quote:segments.find(s=>s.id===r.evidenceIds[0])?.text??null}]));
 const normalized={current:convert(a.current,t.answer),previous:convert(a.previous,t.previousAnswer)};
 if(!validateAssessment(normalized,base))throw Error('Internal evidence lookup failed');
 const result=coachFromAssessment(normalized,base,rubric);
 // Adjust the first prompt to the exact opportunity demand without giving an example.
 if(c.questionId==='ex1'&&['point','reason','development'].includes(result.focus)){
  result.title='Connect to a business opportunity';
  result.question='How could that change create a business opportunity, rather than just improve an existing business?';
 }
 return result;
}
export function interpretSemantic31(response,c){
 const choice=response.choices?.[0],usage=response.usage||{},t=semanticTask31(c);
 let assessment=null,diagnostic='incomplete';
 if(choice?.finish_reason==='stop')try{const a=JSON.parse(choice.message.content);diagnostic=diagnose31(a,t);if(!diagnostic)assessment=a;}catch{diagnostic='invalid-json';}
 return {fixtureId:c.id,model:response.model??null,profile:semanticProfile31,valid:!!assessment,diagnostic,finishReason:choice?.finish_reason??null,usage:{input:usage.prompt_tokens??null,output:usage.completion_tokens??null,total:usage.total_tokens??null},assessment,coaching:coach31(assessment,c)};
}
