import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
if(process.argv.slice(2).some(a=>a!=='--check'))throw Error('UX-3 is preview-only; no production flag.');
execFileSync(process.execPath,[fileURLToPath(new URL('build-lumen8-ux2.mjs',root)),'--check'],{stdio:'inherit'});
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
let html=read('docs/lumen8-ux2/index.html');
function replace(anchor,value){if(html.split(anchor).length!==2)throw Error('UX-2 baseline anchor changed: '+anchor.slice(0,80));html=html.replace(anchor,()=>value)}
replace("const KEY='lumen8-business-ux2-preview-v1';","const KEY='lumen8-business-ux3-preview-v1';");
replace('UX-2 connected learning preview · separate test progress. Use fictional answers only.','UX-3 motion & polish preview · separate test progress. Use fictional answers only.');
// Static line icons with retained visible labels and accessible navigation semantics.
replace("const nav=[['path','✦','Journey'],['lab','◈','Exam lab'],['practice','◎','Training'],['progress','★','Progress']];","const nav=[['path',ux3Icon('path'),'Journey'],['lab',ux3Icon('lab'),'Exam Lab'],['practice',ux3Icon('practice'),'Training'],['progress',ux3Icon('progress'),'Progress']];");
replace("const text=s.status==='complete'?'✓':s.status==='current'?'●':s.status==='resume'?'↗':'–',label=","const text=ux3Icon(s.status==='complete'?'check':s.status==='current'?'current':s.status==='resume'?'resume':'lock'),label=");
replace("(a.length?'✓':icons[Number(u.id.slice(1))-1])","ux3Icon(a.length||state.completed[u.id]?'check':d.length?'resume':'book')");
replace('Guided review · not an official mark','On-device technique checks · not an official mark');
replace('<span class="coach-badge">COACH</span>','');
replace('</style>',read('src/lumen8/ux3.css')+'\n</style>');
replace('\nload();\nuxBoot();','\n'+read('src/lumen8/ux3.js')+'\nload();\nuxBoot();');
const out=new URL('docs/lumen8-ux3/index.html',root);
if(process.argv.includes('--check')){if(read('docs/lumen8-ux3/index.html')!==html)throw Error('UX-3 preview build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,html)}
console.log('UX-3 '+(process.argv.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
