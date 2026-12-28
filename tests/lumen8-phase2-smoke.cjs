'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../docs/lumen8-phase1/index.html'),'utf8');
// Verify the originally released Phase 2 app, not whichever app is currently live.
const production=fs.readFileSync(path.join(__dirname,'../docs/lumen8-phase2/index.html'),'utf8').replace("const KEY='lumen8-business-phase2-preview-v1'","const KEY='lumen8-business-v1'");
const oldBytes=Buffer.from(production,'utf8');
assert.equal(require('node:crypto').createHash('sha1').update('blob '+oldBytes.length+'\0').update(oldBytes).digest('hex'),'7d2c4edb2bb62a99af55263bc728382e1741e6b6');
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
const open=(store=new Map(),opts={})=>boot(store,{page:phase2,...opts});
const assertIncludes=(t,part)=>assert.match(t.markup(),part);
function fillDrill(t,wrong=false){t.run('var a=P2_BY(state.draft.p2.plan[state.draft.p2.index]);var r=state.draft.p2.records[a.id];r.selection='+ (wrong?'a.kind==="order"?[...a.correct].reverse():[(a.correct[0]+1)%a.choices.length]':'[...a.correct]'));t.click('p2Check')}
function finishWritten(t,revise=true){t.input('answer','Synthetic first answer with a relevant idea.');t.click('submitAnswer');assertIncludes(t,/Examiner Coach/);assert(!t.markup().includes(t.run('esc(byQ(state.draft.q).model)')));t.click('next');if(revise){t.input('rewrite','Synthetic revised answer with a distinct reasoning consequence.');t.click('checkRevision')}else t.click('stuck');assertIncludes(t,/Model answer still hidden/);t.click('revealModel');assertIncludes(t,/One possible developed answer/);t.run('state.draft.firstChecks=[0];state.draft.finalChecks=[0,1]');t.click('finish')}
(async()=>{
 assert.equal(previousLive,phase1Live,'Actual old production must match the frozen Phase 1 preview except for its key');
 assert.equal(production,phase2.replace("const KEY='"+phaseKey+"'","const KEY='"+live+"'"),'Production and approved Phase 2 preview differ only by storage key');
 assert.deepEqual(scriptsOf(phase2).slice(0,2),scriptsOf(previousLive).slice(0,2),'Question bank and coach must be byte-identical to Phase 1');
 const store=new Map([[live,'PRODUCTION-SENTINEL'],[key,'PHASE1-SENTINEL']]);let t=open(store);
 assert.equal(t.run('KEY'),phaseKey);assert.equal(t.run('units.length'),22);assert.equal(t.run('questions.length'),128);assert.equal(t.run('P2_DRILLS.length'),16);assert.equal(t.run('new Set(P2_DRILLS.map(a=>a.skillId)).size'),7);
 assert.equal((t.markup().match(/data-unit=/g)||[]).length,22);
 // Technique is the first learning content for every command word; independent writing remains unscaffolded.
 for(const [type,objective] of Object.entries({explain:'Build a developed explanation',outline:'Make a point and apply it',analyse:'Develop a chain of reasoning',justify:'Support your decision'})){
   const goal=open();goal.run('start(questions.find(q=>q.type==='+JSON.stringify(type)+'),"path")');
   assert.ok(goal.markup().includes(objective));assert.ok(goal.markup().indexOf('Your answer goal')<goal.markup().indexOf('Topic: '));
   assert.match(goal.markup(),/p2-goal-steps/);assert.match(goal.markup(),/guide to your reasoning, not a formula/);
   assert(!goal.markup().includes(goal.run('esc(byQ(state.draft.q).model)')));
   if(type==='explain')assert.match(goal.markup(),/<strong>Point<\/strong>[\s\S]*<strong>Because<\/strong>[\s\S]*<strong>Business consequence<\/strong>/);
 }

 t.run("go('practice')");assertIncludes(t,/Quick training/);assert.equal((t.markup().match(/class="game p2-game"/g)||[]).length,7);
 t.run("p2SelectTraining('chain')");assertIncludes(t,/Your chain/);t.run('state.p2.training[p2TrainingId].selection=[1];save()');const trainingId=t.run('p2TrainingId');
 t.run("go('path')");t.run("start(questions.find(q=>q.type==='explain'),'path')");t.click('next');
 assertIncludes(t,/Decode the command word/);fillDrill(t,true);assertIncludes(t,/Not quite/);assert.equal(t.snapshot().xp,0);
 t.click('p2Retry');fillDrill(t);assert.equal(t.snapshot().xp,5);t.click('p2Next');
 const firstDraft=t.snapshot().draft;assert.equal(firstDraft.p2.index,1);
 const qid=firstDraft.q;
 t.run("start(questions.find(q=>q.type==='outline'),'lab')");t.click('next');let outlineDraft=t.snapshot().draft;assertIncludes(t,/Decode Outline/);
 t=open(store);assert.deepEqual(t.snapshot().draft,outlineDraft);t.run('resume('+JSON.stringify(qid+':path')+')');assert.deepEqual(t.snapshot().draft,firstDraft);
 fillDrill(t);t.click('p2Next');fillDrill(t);t.click('p2Next');assertIncludes(t,/Your exam answer/);assertIncludes(t,/Point → Because → Business consequence/);
 finishWritten(t);assert.equal(t.snapshot().xp,45);assert.equal(t.snapshot().history.length,1);assert.equal(t.snapshot().history[0].xp,30);assertIncludes(t,/Try a fresh Explain question/);
 t.click('p2Transfer');const independent=t.snapshot().draft;assert.equal(independent.mode,'independent');assert.equal(independent.p2.fresh,true);assert.notEqual(independent.q,qid);assert(!t.markup().includes('Need a hint?'));assert(!t.markup().includes('Your answer goal'));assertIncludes(t,/1\/4/);finishWritten(t,false);assert.equal(t.snapshot().xp,65);assert.equal(t.snapshot().history.length,2);
 assert.deepEqual(t.snapshot().drafts[outlineDraft.q+':lab'],outlineDraft);
 t.run("go('practice');p2SelectTraining('chain')");assert.equal(t.run('p2TrainingId'),trainingId);assert.deepEqual(t.snapshot().p2.training[trainingId].selection,[1]);
 t.run('var a=P2_BY(p2TrainingId),r=state.p2.training[p2TrainingId];r.selection=[...a.correct]');t.click('p2Check');assertIncludes(t,/Nice reasoning/);const xp=t.snapshot().xp;t.click('p2Next');
 t.run('p2TrainingId='+JSON.stringify(trainingId)+';state.p2.training[p2TrainingId]=p2Record();go("drill");state.p2.training[p2TrainingId].selection=[...P2_BY(p2TrainingId).correct]');t.click('p2Check');assert.equal(t.snapshot().xp,xp,'replaying the same mini-game earns zero');
 t.run('start(byQ('+JSON.stringify(qid)+'),"independent")');finishWritten(t,true);assert.equal(t.snapshot().xp,xp,'replaying a written question earns zero');
 t.run("go('progress')");assertIncludes(t,/Practice evidence/);assertIncludes(t,/Personal achievements/);assertIncludes(t,/Answer history/);
 t.click('export');const exported=JSON.parse(await t.downloads[0].text());assert.deepEqual(exported,t.snapshot());let imported=open();imported.run("go('progress')");await imported.el('file').onchange({target:{files:[{text:async()=>JSON.stringify(exported)}]}});assert.deepEqual(imported.snapshot(),exported);
 const invalid={...exported,p2:{...exported.p2,earned:{'drill:nonexistent':5}}};await imported.el('file').onchange({target:{files:[{text:async()=>JSON.stringify(invalid)}]}});assert.deepEqual(imported.snapshot(),exported);
 assert.equal(store.get(live),'PRODUCTION-SENTINEL');assert.equal(store.get(key),'PHASE1-SENTINEL');
 // Real Phase 1 artifact generates synthetic legacy written history and multiple drafts.
 const legacyStore=new Map(), old=boot(legacyStore,{page:previousLive});old.click('continue');old.click('next');old.run('state.draft.choice=types[byQ(state.draft.q).type].correct');old.click('check');old.click('next');finishWritten(old);assert.equal(old.snapshot().xp,70);
 old.run("start(questions.find(q=>q.type==='outline'),'lab')");old.click('next');old.run('state.draft.choice=types[byQ(state.draft.q).type].correct');old.click('check');old.click('next');old.input('answer','Synthetic old parked response.');
 old.run("start(questions.find(q=>q.type==='justify'),'independent')");old.input('answer','Synthetic old unfinished response.');old.click('submitAnswer');old.run("state.draft.aiNotes.first='Synthetic old saved coaching';save()");
 const oldRaw=legacyStore.get(live),oldState=old.snapshot(),compatPage=production;
 const compat=boot(legacyStore,{page:compatPage});assert.equal(legacyStore.get(live),oldRaw);const {p2,...unchanged}=compat.snapshot();assert.deepEqual(unchanged,oldState);compat.click('continue');assert.equal(legacyStore.get(live),oldRaw);assert.deepEqual(compat.snapshot().draft,oldState.draft);assert.equal(compat.run('KEY'),live);assert.equal(compat.run('PREVIEW'),false);assert(!compat.markup().includes('Phase 2 test preview'));
 // Continue with actual production candidate, preserving all prior draft and history fields.
 legacyStore.set(phaseKey,'PHASE2-PREVIEW-SENTINEL');legacyStore.set(key,'PHASE1-PREVIEW-SENTINEL');
 compat.run("start(questions.find(q=>q.type==='explain'),'lab')");assert.equal(compat.snapshot().xp,oldState.xp);assert.deepEqual(compat.snapshot().history,oldState.history);assert.deepEqual(compat.snapshot().dates,oldState.dates);assert.deepEqual(compat.snapshot().completed,oldState.completed);assert.deepEqual(compat.snapshot().drafts[oldState.draft.q+':'+oldState.draft.mode],oldState.draft);
 const restored=boot(legacyStore,{page:production});restored.run('resume('+JSON.stringify(oldState.draft.q+':'+oldState.draft.mode)+')');assert.deepEqual(restored.snapshot().draft,oldState.draft);assert.equal(legacyStore.get(phaseKey),'PHASE2-PREVIEW-SENTINEL');assert.equal(legacyStore.get(key),'PHASE1-PREVIEW-SENTINEL');
 const restoredBackup=restored.snapshot();restored.run("go('progress')");restored.click('export');assert.deepEqual(JSON.parse(await restored.downloads[0].text()),restoredBackup);
 const badProduction=new Map([[live,'invalid legacy data'],[phaseKey,'safe preview']]);const blocked=boot(badProduction,{page:production});blocked.click('continue');assert.equal(badProduction.get(live),'invalid legacy data');assert.equal(badProduction.get(phaseKey),'safe preview');
 const copy=open(new Map([[phaseKey,oldRaw],[live,oldRaw]]));assert.equal(copy.store.get(phaseKey),oldRaw);assert.equal(copy.snapshot().xp,70);copy.run("go('progress')");assertIncludes(copy,/Synthetic old parked response|Unfinished activities/);
 copy.run("start(questions.find(q=>q.type==='explain'),'lab')");assert.equal(copy.snapshot().xp,70);assert.equal(copy.store.get(live),oldRaw);assert.deepEqual(copy.snapshot().drafts[oldState.draft.q+':'+oldState.draft.mode],oldState.draft);
 const corrupt=new Map([[phaseKey,'not JSON']]);const bad=open(corrupt);bad.click('continue');assert.equal(corrupt.get(phaseKey),'not JSON');assert.equal(bad.el('saveWarning').hidden,false);
 const conflict=open(store);store.set(phaseKey,'different tab');conflict.run('save()');assert.equal(store.get(phaseKey),'different tab');assert.equal(conflict.el('saveWarning').hidden,false);
 assert.match(phase2,/connect-src 'none'/);assert(!phase2.includes("const KEY='"+live+"'"));
 // Milestone is optional, unique and separated from ordinary skill evidence.
 const m=open();m.run('state.completed={t1:true,t2:true,t3:true};p2StartFresh(undefined,undefined,3)');assert.equal(m.snapshot().draft.p2.milestone,3);finishWritten(m,false);assert.equal(m.snapshot().xp,35);assert.deepEqual(m.snapshot().p2.milestones,[3]);
 console.log('PASS Phase 2 production release gate: actual legacy production bytes, original storage key, preview isolation, migration/resume/reload and export.');
 console.log('PASS Phase 2: 22 missions / 128 unchanged questions & coach, 16 drills / 7 skills, wrong/correct retry, guided drills, coach/model gate, written rewards, unseen transfer, independent training draft, no duplicate XP, concurrent drafts, reload, backup validation, actual Phase 1 legacy state / byte preservation / isolation, milestone reward, corrupt/conflict storage and CSP');
})().catch(e=>{console.error(e);process.exitCode=1});
