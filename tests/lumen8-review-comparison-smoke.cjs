'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../docs/lumen8-review-comparison/index.html'),'utf8');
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

const preview='lumen8-business-review-comparison-preview-v1';
const store=new Map([[live,'production untouched'],['lumen8-business-phase2-preview-v1','previous preview untouched']]);
const t=boot(store);
assert.equal(t.run('KEY'),preview);
assert.equal(t.run('questions.length'),128);
assert.equal(t.run('units.length'),22);
assert.equal(t.run('nav.length'),4);
for(const type of ['outline','explain','analyse','justify']){
  t.run('start(questions.find(q=>q.type==='+JSON.stringify(type)+'),"independent")');
  t.input('answer','Synthetic practice response, written without any mandatory cue words.');assert(!t.markup().includes(t.run('esc(byQ(state.draft.q).model)')));
  t.click('submitAnswer');
  assert.match(t.markup(),/cannot reliably assess/);
  assert.match(t.markup(),/Keep my answer/);
  assert.doesNotMatch(t.markup(),/YOUR NEXT SKILL|Let’s find your next mark|Improve my answer/);
  assert(t.markup().includes(t.run('esc(byQ(state.draft.q).model)')));assert.match(t.markup(),/Optional self-review/);assert.equal((t.markup().match(/What did you demonstrate\?/g)||[]).length,1);
  t.click('keepAnswer');
  assert.match(t.markup(),/complete!/i);
  const h=t.snapshot().history.at(-1);
  assert.equal(h.answer,h.rewrite);assert.equal(h.improved,false);assert.equal(h.coachFocus,'self-review');
  assert.match(t.markup(),/Not recorded/);
}
const q=t.run('questions.find(q=>q.type==="outline").id');
t.run('start(byQ('+JSON.stringify(q)+'),"independent")');
t.input('answer','Synthetic response with an initial idea.');
t.click('submitAnswer');
const parked=t.snapshot().draft;
const reloaded=boot(store);assert.deepEqual(reloaded.snapshot().draft,parked);
reloaded.run('go("lesson")');reloaded.click('next');
reloaded.input('rewrite','A synthetic revised answer with a new idea.');
reloaded.click('checkRevision');assert.match(reloaded.markup(),/One possible developed answer/);
reloaded.click('finish');
assert.equal(reloaded.snapshot().history.at(-1).rewrite,'A synthetic revised answer with a new idea.');
assert.equal(reloaded.snapshot().history.at(-1).xp,0,'no replay XP');
assert.equal(store.get(live),'production untouched');
assert.equal(store.get('lumen8-business-phase2-preview-v1'),'previous preview untouched');
assert.match(html,/connect-src 'none'/);
const packet=t.run('examinerPacket(byQ('+JSON.stringify(q)+'),"Synthetic answer")');
assert.match(packet,/linked development and application/);assert.match(packet,/If sufficient, congratulate the learner and say no rewrite is needed/);
console.log('PASS review restraint: all four written command words, optional revision/model, persistence, storage isolation and AI handoff contract');

// Renderer contract only: mock outcomes are never used to assess actual learner answers.
assert.match(t.run("reviewOutcomeMarkup({status:'sufficient',feedback:'A linked consequence.'})"),/Great answer![\s\S]*No rewrite needed/);
assert.match(t.run("reviewOutcomeMarkup({status:'near',feedback:'One missing link.'})"),/Nearly there/);
assert.match(t.run("reviewOutcomeMarkup({status:'development'})"),/build on your answer/);
assert.match(t.run("reviewOutcomeMarkup()"),/cannot reliably assess/);
assert.doesNotMatch(t.run("reviewOutcomeMarkup({status:'unknown',feedback:'Unverified claim'})"),/Unverified claim|Great answer!/);
