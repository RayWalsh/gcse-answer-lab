import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
if(process.argv.slice(2).some(a=>a!=='--check'))throw Error('UX-2 is preview-only; no production flag.');
execFileSync(process.execPath,[fileURLToPath(new URL('build-lumen8-ux.mjs',root)),'--check'],{stdio:'inherit'});
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
let html=read('docs/lumen8-ux/index.html');
function replace(anchor,value){if(html.split(anchor).length!==2)throw Error('UX-1 baseline anchor changed: '+anchor.slice(0,80));html=html.replace(anchor,()=>value)}
replace("const KEY='lumen8-business-ux-preview-v1';","const KEY='lumen8-business-ux2-preview-v1';");
replace('UX-1 navigation preview · separate test progress. Use fictional answers only.','UX-2 connected learning preview · separate test progress. Use fictional answers only.');
// New independent drafts remember the originating tab during the existing atomic save.
replace('modelRevealed:false,p2:{plan,index:0',"modelRevealed:false,...(mode==='independent'?{ux2Origin:ux2OriginForMode()}:{}),p2:{plan,index:0");
replace('const featuredStatus=uxStatus(featured),fq=featuredStatus.q,done=', 'const featuredStatus=uxStatus(featured),fq=pending?byQ(pending.q):(state.completed[featured.id]||featuredStatus.a.length?featuredStatus.q:pickQuestion(featured)),done=');
replace("act('continue',()=>pending?resume(draftKey(pending)):uxOpenMission(featured.id));", "act('continue',()=>pending?resume(draftKey(pending)):state.completed[featured.id]||featuredStatus.a.length?uxOpenMission(featured.id):start(pickQuestion(featured),'path'));");
replace("'data-ux-question'];","'data-ux-question','data-ux2-stage'];");
replace('</style>',read('src/lumen8/ux2.css')+'\n</style>');
replace('\nload();\nuxBoot();','\n'+read('src/lumen8/ux2.js')+'\nload();\nuxBoot();');
const out=new URL('docs/lumen8-ux2/index.html',root);
if(process.argv.includes('--check')){if(read('docs/lumen8-ux2/index.html')!==html)throw Error('UX-2 preview build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,html)}
console.log('UX-2 '+(process.argv.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
