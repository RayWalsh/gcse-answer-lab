'use strict';
// Synthetic DOM/history harness; not a physical browser or accessibility certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const approved=fs.readFileSync(path.join(__dirname,'../docs/lumen8-ux4/index.html'),'utf8');
const preview=fs.readFileSync(path.join(__dirname,'../docs/lumen8/index.html'),'utf8');
const production=fs.readFileSync(path.join(__dirname,'../docs/lumen8/index.html'),'utf8');
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const key='lumen8-business-v1', live=key;
function boot(store=new Map(),savedHistory=null,{html=preview,fail=false,reduced=false,animationUnsupported=false}={}){
 let elements=new Map(),clickFocus,scrollY=0,active=null,mainMarkup='',extraMarkup='',events={},docEvents={},stack=savedHistory?.stack||[],index=savedHistory?.index??-1;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const animations=[],preference={matches:reduced,addEventListener(n,f){this.change=f}};
 function animate(id,frames,options){if(animationUnsupported)throw Error('unsupported');const a={id,frames:clone(frames),options:clone(options),cancelled:false,cancel(){this.cancelled=true;this.oncancel?.()}};animations.push(a);return a}
 
 function element(id){if(!elements.has(id))elements.set(id,{id,style:{},hidden:false,animate(frames,options){return animate(id,frames,options)},focus(){active=this},getAttribute(a){return this.attrs?.[a]||null},setAttribute(a,v){(this.attrs||={})[a]=v},getClientRects(){return [1]},scrollIntoView(){scrollY=200},querySelector(){return null},closest(){return null},children:[],matches(){return false},classList:{toggle(){},add(){}},prepend(e){extraMarkup+=e.innerHTML},before(e){extraMarkup+=e.innerHTML},after(e){extraMarkup+=e.innerHTML},append(...nodes){for(const node of nodes)if(node?.id)elements.set(node.id,node)},set innerHTML(v){this.markup=v;if(id==='main'){mainMarkup=v;extraMarkup='';for(const [k,e] of elements){if(!['main','mobile','side','toast','saveWarning','body'].includes(k))elements.delete(k)}}for(const m of v.matchAll(/id="([^"]+)"/g))element(m[1])},get innerHTML(){return this.markup||''}});return elements.get(id)}
 const get=id=>elements.get(id)||null;
 const mk=(attr,value)=>{const e=element(attr+':'+value);e.attrs={[attr]:value};return e};
 function matches(attr){return [...(mainMarkup+extraMarkup).matchAll(new RegExp(attr+'="([^"]+)"','g'))].map(m=>mk(attr,m[1]))}
 function query(selector){if(selector==='.hero')return mainMarkup.includes('class="hero"')?element('hero'):null;if(selector==='.lessoncard,.result')return mainMarkup.includes('lessoncard')?element('lessonCard'):mainMarkup.includes('class="card result')?element('resultCard'):null;if(selector==='.result .lumi'||selector==='.result > .metric'||selector==='.result > .metric .ux3-icon')return mainMarkup.includes('class="card result')?element(selector):null;if(selector==='.feedback:not(.warn)')return mainMarkup.includes('class="feedback "')?element('feedback'):null;if(selector==='h1')return element('heading');if(selector==='.lessonwrap')return mainMarkup.includes('lessonwrap')?Object.assign(element('lessonWrap'),{querySelector:query}):null;if(selector==='label[for="rewrite"]')return mainMarkup.includes('id="rewrite"')?element('rewriteLabel'):null;if(selector==='.p2-path-card')return mainMarkup.includes('p2-path-card')?element('p2PathCard'):null;if(selector==='.lessonhead')return mainMarkup.includes('lessonhead')?element('lessonHead'):null;if(selector==='.result')return mainMarkup.includes('class="card result')?element('resultCard'):null;if(selector==='.sectionhead')return element('sectionHead');if(selector.startsWith('[data-'))return element('choice');return null}
 const main=element('main');main.querySelector=query;main.querySelectorAll=s=>s==='section.card'&&mainMarkup.includes('<h2>Answer history</h2>')?[Object.assign(element('historyCard'),{querySelector:()=>({textContent:'Answer history'})})]:[];
 const hist={get state(){return stack[index]},pushState(s){stack=stack.slice(0,index+1);stack.push(clone(s));index++},replaceState(s){if(index===-1){stack.push(clone(s));index=0}else stack[index]=clone(s)},back(){if(index>0){index--;events.popstate({state:stack[index]})}},forward(){if(index<stack.length-1){index++;events.popstate({state:stack[index]})}},scrollRestoration:'auto'};
 const win={get scrollY(){return scrollY},scrollTo(x,y){scrollY=y},addEventListener(n,f){events[n]=f},visualViewport:null,matchMedia:()=>preference};
 const document={getElementById:get,querySelectorAll:s=>s==='[data-save-status]'?[]:s==='[data-check]'?[]:s.startsWith('[')?matches(s.slice(1,-1)):[],querySelector:query,createElement:()=>{const original='created'+elements.size,e=element(original);let id=original;Object.defineProperty(e,'id',{configurable:true,get:()=>id,set:value=>{id=value;elements.set(value,e)}});return e},addEventListener(n,f){docEvents[n]=f},get activeElement(){return active},body:element('body')};
 ['side','mobile','toast','saveWarning'].forEach(element);
 const ctx=vm.createContext({console,document,window:win,history:hist,Blob,URL,localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(fail)throw Error('quota');store.set(k,v)}},setTimeout:()=>1,clearTimeout(){},queueMicrotask:f=>f(),confirm:()=>true,navigator:{}});
 scripts(html).forEach(s=>vm.runInContext(s,ctx));
 const run=s=>vm.runInContext(s,ctx);
 return {run,store,animations,reduce:()=>{preference.matches=true;preference.change?.()},click:id=>{assert.equal(typeof get(id)?.onclick,'function',id+' exists and is wired');get(id).onclick()},input:(id,v)=>{get(id).value=v;get(id).oninput()},action:(a,v)=>{const e=matches(a).find(e=>e.attrs[a]===String(v));assert(e,a+' '+v+' is rendered');assert.equal(typeof e.onclick,'function');e.onclick()},snapshot:()=>JSON.parse(run('JSON.stringify(state)')),route:()=>clone(hist.state.route),markup:()=>mainMarkup+extraMarkup+([...(elements.get('uxHistory')?[elements.get('uxHistory')]:[])].map(e=>e.markup).join('')),nav:()=>element('mobile').innerHTML,hist,scroll:y=>{win.scrollTo(0,y);run('uxSnapshot()')},getScroll:()=>scrollY,historySnapshot:()=>({stack:clone(stack),index}),element:get};
}
const oldKey='lumen8-business-ux-preview-v1',p2Key='lumen8-business-phase2-preview-v1';
const ux2Key='lumen8-business-ux2-preview-v1';
const ux3Key='lumen8-business-ux3-preview-v1';
const originalKeys=['lumen8-business-ux4-preview-v1','lumen8-business-ux31-preview-v1',oldKey,ux2Key,ux3Key,p2Key,'lumen8-business-phase1-preview-v1','lumen8-v2-visual-demo-1'];
const sentinelKeys=originalKeys.flatMap(k=>[k,k+':navigation']);
const store=new Map(sentinelKeys.map(k=>[k,'SENTINEL:'+k]));let t=boot(store);
const stage=()=>JSON.parse(t.run('JSON.stringify(ux2StageState(state.draft,uxRoute.mark).map(s=>[s.id,s.status]))'));
const draft=()=>t.snapshot().draft;
assert.equal(t.run('KEY'),key);assert.match(preview,/connect-src 'none'/);assert.deepEqual(scripts(preview).slice(0,2),scripts(approved).slice(0,2));
assert.equal(t.run('questions.length'),128);assert.equal(t.run('units.length'),22);assert.equal((t.nav().match(/data-nav=/g)||[]).length,4);
assert.equal(t.animations.length,0);assert.equal((t.nav().match(/<svg/g)||[]).length,4);
t.click('continue');assert.equal(t.animations.at(-1).options.duration,320);assert.deepEqual(stage(),[['learn','current'],['practise','locked'],['write','locked'],['improve','locked'],['reflect','locked']]);
assert.match(t.markup(),/Learning stages/);assert.match(t.markup(),/Stage 1 of 5/);
const opening=draft();t.run("ux2StageOpen('reflect');ux2StageOpen('write')");assert.deepEqual(draft(),opening);assert.equal(t.route().mark.step,0);
const firstAnimation=t.animations.at(-1);t.click('next');assert(firstAnimation.cancelled);assert.match(t.markup(),/Drill 1 of 3/);for(let j=0;j<3;j++){t.run('var a=P2_BY(state.draft.p2.plan[state.draft.p2.index]);state.draft.p2.records[a.id].selection=[...a.correct]');t.click('p2Check');t.click('p2Next')}
assert.equal(t.route().mark.step,2);assert.match(t.markup(),/Stage 3 of 5/);
const animationsBeforeTyping=t.animations.length;t.input('answer','Synthetic technology answer here.');assert.equal(t.animations.length,animationsBeforeTyping);const before=draft();const xp=t.snapshot().xp;
t.action('data-ux2-stage','learn');assert.match(t.animations.at(-1).frames[0].transform,/-12px/);assert.equal(t.route().mark.step,0);assert.match(t.markup(),/read.only/i);assert.deepEqual(draft(),before);
assert.equal(t.snapshot().xp,xp);t.action('data-ux2-stage','write');assert.equal(t.route().mark.step,2);assert.deepEqual(draft(),before);
assert.match(t.markup(),/Synthetic technology answer here/);t.click('submitAnswer');assert.equal(t.route().mark.step,3);assert.match(t.markup(),/Read your coaching feedback/);assert.equal(t.run("ux2StageTarget(state.draft,'reflect')"),null);
t.click('next');assert.equal(t.route().mark.step,4);assert.match(t.markup(),/See your previous answer/);assert.match(t.markup(),/Synthetic technology answer here/);
t.input('rewrite','Synthetic revised technology answer.');t.click('checkRevision');assert.equal(t.route().mark.step,5);assert.match(t.markup(),/Model answer still hidden/);
const revising=draft();t.action('data-ux2-stage','write');assert.deepEqual(draft(),revising);
assert(!t.markup().includes(t.run('esc(byQ(state.draft.q).model)')));
t.action('data-ux2-stage','reflect');assert.equal(t.route().mark.step,5);assert.match(t.markup(),/Model answer still hidden/);
t.click('revealModel');t.click('finish');assert.equal(t.route().view,'result');
const done=t.snapshot();assert.equal(t.animations.filter(a=>a.options.duration===650).length,2);
const celebrations=t.animations.filter(a=>a.options.duration===650);assert(celebrations.every(a=>a.options.easing==='linear'));assert(celebrations.every(a=>a.frames[0].easing&&a.frames.at(-1).offset===1));assert.equal(done.history.length,1);assert.equal(done.xp,45);
t.click('uxReviewResult');assert.equal(t.route().view,'review');assert.match(t.markup(),/Synthetic technology answer here/);assert.deepEqual(t.snapshot(),done);t.click('uxBack');assert.equal(t.route().view,'result');assert.deepEqual(t.snapshot(),done);assert.equal(t.animations.filter(a=>a.options.duration===650).length,2);assert(celebrations.every(a=>a.cancelled));
t.click('ux2FinishToday');assert.equal(t.route().view,'path');assert.deepEqual(t.snapshot(),done);
t.action('data-unit','t1');assert.equal(t.route().view,'review');assert.match(t.markup(),/Synthetic technology answer here/);assert.match(t.markup(),/Synthetic revised technology answer/);
t.click('uxExit');t.action('data-ux-topic',2);t.run("go('lab')");t.click('independent');assert.equal(t.route().tab,'lab');assert.equal(draft().mode,'independent');assert.equal(draft().ux2Origin,'lab');assert.equal(t.run('uxUnit(byQ(state.draft.q)).module'),2);
assert.deepEqual(stage(),[['write','current'],['improve','locked'],['reflect','locked']]);assert.match(t.markup(),/Stage 1 of 3/);assert.equal(t.run("ux2StageTarget(state.draft,'learn')"),null);assert(!t.markup().includes('Your answer goal'));
const labKey=t.run('draftKey(state.draft)');t.input('answer','Synthetic lab draft.');t.click('ux2Exit');assert.equal(t.route().view,'lab');
t.run("go('practice')");assert.equal(t.run("ux2Pending('practice')"),undefined);assert(!t.markup().includes('data-resume="'+labKey+'"'));t.click('p2Fresh');assert.equal(draft().ux2Origin,'practice');assert.notEqual(t.run('draftKey(state.draft)'),labKey);
let trainingKey=t.run('draftKey(state.draft)');t.input('answer','Synthetic training draft.');t.click('ux2Exit');assert.equal(t.route().view,'practice');t.run("go('lab')");assert(!t.markup().includes('data-resume="'+trainingKey+'"'));t.click('independent');assert.equal(t.run('draftKey(state.draft)'),labKey);assert.equal(draft().answer,'Synthetic lab draft.');t.click('ux2Exit');t.run("go('practice')");t.click('p2Fresh');assert.equal(t.run('draftKey(state.draft)'),trainingKey);assert.equal(draft().answer,'Synthetic training draft.');t.click('ux2Exit');
// Exhaust a topic synthetically; no new question or XP on showing/declining cross-topic choice.
const c=boot(new Map());c.run("state.p2.seen=questions.filter(q=>q.type!=='mc'&&uxUnit(q).module===1).map(q=>q.id);save();go('lab')");const beforeTransfer=c.snapshot();c.click('independent');assert.equal(c.route().view,'transfer');assert.match(c.markup(),/Try a different topic/);assert.deepEqual(c.snapshot(),beforeTransfer);c.click('ux2TransferStay');assert.equal(c.route().view,'lab');assert.deepEqual(c.snapshot(),beforeTransfer);c.click('independent');c.click('ux2TransferAccept');assert.equal(c.route().view,'lesson');assert.equal(c.run('uxUnit(byQ(state.draft.q)).module'),2);assert.equal(c.snapshot().draft.ux2Origin,'lab');
const resumed=boot(c.store,c.historySnapshot());assert.equal(resumed.route().view,'lesson');assert.deepEqual(resumed.snapshot(),c.snapshot());
// Guided hero does not hijack the Journey when a parallel independent draft shares its mission.
const h=boot();h.run("go('lab');start(questions.find(q=>q.topic==='t1'&&q.type==='explain'),'independent');go('path')");const independent=h.snapshot().draft;assert.equal(independent.ux2Origin,'lab');h.click('continue');assert.equal(h.snapshot().draft.mode,'path');assert.deepEqual(h.snapshot().drafts[independent.q+':independent'],independent);
for(const k of sentinelKeys)assert.equal(store.get(k),'SENTINEL:'+k);assert(!JSON.stringify(t.historySnapshot()).includes('Synthetic lab draft'));

// Reduced motion and missing browser animation API do not change state, routes, or save semantics.
for(const options of [{reduced:true},{animationUnsupported:true}]){
 const x=boot(new Map(),null,options);x.click('continue');x.click('next');
 assert.equal(x.route().mark.step,1);assert.equal(x.animations.length,0);
 assert.equal(x.run('storageOK'),true);
}
// Mid-flight preference change cancels running animations immediately; next action still happens.
const reducedNow=boot();reducedNow.click('continue');const pending=reducedNow.animations.at(-1);reducedNow.reduce();assert(pending.cancelled);reducedNow.click('next');assert.equal(reducedNow.route().mark.step,1);assert.equal(reducedNow.animations.length,1);
const fallback=boot(new Map(),null,{fail:true});fallback.click('continue');assert.equal(fallback.run('storageOK'),false);assert.match(fallback.element('saveWarning').textContent,/could not be saved/);
assert.equal(fallback.route().view,'lesson');
// Actual meter values and direction are used without delaying navigation or changing ARIA/state.
const m=boot();m.run("ux3Progress(null,{route:{view:'path',topic:1,epoch:0},meters:[{value:0}]});ux3Progress(null,{route:{view:'path',topic:1,epoch:0},meters:[{value:50,bar:document.getElementById('main')}]})");
assert.equal(m.animations.at(-1).options.duration,500);assert.equal(m.animations.at(-1).frames[0].transform,'scaleX(0)');
const n=m.animations.length;m.run("ux3Progress(null,{route:{view:'path',topic:1,epoch:0},meters:[{value:50,bar:document.getElementById('main')}]})");assert.equal(m.animations.length,n);
m.run("ux3Reveal(document.getElementById('main'),'sheet')");assert.equal(m.animations.at(-1).options.duration,350);assert.equal(m.animations.at(-1).frames[0].transformOrigin,'top left');
assert.match(preview,/prefers-reduced-motion:reduce/);
const durations=JSON.parse(m.run('JSON.stringify(UX3_DURATION)'));assert.deepEqual(durations,{press:100,select:130,nav:220,step:320,reveal:280,sheet:350,progress:500,celebration:650});
const easing=JSON.parse(m.run('JSON.stringify(UX3_EASE)'));assert.equal(easing.step,'cubic-bezier(.25,.35,.35,1)');assert.equal(easing.progress,'cubic-bezier(.35,0,.25,1)');
assert.equal(animationsBeforeTyping>0,true);
const z=boot();z.action('data-ux-topic',2);assert.equal(z.route().topic,2);assert.equal(z.animations.at(-1).options.duration,220);assert.equal(z.animations.at(-1).options.easing,easing.nav);
z.hist.back();assert.equal(z.route().topic,1);assert.equal(z.animations.at(-1).frames[0].transform,'translateX(-8px)');z.run("ux3Reveal(document.getElementById('main'))");assert.equal(z.animations.at(-1).options.duration,280);assert.equal(z.animations.at(-1).options.easing,easing.reveal);
const base=fs.readFileSync(path.join(__dirname,'../docs/lumen8-ux3/index.html'));
const baseHash=require('node:crypto').createHash('sha1').update('blob '+base.length+'\0').update(base).digest('hex');assert.equal(baseHash,'7788a94926c847b656671dae2a7669f602f19539');for(const [token,duration] of Object.entries(durations))assert(preview.includes('--ux3-'+token+':'+duration+'ms'));
assert.match(preview,/On-device technique checks · not an official mark/);
assert(!preview.includes('UX-4 release candidate · separate test progress'));assert(!preview.includes('UX4_SAMPLE'));assert(!preview.includes('ux4Sample'));assert(!preview.includes('UX-3 motion & polish preview · separate test progress'));
console.log('PASS UX-4 exact production flow: revised token timings and eased segments, preserved UX-3 baseline, all earlier key and preference sentinels, UX-2 workflow regression, four icons/tabs, synchronous forward/back motion, cancellation on rerender/preference change, no typing animation, one-shot actual result reward, real value progress, origin reveal, reduced motion and missing API fallback, storage failure and isolation, unchanged learning content.');
