'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../docs/lumen8-phase1/index.html'),'utf8');
const production=fs.readFileSync(path.join(__dirname,'../docs/lumen8/index.html'),'utf8');
const phase1Live=html.replace("const KEY='lumen8-business-phase1-preview-v1'","const KEY='lumen8-business-v1'");
const previousLive=process.env.LUMEN8_PRE_RELEASE_HTML?fs.readFileSync(process.env.LUMEN8_PRE_RELEASE_HTML,'utf8'):phase1Live;
const scriptsOf=page=>[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const key='lumen8-business-phase1-preview-v1', live='lumen8-business-v1';
function boot(store=new Map(),{failure=false,page=html}={}){
  const elements=new Map(), downloads=[];
  function element(id){if(!elements.has(id))elements.set(id,{id,style:{},focus(){},select(){},click(){this.onclick?.()},querySelector(){return null},classList:{toggle(){}},set innerHTML(v){this.markup=v;for(const m of v.matchAll(/id="([^"]+)"/g))element(m[1])},get innerHTML(){return this.markup||''}});return elements.get(id)}
  ['main','side','mobile','toast','saveWarning'].forEach(element);
  const ctx=vm.createContext({console,Blob,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},document:{getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>element('choice'),createElement:()=>element('download'),addEventListener(){},activeElement:null,body:element('body')},window:{scrollTo(){},addEventListener(){},visualViewport:null},setTimeout:()=>1,clearTimeout(){},confirm:()=>true,navigator:{},localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(failure)throw Error('quota');store.set(k,v)}}});
  scriptsOf(page).forEach(s=>vm.runInContext(s,ctx));
  const run=s=>vm.runInContext(s,ctx);
  return {run,el:element,click:id=>element(id).onclick(),input:(id,value)=>{element(id).value=value;element(id).oninput()},store,downloads, snapshot:()=>JSON.parse(run('JSON.stringify(state)')), markup:()=>element('main').innerHTML};
}
const phase2=fs.readFileSync(path.join(__dirname,'../docs/lumen8-phase2/index.html'),'utf8');
const phaseKey='lumen8-business-phase2-preview-v1';
const phase3=fs.readFileSync(path.join(__dirname,'../docs/lumen8-phase3/index.html'),'utf8');
const key3='lumen8-business-phase3-preview-v1';
const open=(store=new Map(),opts={})=>boot(store,{page:phase3,...opts});
const assertIncludes=(t,part)=>assert.match(t.markup(),part);
function fillDrill(t,wrong=false){t.run('var a=P2_BY(state.draft.p2.plan[state.draft.p2.index]);var r=state.draft.p2.records[a.id];r.selection='+ (wrong?'a.kind==="order"?[...a.correct].reverse():[(a.correct[0]+1)%a.choices.length]':'[...a.correct]'));t.click('p2Check')}
function finishWritten(t,revise=true){t.input('answer','Synthetic first answer with a relevant idea.');t.click('submitAnswer');assertIncludes(t,/Examiner Coach/);assert(!t.markup().includes(t.run('esc(byQ(state.draft.q).model)')));t.click('next');if(revise){t.input('rewrite','Synthetic revised answer with a distinct reasoning consequence.');t.click('checkRevision')}else t.click('stuck');assertIncludes(t,/Model answer still hidden/);t.click('revealModel');assertIncludes(t,/One possible developed answer/);t.run('state.draft.firstChecks=[0];state.draft.finalChecks=[0,1]');t.click('finish')}
(async()=>{
 assert.deepEqual(scriptsOf(phase3).slice(0,2),scriptsOf(production).slice(0,2),'original bank and legacy coach source stay unchanged');
 const sentinel=new Map([[live,'PROD'],[key,'P1'],[phaseKey,'P2'],['lumen8-business-phase3-concept-v1','CONCEPT']]);
 let t=open(sentinel);assert.equal(t.run('KEY'),key3);assert.equal(t.run('units.length'),22);assert.equal(t.run('questions.length'),128);
 assert.equal(t.run('Object.keys(P3_RUBRICS).length'),82);assert.equal(t.run('P2_DRILLS.length'),16);
 assert.equal((t.markup().match(/data-unit=/g)||[]).length,22);
 assert.equal(t.run('new Set(P3_ROWS.map(r=>r[0])).size'),82);
 const review=(id,a)=>JSON.parse(t.run('JSON.stringify(p3Review(byQ('+JSON.stringify(id)+'),'+JSON.stringify(a)+'))'));
 function expect(id,a,focus){const r=review(id,a);assert.equal(r.focus.id,focus,a);assert(r.criteria.every(c=>!c.present));return r}
 // Authored adversarial cases, no score or false-positive "met" status.
 expect('ex1','Technology creates opportunities because it is good for business. Therefore sales and profits increase.','point');
 assert.match(review('ex1','Technology guarantees profit even without customers.').focus.name,/certainty/);
 assert.match(review('ex24','Revenue is profit.').focus.name,/concept/);
 assert.match(review('ex29','Qualitative data is numerical.').focus.name,/concept/);
 assert.match(review('ex10','Added value is profit.').focus.name,/concept/);
 assert.match(review('ex20','A gap proves demand.').focus.name,/concept/);
 const partial=expect('ex1','An entrepreneur could use video calls to offer online tutoring.','reason');
 const strong=review('ex1','Video calling allows an entrepreneur to provide tutoring remotely. They can teach students who live too far away to travel to their premises, opening up a wider market for paid lessons.');
 assert.equal(strong.focus.name,'Check your reasoning');
 assert(strong.criteria.every(c=>c.status==='wording clue'));
 assert.match(review('ex1','Online tutoring is useful. Online tutoring is useful.').focus.name,/new idea/);
 assert.match(review('ex1','Explain one way a change in technology could create a business opportunity.').focus.name,/repeating/);
 assert.equal(review('ol1','QuickFix QuickFix QuickFix.').criteria.find(c=>c.id==='context').status,'self-check');
 assert.equal(review('ol1','Online booking lets the mechanic repair bikes instead of answering calls.').criteria.find(c=>c.id==='context').status,'wording clue');
 assert(review('ju22','I would cut prices to attract office workers on tight budgets. A cheaper lunch could retain demand, although lower margins may be a problem if sales do not rise.').criteria.every(c=>!c.present));
 assert(review('ju22','I would promote fast service for office workers. They have limited time, so the café can protect sales without lowering margins. However promotion costs money.').criteria.every(c=>!c.present));
 const alt=review('ex1','A wearable sensor gives a runner personalised coaching during a marathon, something previously difficult to deliver.');assert(alt.criteria.every(c=>!c.present));
 assert(!JSON.stringify(alt).includes('incorrect'));
 // Every question is reviewable; no model reveal; no numeric grade; each focus has two hints.
 for(const id of JSON.parse(t.run('JSON.stringify(Object.keys(P3_RUBRICS))'))){const r=review(id,'An original unfamiliar answer.');assert(r.focus.prompt);assert.equal(r.focus.hints.length,2);assert(r.criteria.every(c=>['wording clue','self-check'].includes(c.status)))}
 // Guided answer-goal order and process distinction.
 for(const [id,aim] of [['ex1','Because / how'],['ex3','Business consequence'],['ol1','linked explanation'],['an1','Case detail'],['ju1','Evaluate']]){const x=open();x.run('start(byQ('+JSON.stringify(id)+'),"path")');assertIncludes(x,/Your answer goal/);assert(x.markup().indexOf('Your answer goal')<x.markup().indexOf('Topic: '));assert(x.markup().includes(aim))}
 t.run('start(byQ("ex1"),"path")');t.click('next');fillDrill(t,true);t.click('p2Retry');fillDrill(t);t.click('p2Next');fillDrill(t);t.click('p2Next');fillDrill(t);t.click('p2Next');
 assertIncludes(t,/Point → How it works → Further development/);
 t.input('answer','Technology creates opportunities because it is good for business. Therefore sales and profits increase.');t.click('submitAnswer');
 assertIncludes(t,/YOUR NEXT IMPROVEMENT/);assertIncludes(t,/not marking/);assert(!t.markup().includes(t.run('esc(byQ("ex1").model)')));
 t.click('p3Hint');t.click('p3Hint');assertIncludes(t,/Hint 2/);assert.deepEqual(t.snapshot().draft.p3Hints,{first:2});
 const before=t.snapshot().draft;
 t.run('go("path");start(byQ("ol1"),"independent")');assert(!t.markup().includes('Your answer goal'));assert(!t.markup().includes('Need a hint?'));
 t=open(sentinel);t.run('resume("ex1:path")');assert.deepEqual(t.snapshot().draft,before);t.click('next');assertIncludes(t,/Hint 2/);
 t.input('rewrite','An entrepreneur could use video calls to offer online tutoring.');t.click('checkRevision');assertIncludes(t,/What changed/);assertIncludes(t,/Model answer still hidden/);assert(!t.markup().includes(t.run('esc(byQ("ex1").model)')));
 t.click('p3Hint');t.click('another');assertIncludes(t,/Hint 1/);
 t.input('rewrite','Video calling allows an entrepreneur to provide tutoring remotely. They can teach students who live too far away to travel to their premises, opening up a wider market for paid lessons.');t.click('checkRevision');assertIncludes(t,/Check your reasoning/);assertIncludes(t,/FIRST ANSWER/);assertIncludes(t,/LATEST ANSWER/);t.click('revealModel');assertIncludes(t,/One possible developed answer/);t.click('finish');
 assert.equal(t.snapshot().xp,45);assert.equal(t.snapshot().history[0].rounds.length,2);assert.deepEqual(t.snapshot().history[0].p3Hints,{first:2,round1:1});
 t.click('p2Transfer');assert.equal(t.snapshot().draft.mode,'independent');assert.notEqual(t.snapshot().draft.q,'ex1');
 // Stuck path: no invented improvement, no blocked completion.
 t.input('answer','An unfamiliar attempt.');t.click('submitAnswer');t.click('next');t.click('stuck');assertIncludes(t,/No changed revision yet/);assertIncludes(t,/Model answer still hidden/);t.click('revealModel');t.click('finish');
 assert.equal(t.snapshot().xp,65);assert.equal(t.snapshot().history[1].improved,false);
 t.run('go("practice")');assert.equal((t.markup().match(/class="game p2-game"/g)||[]).length,7);
 t.run('go("progress")');assertIncludes(t,/Personal achievements/);t.click('export');const exported=JSON.parse(await t.downloads[0].text());assert.deepEqual(exported,t.snapshot());
 const importCopy=open();importCopy.run('go("progress")');await importCopy.el('file').onchange({target:{files:[{text:async()=>JSON.stringify(exported)}]}});assert.deepEqual(importCopy.snapshot(),exported);
 // Actual released Phase 2 synthetic data, not user data: import/candidate load with frozen production key (in-memory test).
 const oldStore=new Map(),old=boot(oldStore,{page:production});old.run('start(byQ("ex3"),"independent")');finishWritten(old);old.run('start(byQ("ol1"),"independent")');old.input('answer','Synthetic parked answer');
 old.run('start(byQ("ju22"),"lab")');old.run('state.draft.step=3;state.draft.answer="Synthetic original";state.draft.aiNotes.first="Synthetic saved note";save()');
 const raw=oldStore.get(live),oldState=old.snapshot(),candidate=phase3.replace("const KEY='"+key3+"'","const KEY='"+live+"'");
 const c=boot(oldStore,{page:candidate});assert.equal(oldStore.get(live),raw);assert.deepEqual(c.snapshot(),oldState);c.click('continue');assert.equal(oldStore.get(live),raw);assert.deepEqual(c.snapshot().draft,oldState.draft);
 c.click('p3Hint');assert.deepEqual(c.snapshot().history,oldState.history);assert.deepEqual(c.snapshot().p2,oldState.p2);assert.deepEqual(c.snapshot().drafts,oldState.drafts);assert.equal(c.snapshot().xp,oldState.xp);
 const resumed=boot(oldStore,{page:candidate});assert.deepEqual(resumed.snapshot(),c.snapshot());assert.equal(resumed.snapshot().draft.aiNotes.first,'Synthetic saved note');
 const bad=new Map([[key3,'corrupt']]);const blocked=open(bad);blocked.click('continue');assert.equal(bad.get(key3),'corrupt');
 const conflict=open(sentinel);sentinel.set(key3,'other tab');conflict.run('save()');assert.equal(sentinel.get(key3),'other tab');
 for(const [k,v] of [[live,'PROD'],[key,'P1'],[phaseKey,'P2'],['lumen8-business-phase3-concept-v1','CONCEPT']])assert.equal(sentinel.get(k),v);
 assert.match(phase3,/connect-src 'none'/);
 console.log('PASS Phase 3: 82 rubrics / 128 unchanged questions / 22 missions; adversarial and alternate wordings; 4 command goals and process distinction; guided drills, two hint rounds, independent transfer, stuck escape, model gates, rewards, history, export/import, actual Phase 2 synthetic storage compatibility, preview isolation and CSP.');
})().catch(e=>{console.error(e);process.exitCode=1});
