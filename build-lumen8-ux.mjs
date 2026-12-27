import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
if(process.argv.slice(2).some(a=>a!=='--check'))throw Error('UX-1 is preview-only; no production flag.');
// Build from the exact released Phase 2 composition, not Phase 1 alone.
execFileSync(process.execPath,[fileURLToPath(new URL('build-lumen8-phase2.mjs',root)),'--production','--check'],{stdio:'inherit'});
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
let html=read('docs/lumen8/index.html');
function replace(anchor,value){if(html.split(anchor).length!==2)throw Error('UX baseline anchor changed: '+anchor.slice(0,80));html=html.replace(anchor,()=>value)}
replace("const KEY='lumen8-business-v1';","const KEY='lumen8-business-ux-preview-v1';");
replace('Phase 2 test preview · separate progress. Import a backup only if you want to test a copy.','UX-1 navigation preview · separate test progress. Use fictional answers only.');
replace('</style>',read('src/lumen8/ux.css')+'\n</style>');
replace('\nload();\n\nrender();','\n'+read('src/lumen8/ux.js')+'\nload();\nuxBoot();');
const out=new URL('docs/lumen8-ux/index.html',root);
if(process.argv.includes('--check')){if(read('docs/lumen8-ux/index.html')!==html)throw Error('UX preview build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,html)}
console.log('UX-1 '+(process.argv.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
