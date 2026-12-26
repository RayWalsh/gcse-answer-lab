import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('.', import.meta.url);
const read = name => fs.readFileSync(new URL('src/lumen8/'+name, root),'utf8');
const page = read('index.html')
  .replace('/* CSS */',()=>read('style.css'))
  .replace('/* DATA */',()=>read('data.js'))
  .replace('/* COACH */',()=>read('coach.js'))
  .replace('/* APP */',()=>read('app.js').replace('/* STORAGE_KEY */','lumen8-business-phase1-preview-v1'));
const output = new URL('docs/lumen8-phase1/index.html',root);
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output,'utf8')!==page) throw new Error('Preview build is stale');
} else {
  fs.mkdirSync(new URL('.',output),{recursive:true});
  fs.writeFileSync(output,page);
}
console.log('Lumen8 Phase 1 preview '+(process.argv.includes('--check')?'verified':'built')+' at '+fileURLToPath(output));
