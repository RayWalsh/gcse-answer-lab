import fs from 'node:fs';
import {cases,read} from './core.mjs';
const root=new URL('../../',import.meta.url);
const out=new URL('docs/lumen8-phase3b/index.html',root);
const css=read('src/lumen8/style.css');
const template=read('assessments/phase3b/template.html');
const page=template.replace('/* BASE CSS */',()=>css).replace('/* CASE DATA */',()=>JSON.stringify(cases).replace(/</g,'\\u003c'));
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==page)throw Error('Preview stale');}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,page);}
console.log('Phase 3B reviewer: '+cases.length+' cases');
