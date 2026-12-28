// Generates the reference bank and the educator pack from the authored source. --check verifies.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {cases,PROVENANCE,criteriaOrder} from './bank/index.mjs';
import {commandCriteria,questionCriteria} from './criteria.mjs';
import {phase3b} from '../phase3b-pin.mjs';
const p=await phase3b();
const out=f=>fileURLToPath(new URL(f,import.meta.url));
const q=id=>p.questions.find(x=>x.id===id);
const hash=s=>crypto.createHash('sha256').update('lumen8-blind-v1:'+s).digest('hex');
const short={demonstrated:'D',partial:'P',not_demonstrated:'N',uncertain:'U'};
// Blind order: by question, then hashed, so category cannot be inferred from position.
const ordered=[...cases].sort((a,b)=>a.questionId.localeCompare(b.questionId,'en',{numeric:true})||hash(a.id).localeCompare(hash(b.id)));
const code=new Map(ordered.map((c,i)=>[c.id,'R'+String(i+1).padStart(2,'0')]));
const questionBlock=id=>{const x=q(id);return [`**Question (${x.type}, ${x.marks} marks):** ${x.prompt}`,'',`**Case study:** ${x.context}`,x.options?`\n**Options:** ${x.options.join(' / ')}`:''].join('\n');};
const criteriaBlock=id=>{const k=questionCriteria[id],com=commandCriteria[q(id).type];return [
 `- Assessment objectives: ${com.ao}`,`- To meet the demand: ${com.meets.join('; ')}`,`- Not required: ${com.notRequired.join('; ')}`,`- Sufficiency: ${com.sufficiency}`,
 `- Case facts: ${k.caseFacts.join('; ')}`,
 k.impactRoutes?`- Possible routes (not exhaustive): ${k.impactRoutes.join('; ')}`:`- Deciding conditions (not exhaustive): ${k.decidingConditions.join('; ')}`,
 k.watchFor?`- Watch for: ${k.watchFor.join('; ')}`:''].filter(Boolean).join('\n');};
const qids=[...new Set(ordered.map(c=>c.questionId))];

const blind=['# Lumen8 higher-mark review: BLIND version','','Read `REVIEW_INSTRUCTIONS.md` first. This file holds no proposed outcomes, categories or feedback.',''];
for(const id of qids){
 blind.push(`## Question ${id}`,'',questionBlock(id),'');
 for(const c of ordered.filter(c=>c.questionId===id))blind.push(`### ${code.get(c.id)}`,'','> '+c.answer,'');
}

const ref=['# Lumen8 higher-mark calibration bank: AUTHOR-LABELLED reference','',`**${PROVENANCE}**`,'',
 '**Do not give this file to a reviewer before their blind pass is complete.**','',
 'Criterion states: D demonstrated, P partial, N not demonstrated, U uncertain. Criteria are authored proposals, not Pearson mark scheme text.',''];
for(const id of qids){
 ref.push(`## Question ${id}`,'',questionBlock(id),'','**Question-specific assessment criteria**','',criteriaBlock(id),'');
 for(const c of ordered.filter(c=>c.questionId===id)){
  const e=c.expected;
  ref.push(`### ${c.id} (blind code ${code.get(c.id)})`,'',`${c.command}, ${c.marks} marks · category: ${c.category.replace('_',' ')} · style: ${c.style}`,'','> '+c.answer,'',
   `- **Expected outcome:** ${e.outcome}`,
   `- **Criteria:** ${criteriaOrder[c.command].map(k=>`${k} ${short[e.criteria[k]]}`).join(', ')}`,
   `- **Evidence:** ${e.evidence.map(x=>`"${x}"`).join(' · ')}`,
   `- **Acceptable alternative readings:** ${e.alternatives}`,
   `- **Acceptable coaching focus:** ${e.acceptableFocus.join(' or ')}`,
   `- **Genuine missing criterion:** ${e.missingCriterion??'none'}`,
   `- **Lumi feedback:** ${e.lumiFeedback}`,
   `- **Further improvement optional:** ${e.improvementOptional?'yes':'no, one step would help'}`,
   `- **Abstention:** ${e.abstention.replace('_',' ')}`,'');
 }
}
const csv=rows=>rows.map(r=>r.map(v=>/[",\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v).join(',')).join('\n')+'\n';
const form=csv([['code','reviewer','accuracy','point','context','reason','depth','judgement','tradeoff','outcome(sufficient|developing|misconception|uncertain)','missing_criterion','would_require_more_work(yes|no)','confidence(high|medium|low)','notes'],
 ...ordered.map(c=>[code.get(c.id),'','','','','','',c.command==='analyse'?'n/a':'',c.command==='analyse'?'n/a':'','','','','',''])]);
const log=csv([['code','case_id','type(FP|UC|MM|WF|VA|AB|OU|CR)','author_position','reviewer_position','second_reviewer','adjudicated_outcome','rationale','action(change_label|change_rubric|change_examiner|none)','bank_version']]);
const json=JSON.stringify({version:'higher-mark-1',provenance:PROVENANCE,cases:cases.map(c=>({...c,blindCode:code.get(c.id),question:{prompt:q(c.questionId).prompt,context:q(c.questionId).context,options:q(c.questionId).options??null},criteria:{command:commandCriteria[c.command],question:questionCriteria[c.questionId]}}))},null,1)+'\n';

const files={'calibration-bank.json':json,'educator/BLIND_REVIEW.md':blind.join('\n'),'educator/AUTHOR_REFERENCE.md':ref.join('\n'),'educator/response-form.csv':form,'educator/disagreement-log.csv':log};
const check=process.argv.includes('--check');let stale=0;
for(const [f,text] of Object.entries(files)){
 if(check){if(!fs.existsSync(out(f))||fs.readFileSync(out(f),'utf8')!==text){console.error('stale: '+f);stale++;}}
 else fs.writeFileSync(out(f),text);
}
if(stale)process.exit(1);
console.log((check?'verified ':'wrote ')+Object.keys(files).length+' files');
