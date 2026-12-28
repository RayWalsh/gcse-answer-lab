// Read-only access to the Phase 3B examiner contracts at a pinned commit.
// Nothing is copied into this branch and nothing on Phase 3B is modified:
// `git archive` extracts the pinned tree into a temporary directory.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import vm from 'node:vm';

// Head of lumen8-phase3b-hosted-pilot when this work was done.
export const PIN='d30c8830ca39def90db67afbc15e033513064082';
const repo=fileURLToPath(new URL('../',import.meta.url));
let cached;

export function extract(){
 if(cached)return cached;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lumen8-p3b-'));
 let tar;
 try{tar=execFileSync('git',['-C',repo,'archive',PIN,'assessments','src','hosted'],{maxBuffer:64*1024*1024,stdio:['ignore','pipe','pipe']});}
 catch(e){throw Error(`Pinned Phase 3B commit ${PIN} is not available. Run: git fetch origin lumen8-phase3b-hosted-pilot\n${e.stderr||e.message}`);}
 execFileSync('tar',['-x','-C',dir],{input:tar});
 process.once('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
 return cached=dir;
}
export async function phase3b(){
 const dir=extract(),load=f=>import(pathToFileURL(path.join(dir,'assessments/phase3b',f)));
 const [core,v3,v31,v32,bank]=await Promise.all(['core.mjs','semantic-v3.mjs','semantic-v31.mjs','semantic-v32.mjs','bank.mjs'].map(load));
 const questions=vm.runInNewContext(core.read('src/lumen8/data.js')+'\nquestions');
 return {dir,core,v3,v31,v32,bank:bank.bank,questions};
}
