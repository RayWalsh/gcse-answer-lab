import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
if(process.argv.slice(2).some(a=>a!=='--check'))throw Error('UX-4 is preview only; no production build flag.');
execFileSync(process.execPath,[fileURLToPath(new URL('build-lumen8-ux31.mjs',root)),'--check'],{stdio:'inherit'});
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const base=fs.readFileSync(new URL('docs/lumen8-ux31/index.html',root));
if(createHash('sha1').update('blob '+base.length+'\0').update(base).digest('hex')!=='a122066815cc38a864879353880e9f5ab7375683')throw Error('Approved UX-3.1 baseline differs');
let html=base.toString('utf8');
function replace(a,b){if(html.split(a).length!==2)throw Error('Release baseline anchor changed: '+a);html=html.replace(a,()=>b)}
replace("const KEY='lumen8-business-ux31-preview-v1';","const KEY='lumen8-business-ux4-preview-v1';");
replace('UX-3.1 gentler motion preview · separate test progress. Use fictional answers only.','UX-4 release candidate · separate test progress. Progress → Load fictional test progress.');
const sample=JSON.stringify(JSON.parse(read('fixtures/lumen8-ux4-phase2-synthetic.json'))).replaceAll('<','\\u003c');
replace('\nload();\nuxBoot();','\nconst UX4_SAMPLE='+sample+';\n'+read('src/lumen8/ux4.js')+'\nload();\nuxBoot();');
const out=new URL('docs/lumen8-ux4/index.html',root);
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==html)throw Error('UX-4 preview build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,html)}
console.log('UX-4 '+(process.argv.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
