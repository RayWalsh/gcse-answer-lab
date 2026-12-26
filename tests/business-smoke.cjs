const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const elements={};let saved=null;
const document={getElementById:id=>elements[id]??={innerHTML:'',textContent:'',disabled:false,onclick:null,value:''},querySelectorAll:()=>[]};
document.getElementById('app').querySelector=()=>null;
const ctx={document,localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},window:{scrollTo(){}},confirm:()=>true,console};
vm.createContext(ctx);
const run=code=>vm.runInContext(code,ctx);
run(fs.readFileSync('src/business/data.js','utf8'));run(fs.readFileSync('src/business/app.js','utf8'));
assert.match(elements.app.innerHTML,/128/);
const result=run('JSON.stringify({units:units.length,total:questions.length,counts:questions.reduce((a,q)=>(a[q.type]=(a[q.type]||0)+1,a),{}),missing:units.filter(u=>!questions.some(q=>q.topic===u.id&&q.type==="mc")||!questions.some(q=>q.topic===u.id&&q.type==="explain")).map(u=>u.title),duplicate:questions.length-new Set(questions.map(q=>q.id)).size,invalid:questions.filter(q=>!unit(q.topic)||!q.prompt||(q.type==="mc"?(!q.options[q.correct]||!q.explanation):(!q.points?.length||!q.model))).length})');
const report=JSON.parse(result);assert.equal(report.total,128);assert.equal(report.units,22);assert.deepEqual(report.missing,[]);assert.equal(report.duplicate,0);assert.equal(report.invalid,0);
run('go("learn")');assert.match(elements.app.innerHTML,/Market mapping/);
run('selectedLesson="t20";go("lesson")');assert.match(elements.app.innerHTML,/Example market map/);
run('mode="guided";store.settings.scope="all";store.settings.module="all";store.settings.size=3;store.settings.format="mixed";newSession()');
for(let i=0;i<3;i++){assert.match(elements.app.innerHTML,/Knowledge check/);run('store.session.choice=byId(store.session.items[store.session.index].mc).correct;render()');elements.next.onclick();assert.match(elements.app.innerHTML,/Your answer/);run('store.session.answer="First response";render()');elements.next.onclick();assert.match(elements.app.innerHTML,/One possible answer/);run('store.session.checks=[true];render()');elements.next.onclick();assert.match(elements.app.innerHTML,/Build your reasoning/);run('store.session.rewrite="Improved answer";store.session.after=[true,true];render()');elements.next.onclick()}
assert.match(elements.app.innerHTML,/Session results/);assert.equal(run('store.history.length'),3);
run('mode="mock";store.settings.module="all";store.settings.scope="all";newSession()');assert.equal(run('store.session.items.length'),10);
for(let i=0;i<10;i++){assert.doesNotMatch(elements.app.innerHTML,/One possible answer/);run('store.session.choice=0;store.session.answer="Mock answer";render()');elements.next.onclick()}
for(let i=0;i<10;i++){assert.match(elements.app.innerHTML,/Assessment review/);elements.next.onclick()}
assert.match(elements.app.innerHTML,/Session results/);assert.equal(run('store.history.length'),13);
run('go("progress")');assert.match(elements.app.innerHTML,/Topics practised/);run('mode="target";newSession()');assert.match(elements.app.innerHTML,/Knowledge check/);
assert(saved);console.log('Passed curriculum coverage, question validation, learning, guided flow, mock flow, progress and targeting',report);
