'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {boot,scripts}=require('./lumen8-ux4-harness.cjs'),{makePhase1,makePhase2}=require('./lumen8-ux4-fixtures.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('docs/lumen8-ux4/index.html'),production=read('docs/lumen8-phase2/index.html').replace("const KEY='lumen8-business-phase2-preview-v1'","const KEY='lumen8-business-v1'"),key='lumen8-business-ux4-preview-v1',live='lumen8-business-v1';
const candidate=read('docs/lumen8/index.html'); // exact production-target bytes in isolated release workspace
const fixture=JSON.parse(read('fixtures/lumen8-ux4-phase2-synthetic.json'));
const clone=x=>JSON.parse(JSON.stringify(x)),open=(store=new Map(),opts={})=>boot(store,null,{html,...opts});
async function importBackup(t,x,hook){t.run("go('progress')");await t.element('file').onchange({target:{files:[{text:async()=>{hook?.();return typeof x==='string'?x:JSON.stringify(x)}}],value:''}})}
(async()=>{
 assert.deepEqual(fixture,makePhase2());assert.deepEqual(scripts(html).slice(0,2),scripts(production).slice(0,2));
 const sentinels=['lumen8-business-v1','lumen8-business-phase1-preview-v1','lumen8-business-phase2-preview-v1','lumen8-business-ux-preview-v1','lumen8-business-ux2-preview-v1','lumen8-business-ux3-preview-v1','lumen8-business-ux31-preview-v1','lumen8-v2-visual-demo-1'].flatMap(k=>[k,k+':navigation']);
 const store=new Map(sentinels.map(k=>[k,'sentinel:'+k])),t=open(store);
 assert.equal(t.run('KEY'),key);assert.equal(t.run('units.length'),22);assert.equal(t.run('questions.length'),128);assert.equal((t.nav().match(/data-nav=/g)||[]).length,4);
 t.run("go('progress')");t.click('ux4Sample');assert.deepEqual(t.snapshot(),fixture);
 assert.equal(t.snapshot().history.length,3);assert.equal(t.snapshot().xp,85);assert.equal(Object.keys(t.snapshot().drafts).length,2);
 assert.match(t.markup(),/Load fictional test progress/);
 t.run("go('path')");t.action('data-ux-topic',2);t.action('data-unit','t12');assert.equal(t.route().view,'attempts');
 t.action('data-ux-attempt',1);assert.equal(t.route().i,1);assert.ok(t.markup().includes(fixture.history[1].answer));
 t.click('uxExit');t.action('data-ux-topic',1);t.action('data-unit','t1');assert.equal(t.route().view,'review');assert.equal(t.route().q,fixture.history[0].q);
 assert.ok(t.markup().includes(fixture.history[0].answer));assert.ok(t.markup().includes(fixture.history[0].rewrite));assert.ok(t.markup().includes('Fictional saved coaching note'));
 assert.deepEqual(t.snapshot(),fixture);
 t.hist.back();assert.equal(t.route().view,'path');t.hist.forward();assert.equal(t.route().q,fixture.history[0].q);
 let reloaded=boot(store,t.historySnapshot(),{html});assert.equal(reloaded.route().q,fixture.history[0].q);assert.deepEqual(reloaded.snapshot(),fixture);
 t.run("go('progress')");t.click('export');assert.deepEqual(JSON.parse(await t.downloads[0].text()),fixture);
 const before=store.get(key);for(const change of [x=>x.history[0].topic='t12',x=>x.history[0].aiNotes=['invalid'],x=>x.history[0].rounds=[null],x=>x.history[0].total=0,x=>x.history[0].p2.drills=['bogus'],x=>x.draft.firstChecks=[999],x=>x.completed=[]]){
  const bad=clone(fixture);change(bad);await importBackup(t,bad);assert.equal(store.get(key),before);assert.deepEqual(t.snapshot(),fixture)
 }
 await importBackup(t,'{broken');assert.equal(store.get(key),before);
 const cancel=open(store,{confirmAction:()=>false});await importBackup(cancel,{...fixture,goal:100});assert.equal(store.get(key),before);assert.deepEqual(cancel.snapshot(),fixture);
 let fail=false;const failing=open(store,{fail:k=>fail&&k===key});fail=true;await importBackup(failing,{...fixture,goal:100});assert.equal(store.get(key),before);assert.deepEqual(failing.snapshot(),fixture);
 const concurrent=open(store);const newer={...fixture,goal:75};await importBackup(concurrent,{...fixture,goal:100},()=>store.set(key,JSON.stringify(newer)));assert.equal(store.get(key),JSON.stringify(newer));assert.deepEqual(concurrent.snapshot(),fixture);
 const concurrent2=open(store,{confirmAction:()=>{store.set(key,JSON.stringify({...newer,goal:80}));return true}});await importBackup(concurrent2,fixture);assert.equal(JSON.parse(store.get(key)).goal,80);assert.equal(concurrent2.snapshot().goal,75);
 const badRaw='unreadable exact bytes: {invalid',badStore=new Map([[key,badRaw]]),bad=open(badStore);assert.equal(badStore.get(key),badRaw);assert.equal(bad.run('readFailed'),true);
 bad.run("go('progress')");bad.click('ux4Raw');assert.equal(await bad.downloads[0].text(),badRaw);await importBackup(bad,fixture);assert.deepEqual(bad.snapshot(),fixture);assert.equal(bad.run('readFailed'),false);
 const epoch=open(new Map([[key,JSON.stringify(fixture)]]));epoch.action('data-unit','t1');assert.equal(epoch.route().view,'review');const stale=epoch.route();await importBackup(epoch,{...fixture,history:fixture.history.slice(1)});epoch.run('uxNavigate('+JSON.stringify(stale)+',{pop:true})');assert.notEqual(epoch.route().view,'review');
 for(const k of sentinels)assert.equal(store.get(k),'sentinel:'+k);
 assert(t.reads.every(k=>k===key||k===key+':navigation'));assert(t.writes.every(k=>k===key||k===key+':navigation'));
 // Actual released Phase 1 and Phase 2 synthetic progress; exact staged production bytes.
 for(const legacy of [makePhase1(),fixture]){
   const raw=JSON.stringify(legacy),s=new Map([[live,raw],[key,'preview sentinel']]),v=boot(s,null,{html:candidate});
   assert.equal(s.get(live),raw);assert(v.writes.every(k=>k!==live));
   for(const k of Object.keys(legacy))assert.deepEqual(v.snapshot()[k],legacy[k],k+' preserved');
   v.run("go('progress')");assert(!v.element('ux4Sample'));v.click('export');assert.deepEqual(JSON.parse(await v.downloads[0].text()),v.snapshot());
   const dk=legacy.draft.q+':'+legacy.draft.mode;v.run('resume('+JSON.stringify(dk)+')');assert.deepEqual(v.snapshot().draft,legacy.draft);
   v.run('finish()');assert.equal(v.snapshot().history.length,legacy.history.length); // cannot skip model
   if(legacy.draft.step===2){v.input('answer','Fictional continued legacy draft with preserved history.')}
   else {v.run('save()')}
   const updated=v.snapshot();assert.deepEqual(updated.history,legacy.history);assert.deepEqual(updated.completed,legacy.completed);assert.deepEqual(updated.dates,legacy.dates);assert.equal(updated.xp,legacy.xp);assert.deepEqual(updated.drafts,legacy.drafts);
   const newRaw=s.get(live);const rollback=boot(s,null,{html:production});assert.equal(s.get(live),newRaw);assert.deepEqual(rollback.snapshot(),updated);
   rollback.run('state.goal=90;save()');const oldWrite=s.get(live);v.run('state.goal=95;save()');assert.equal(s.get(live),oldWrite);assert.equal(v.run('storageOK'),false);
   const next=boot(s,null,{html:candidate});assert.equal(next.snapshot().goal,90);next.run('state.goal=110;save()');const nextWrite=s.get(live);rollback.run('state.goal=120;save()');assert.equal(s.get(live),nextWrite);assert.equal(rollback.run('storageOK'),false);assert.equal(s.get(key),'preview sentinel');
 }
 // Direct production import/export, failed replacement, corrupt recovery, and post-write rollback.
 assert.match(candidate,/const KEY='lumen8-business-v1'/);
 assert(!candidate.includes('UX4_SAMPLE'));assert(!candidate.includes('ux4Sample'));assert(!candidate.includes('UX-4 release candidate'));
 assert.deepEqual(scripts(candidate).slice(0,2),scripts(production).slice(0,2));
 const prodStore=new Map(sentinels.filter(k=>k!==live&&k!==live+':navigation').map(k=>[k,'sentinel:'+k]));
 const raw=JSON.stringify(fixture);prodStore.set(live,raw);
 const prod=boot(prodStore,null,{html:candidate});
 assert.equal(prodStore.get(live),raw);assert.equal(prod.run('state.xp'),85);
 prod.action('data-ux-topic',2);prod.action('data-ux-topic',1);prod.action('data-unit','t1');assert.equal(prod.route().q,fixture.history[0].q);
 assert.ok(prod.markup().includes(fixture.history[0].answer));assert.ok(prod.markup().includes(fixture.history[0].rewrite));assert.ok(prod.markup().includes('Fictional saved coaching note'));
 assert.equal(prodStore.get(live),raw);
 prod.run("go('progress')");prod.click('export');assert.deepEqual(JSON.parse(await prod.downloads[0].text()),fixture);
 const replacement={...fixture,goal:85};await importBackup(prod,replacement);assert.deepEqual(prod.snapshot(),replacement);
 const saved=prodStore.get(live);const invalid=clone(replacement);invalid.history[0].topic='t12';await importBackup(prod,invalid);assert.equal(prodStore.get(live),saved);
 const denied=boot(prodStore,null,{html:candidate,fail:k=>k===live});await importBackup(denied,{...replacement,goal:99});assert.equal(prodStore.get(live),saved);assert.deepEqual(denied.snapshot(),replacement);
 const corruptRaw='invalid saved legacy bytes';const corruptStore=new Map([[live,corruptRaw]]);const damaged=boot(corruptStore,null,{html:candidate});assert.equal(damaged.run('readFailed'),true);assert.equal(corruptStore.get(live),corruptRaw);
 damaged.run("go('progress')");damaged.click('ux4Raw');assert.equal(await damaged.downloads[0].text(),corruptRaw);await importBackup(damaged,fixture);assert.deepEqual(damaged.snapshot(),fixture);
 // Finish a fresh question with existing progress, then open the prior actual app with those new bytes.
 prod.run("go('lab');start(questions.find(q=>q.topic==='t5'&&q.type!=='mc'),'independent')");const q=prod.snapshot().draft.q;
 prod.input('answer','Synthetic production continuation with a business consequence.');prod.click('submitAnswer');prod.click('next');prod.input('rewrite','Synthetic production revision with a more specific consequence.');prod.click('checkRevision');prod.click('revealModel');prod.click('finish');
 const after=prod.snapshot();assert.equal(after.history.length,fixture.history.length+1);assert.deepEqual(after.history.slice(0,3),fixture.history);assert.equal(after.history.at(-1).q,q);assert.equal(after.xp,fixture.xp+30);
 assert.equal(boot(prodStore,null,{html:production}).snapshot().xp,after.xp);
 assert.deepEqual(boot(prodStore,null,{html:production}).snapshot(),after);
 const newApp=boot(prodStore,null,{html:candidate});assert.deepEqual(newApp.snapshot(),after);
 assert(newApp.reads.every(k=>k===live||k===live+':navigation'));assert(newApp.writes.every(k=>k===live||k===live+':navigation'));
 for(const k of sentinels.filter(k=>k!==live&&k!==live+':navigation'))assert.equal(prodStore.get(k),'sentinel:'+k);
 console.log('PASS UX-4: actual Phase 1/2 fixtures, exact 1.1/1.2 review, repeat attempts, saved coaching, parallel drafts, history/reload, export, invalid/cancelled/quota/stale/concurrent import, corrupt byte recovery, stale history invalidation, unchanged learning scripts, preview key isolation, same-key migration/rollback and stale-tab protection (synthetic stores with exact production artifact).');
})().catch(e=>{console.error(e);process.exitCode=1});
