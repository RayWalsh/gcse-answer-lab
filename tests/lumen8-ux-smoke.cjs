'use strict';
// Synthetic DOM/history harness; not a physical browser or accessibility certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const preview=fs.readFileSync(path.join(__dirname,'../docs/lumen8-ux/index.html'),'utf8');
const production=fs.readFileSync(path.join(__dirname,'../docs/lumen8/index.html'),'utf8');
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const key='lumen8-business-ux-preview-v1', live='lumen8-business-v1';
function boot(store=new Map(),savedHistory=null,{html=preview,fail=false}={}){
 let elements=new Map(),clickFocus,scrollY=0,active=null,mainMarkup='',extraMarkup='',events={},docEvents={},stack=savedHistory?.stack||[],index=savedHistory?.index??-1;
 const clone=v=>JSON.parse(JSON.stringify(v));
 function element(id){if(!elements.has(id))elements.set(id,{id,style:{},hidden:false,focus(){active=this},getAttribute(a){return this.attrs?.[a]||null},setAttribute(a,v){(this.attrs||={})[a]=v},getClientRects(){return [1]},scrollIntoView(){scrollY=200},querySelector(){return null},classList:{toggle(){}},before(e){extraMarkup+=e.innerHTML},after(e){extraMarkup+=e.innerHTML},append(){},set innerHTML(v){this.markup=v;if(id==='main'){mainMarkup=v;extraMarkup='';for(const [k,e] of elements){if(!['main','mobile','side','toast','saveWarning','body'].includes(k))elements.delete(k)}}for(const m of v.matchAll(/id="([^"]+)"/g))element(m[1])},get innerHTML(){return this.markup||''}});return elements.get(id)}
 const get=id=>elements.get(id)||null;
 const mk=(attr,value)=>{const e=element(attr+':'+value);e.attrs={[attr]:value};return e};
 function matches(attr){return [...mainMarkup.matchAll(new RegExp(attr+'="([^"]+)"','g'))].map(m=>mk(attr,m[1]))}
 function query(selector){if(selector==='h1')return element('heading');if(selector==='.lessonhead')return mainMarkup.includes('lessonhead')?element('lessonHead'):null;if(selector==='.result')return mainMarkup.includes('class="card result')?element('resultCard'):null;if(selector==='.sectionhead')return element('sectionHead');if(selector.startsWith('[data-'))return element('choice');return null}
 const main=element('main');main.querySelector=query;main.querySelectorAll=s=>s==='section.card'&&mainMarkup.includes('<h2>Answer history</h2>')?[Object.assign(element('historyCard'),{querySelector:()=>({textContent:'Answer history'})})]:[];
 const hist={get state(){return stack[index]},pushState(s){stack=stack.slice(0,index+1);stack.push(clone(s));index++},replaceState(s){if(index===-1){stack.push(clone(s));index=0}else stack[index]=clone(s)},back(){if(index>0){index--;events.popstate({state:stack[index]})}},forward(){if(index<stack.length-1){index++;events.popstate({state:stack[index]})}},scrollRestoration:'auto'};
 const win={get scrollY(){return scrollY},scrollTo(x,y){scrollY=y},addEventListener(n,f){events[n]=f},visualViewport:null};
 const document={getElementById:get,querySelectorAll:s=>s==='[data-save-status]'?[]:s==='[data-check]'?[]:s.startsWith('[')?matches(s.slice(1,-1)):[],querySelector:query,createElement:()=>element('created'+elements.size),addEventListener(n,f){docEvents[n]=f},get activeElement(){return active},body:element('body')};
 ['side','mobile','toast','saveWarning'].forEach(element);
 const ctx=vm.createContext({console,document,window:win,history:hist,Blob,URL,localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(fail)throw Error('quota');store.set(k,v)}},setTimeout:()=>1,clearTimeout(){},queueMicrotask:f=>f(),confirm:()=>true,navigator:{}});
 scripts(html).forEach(s=>vm.runInContext(s,ctx));
 const run=s=>vm.runInContext(s,ctx);
 return {run,store,click:id=>{assert.equal(typeof get(id)?.onclick,'function',id+' exists and is wired');get(id).onclick()},input:(id,v)=>{get(id).value=v;get(id).oninput()},action:(a,v)=>{const e=matches(a).find(e=>e.attrs[a]===String(v));assert(e,a+' '+v+' is rendered');assert.equal(typeof e.onclick,'function');e.onclick()},snapshot:()=>JSON.parse(run('JSON.stringify(state)')),route:()=>clone(hist.state.route),markup:()=>mainMarkup+extraMarkup+([...(elements.get('uxHistory')?[elements.get('uxHistory')]:[])].map(e=>e.markup).join('')),nav:()=>element('mobile').innerHTML,hist,scroll:y=>{win.scrollTo(0,y);run('uxSnapshot()')},getScroll:()=>scrollY,historySnapshot:()=>({stack:clone(stack),index}),element:get};
}
const store=new Map([[live,'PRODUCTION-SENTINEL'],['lumen8-business-phase2-preview-v1','PHASE2-SENTINEL']]);
let t=boot(store);
assert.equal(t.run('KEY'),key);assert.equal(t.run('units.length'),22);assert.equal(t.run('questions.length'),128);
assert.deepEqual(scripts(preview).slice(0,2),scripts(production).slice(0,2));
assert.match(preview,/connect-src 'none'/);assert.equal((t.nav().match(/data-nav=/g)||[]).length,4);
assert.equal((t.markup().match(/data-unit=/g)||[]).length,11);
t.action('data-unit','t1');assert.equal(t.route().view,'lesson');assert.equal(t.route().tab,'path');assert.match(t.markup(),/Your answer goal/);
t.click('next');for(let j=0;j<3;j++){t.run('var a=P2_BY(state.draft.p2.plan[state.draft.p2.index]);state.draft.p2.records[a.id].selection=[...a.correct]');t.click('p2Check');t.click('p2Next')}
const qid=t.snapshot().draft.q;
t.input('answer','Synthetic first answer: technology can reduce waiting time.');t.click('submitAnswer');assert.match(t.markup(),/Examiner Coach/);
t.click('next');t.input('rewrite','Synthetic revision: reducing queues can encourage more purchases.');t.click('checkRevision');assert.match(t.markup(),/Model answer still hidden/);
t.run("state.draft.aiNotes.round1='Synthetic saved coaching note';save()");
const before=t.snapshot().draft;
t.click('uxBack');assert.match(t.markup(),/Earlier stage|earlier stage/);assert.deepEqual(t.snapshot().draft,before);
t.click('uxCurrent');t.click('revealModel');t.click('finish');assert.equal(t.route().view,'result');
const completed=t.snapshot(),history=completed.history[0];assert.equal(history.q,qid);assert.equal(completed.xp,45);
t.click('return');assert.equal(t.route().view,'path');
t.scroll(377);t.action('data-ux-topic',2);assert.equal(t.route().topic,2);assert.match(t.markup(),/1.2 Spotting a business opportunity/);
t.action('data-unit','t12');t.click('exit');assert.equal(t.route().topic,2);
t.action('data-ux-topic',1);assert.equal(t.getScroll(),377);
t.action('data-unit','t1');assert.equal(t.route().view,'review');assert.equal(t.route().q,qid);
assert.match(t.markup(),/Synthetic first answer: technology can reduce waiting time/);assert.match(t.markup(),/Synthetic revision: reducing queues/);assert.match(t.markup(),/Synthetic saved coaching note/);assert.match(t.markup(),/previously unlocked example/);
assert.equal(t.snapshot().xp,completed.xp);assert.deepEqual(t.snapshot().history,completed.history);
assert.match(t.nav(),/navbtn active" data-nav="path"/);
let route=t.historySnapshot();t=boot(store,route);assert.equal(t.route().q,qid);assert.equal(t.route().view,'review');assert.deepEqual(t.snapshot().history,completed.history);
t.hist.back();assert.equal(t.route().view,'path');t.hist.forward();assert.equal(t.route().view,'review');assert.equal(t.route().q,qid);
t.click('uxReplay');assert.equal(t.snapshot().draft.q,qid);t.click('exit');t.action('data-unit','t1');assert.equal(t.route().view,'attempts');assert.match(t.markup(),/Unfinished · Resume/);assert.match(t.markup(),/Completed · Review/);t.action('data-ux-attempt',0);assert.equal(t.route().view,'review');
t.run("go('lab');start(questions.find(q=>q.type==='outline'),'lab')");assert.equal(t.route().tab,'lab');t.click('exit');assert.equal(t.route().view,'lab');
t.run("go('practice');p2SelectTraining('chain')");assert.equal(t.route().view,'drill');assert.equal(t.route().tab,'practice');t.click('p2Back');assert.equal(t.route().view,'practice');
t.run("go('progress');resume("+JSON.stringify(qid+':path')+")");assert.equal(t.route().tab,'progress');t.click('exit');assert.equal(t.route().view,'progress');
assert.deepEqual(t.snapshot().history,completed.history);assert.equal(t.snapshot().xp,completed.xp);
assert.equal(store.get(live),'PRODUCTION-SENTINEL');assert.equal(store.get('lumen8-business-phase2-preview-v1'),'PHASE2-SENTINEL');
assert(!JSON.stringify(t.historySnapshot()).includes('Synthetic'));assert(!store.get(key+':navigation').includes('Synthetic'));
// Load a copy of actual Phase 2-format progress without modifying its bytes on initial render.
const copy=new Map([[key,JSON.stringify(completed)],[live,JSON.stringify(completed)]]),oldRaw=copy.get(key);const c=boot(copy);assert.equal(copy.get(key),oldRaw);assert.deepEqual(c.snapshot(),completed);
const corrupt=new Map([[key,'invalid json'],[live,'SAFE']]);const bad=boot(corrupt);bad.action('data-unit','t1');assert.equal(corrupt.get(key),'invalid json');assert.equal(corrupt.get(live),'SAFE');
console.log('PASS UX-1 synthetic: 4 nav destinations, topic switch, exact completed answer, revision/coaching/model review, no XP or history mutation, reload, Back/Forward, topic scroll restoration, earlier read-only stage, concurrent resume/review, four origin tabs, isolated key, corrupt protection and unchanged question/coach scripts.');
