// Bundles the engine, fictional data and UI into one offline HTML file. --check verifies.
import fs from 'node:fs';
import vm from 'node:vm';
import {cases} from '../calibration/bank/index.mjs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const live=read('../../docs/lumen8/index.html');
// Approved identity comes from the released app: last :root palette and the Lumi rules.
const roots=live.match(/:root\{[^}]*\}/g)||[],palette=roots.filter(r=>r.includes('--lav'));
const lumi=(live.match(/\.lumi(?:-face|-cheek|-foot)?(?:\.right)?(?: i)?(?::before|:after)?\{[^{}]*\}/g)||[]).filter(r=>!r.includes('animation'));
if(palette.length!==1||lumi.length<8)throw Error('Released design anchors changed; review before building');
const data=vm.runInNewContext(read('../../src/lumen8/data.js')+`;JSON.stringify({
 questions:questions.filter(q=>q.type!=='mc').map(q=>({id:q.id,command:q.type,marks:q.marks,topic:units.find(u=>u.id===q.topic).module===1?'1.1':'1.2',prompt:q.prompt,context:q.context||'',model:q.model})),
 missions:units.map(u=>({id:u.id,title:u.code+' '+u.title,topic:u.module===1?'1.1':'1.2'}))})`);
const {shortSamples}=await import('./data.mjs');
const labels={strong:'a strong answer',incomplete:'a partly there answer',incorrect:'a mistaken answer',ambiguous:'an unclear answer'};
const samples=[...shortSamples,...cases.filter(c=>labels[c.category]).map(c=>({questionId:c.questionId,label:labels[c.category],answer:c.answer,criteria:c.expected.criteria}))];
// Only questions with authored samples are offered, so the pretend examiner can respond.
const all=JSON.parse(data),have=new Set(samples.map(s=>s.questionId));
all.questions=all.questions.filter(q=>have.has(q.id));
function wrap(file){
 const src=read(file),names=[...src.matchAll(/^export (?:async )?(?:const|function) (\w+)/gm)].map(m=>m[1]);
 const body=src.replace(/^import .*$/gm,'').replace(/^export /gm,'');
 return `const {${names.join(',')}}=(()=>{\n${body}\nreturn {${names.join(',')}};\n})();`;
}
const script=['taxonomy','evidence','mastery','recommend','session','present','storage','adapters/mock'].map(f=>wrap(`../engine/${f}.mjs`)).join('\n')
 +'\n'+wrap('./data.mjs')
 +`\nconst DATA=${JSON.stringify(all)};\nconst SAMPLES=${JSON.stringify(samples)};\n`+read('./app.js');
const html=read('./template.html').replace('/*TOKENS*/',()=>palette[0]).replace('/*LUMI*/',()=>lumi.join('\n')).replace('/*SCRIPT*/',()=>script.replaceAll('</script','<\\/script'));
new vm.Script(script); // syntax gate
const out=new URL('./index.html',import.meta.url);
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==html){console.error('prototype/index.html is stale');process.exit(1);}console.log('verified prototype');}
else{fs.writeFileSync(out,html);console.log('wrote prototype',html.length,'bytes;',all.questions.length,'questions');}
