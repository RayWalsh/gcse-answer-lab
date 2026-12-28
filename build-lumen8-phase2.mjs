import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('.',import.meta.url);
const read=name=>fs.readFileSync(new URL('src/lumen8/'+name,root),'utf8');
const args=process.argv.slice(2);
if(args.some(a=>a!=='--check'&&a!=='--production'))throw new Error('Use --production only for the working application; --check verifies the selected artifact.');
const production=args.includes('--production');
if(production)throw new Error('Phase 2 is frozen. Use node build-lumen8.mjs --production for the current live UX-4 artifact.');
const storageKey=production?'lumen8-business-v1':'lumen8-business-phase2-preview-v1';
let app=read('app.js');
function patch(from,to){if(app.split(from).length!==2)throw new Error('Expected exactly one Phase 1 integration anchor: '+from.slice(0,100));app=app.replace(from,()=>to)}
patch("const KEY='/* STORAGE_KEY */';","const KEY='"+storageKey+"';");
patch('Phase 1 test preview · separate progress. Import a backup only if you want to test a copy.','Phase 2 test preview · separate progress. Import a backup only if you want to test a copy.');
patch("🔥 '+streak()+' day'+(streak()===1?'':'s')+'</span>","☀ Practice days: '+Object.values(state.dates).filter(v=>v>0).length+'</span>");
patch('One exam mission is enough to reach your goal.','Take your time — a little practice counts.');
patch("+'<div class=\"sectionhead\"><div><h2>Your exam journey", "+p2PathExtras()+'<div class=\"sectionhead\"><div><h2>Your exam journey");
patch("+byType+'</section><section class=\"card\"><h2>Answer history", "+byType+'</section>'+p2ProgressMarkup()+'<section class=\"card\"><h2>Answer history");
patch("if(d.step===0){inner='<span class=\"tag\">Learn \u00b7 '+u.code+'</span><h1>'+esc(u.title)+'</h1><p>'+esc(u.lesson)+'</p><div class=\"case\"><strong>IN BUSINESS</strong><p>'+esc(u.example)+'</p></div><h3>The exam skill</h3><p>'+esc(t.how)+'</p><div class=\"note\"><strong>'+esc(t.task)+'</strong></div><div class=\"actions\"><button class=\"button\" id=\"next\">Decode the question</button></div>'}","if(d.step===0){inner=p2Intro(q,u,t)}");
patch("const stageNames=['Know the concept'","const stageNames=['Your answer goal'");
patch("caseHtml+prompt+(!independent?'<button class=\"ghost\" id=\"hint\"","caseHtml+prompt+(!independent?p2WritingAim(q):'')+(!independent?'<button class=\"ghost\" id=\"hint\"");
patch("meter((d.step+1)/6*100)+'<span class=\"small\">'+(d.step+1)+'/6</span>","meter(independent?(d.step-1)/4*100:(d.step+1)/6*100)+'<span class=\"small\">'+(independent?(d.step-1)+'/4':(d.step+1)+'/6')+'</span>");
patch('Making reasoning stronger</p>','Revision attempts, not verified improvement</p>');
patch('<h3>Improved answer</h3>','<h3>Revised answer</h3>');
patch('\nload();','\n'+read('phase2-data.js')+'\n'+read('phase2.js')+'\nload();');
const page=read('index.html').replace('/* CSS */',()=>read('style.css')+'\n'+read('phase2.css')).replace('/* DATA */',()=>read('data.js')).replace('/* COACH */',()=>read('coach.js')).replace('/* APP */',()=>app);
const out=new URL('docs/'+(production?'lumen8':'lumen8-phase2')+'/index.html',root);
if(args.includes('--check')){if(fs.readFileSync(out,'utf8')!==page)throw Error('Phase 2 build is stale')}
else{fs.mkdirSync(new URL('.',out),{recursive:true});fs.writeFileSync(out,page)}
console.log('Phase 2 '+(production?'production':'isolated preview')+' '+(args.includes('--check')?'verified':'built')+' at '+fileURLToPath(out));
