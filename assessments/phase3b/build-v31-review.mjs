import fs from 'node:fs';
import {cases,read} from './core.mjs';
import {semanticProfile31,semanticTask31,diagnose31,coach31} from './semantic-v31.mjs';
const root=new URL('../../',import.meta.url);
const input=new URL('assessments/phase3b/v31-observed-synthetic.json',root);
const output=new URL('docs/lumen8-phase3b-v31/index.html',root);
const raw=JSON.parse(fs.readFileSync(input,'utf8'));
if(raw.profile!==semanticProfile31||raw.records.length!==5||new Set(raw.records.map(r=>r.id)).size!==5)throw Error('Expected five captured synthetic cases');
const records=raw.records.map(r=>{
 const c=cases.find(c=>c.id===r.id);if(!c)throw Error('Unknown fixture');
 const actualValid=diagnose31(r.assessment,semanticTask31(c))===null;
 if(actualValid!==r.valid)throw Error('Incorrect validation state');
 const coach=coach31(r.assessment,c);
 const prior=cases.find(x=>x.id===c.priorId);
 return {id:c.id,question:c.question,answer:c.answer,previous:prior?.answer??null,coach,valid:r.valid,baseline:r.baseline};
});
const page=read('assessments/phase3b/v31-review.html').replace('/* BASE CSS */',()=>read('src/lumen8/style.css')).replace('/* DATA */',()=>JSON.stringify(records).replace(/</g,'\\u003c'));
if(process.argv.includes('--check')){if(fs.readFileSync(output,'utf8')!==page)throw Error('Reviewer preview stale');}
else{fs.mkdirSync(new URL('.',output),{recursive:true});fs.writeFileSync(output,page);}
console.log('V3.1 reviewer: '+records.length+' synthetic recordings, no learner input or live inference.');
