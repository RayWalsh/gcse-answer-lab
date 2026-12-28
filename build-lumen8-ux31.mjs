import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {refineUx3} from './src/lumen8/ux31-motion.mjs';
const root=new URL('.',import.meta.url);
if(process.argv.slice(2).some(a=>a!=='--check'))throw Error('UX-3.1 is preview-only; no production flag.');
execFileSync(process.execPath,[fileURLToPath(new URL('build-lumen8-ux3.mjs',root)),'--check'],{stdio:'inherit'});
const base=fs.readFileSync(new URL('docs/lumen8-ux3/index.html',root));
const hash=createHash('sha1').update('blob '+base.length+'\0').update(base).digest('hex');
if(hash!=='7788a94926c847b656671dae2a7669f602f19539')throw Error('Published UX-3 baseline differs');
const html=refineUx3(base.toString('utf8'));
const out=new URL('docs/lumen8-ux31/index.html',root);
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==html)throw Error('UX-3.1 preview build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,html)}
console.log('UX-3.1 '+(process.argv.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
