import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
// Phase 1 preview remains frozen; working Lumen8 now uses the approved UX-4 production builder.
if (process.argv.includes('--production')) { await import('./build-lumen8-ux4-production.mjs'); process.exit(0); }
const root = new URL('.', import.meta.url);
const read = name => fs.readFileSync(new URL('src/lumen8/'+name, root),'utf8');
const production = process.argv.includes('--production');
const target = production ? 'lumen8' : 'lumen8-phase1';
const storageKey = production ? 'lumen8-business-v1' : 'lumen8-business-phase1-preview-v1';
const page = read('index.html')
  .replace('/* CSS */',()=>read('style.css'))
  .replace('/* DATA */',()=>read('data.js'))
  .replace('/* COACH */',()=>read('coach.js'))
  .replace('/* APP */',()=>read('app.js').replace('/* STORAGE_KEY */',storageKey));
const output = new URL('docs/'+target+'/index.html',root);
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output,'utf8')!==page) throw new Error(target+' build is stale');
} else {
  fs.mkdirSync(new URL('.',output),{recursive:true});
  fs.writeFileSync(output,page);
}
console.log('Lumen8 '+(production?'production':'Phase 1 preview')+' '+(process.argv.includes('--check')?'verified':'built')+' at '+fileURLToPath(output));
