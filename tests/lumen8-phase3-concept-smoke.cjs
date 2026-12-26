const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const path=require('path');
const root=path.join(__dirname,'..');
const page=fs.readFileSync(path.join(root,'docs/lumen8-phase3-concept/index.html'),'utf8');
const script=page.match(/<script>([\s\S]*?)<\/script>/)[1];
let store=new Map([['lumen8-business-v1','production'],['lumen8-business-phase2-preview-v1','phase2']]);
function boot(){
 const els=new Map(), get=id=>els.get(id)||null;
 const document={getElementById:get,querySelectorAll:()=>[]};
 function el(id){return {id,value:'',focus(){},set innerHTML(html){this.html=html;if(id==='main'){for(const k of [...els.keys()])if(k!=='main')els.delete(k);for(const m of html.matchAll(/id="([^"]+)"/g))els.set(m[1],el(m[1]));const t=html.match(/<textarea id="answer"[^>]*>([\s\S]*?)<\/textarea>/);if(t)els.get('answer').value=t[1]}},get innerHTML(){return this.html}}}
 els.set('main',el('main'));
 const ctx=vm.createContext({document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},confirm:()=>true,alert:()=>{}});
 vm.runInContext(script,ctx);
 return {ctx,get,run:s=>vm.runInContext(s,ctx),html:()=>get('main').innerHTML};
}
let x=boot();assert(!x.html().includes('One possible answer'));assert(!x.get('reveal'));
for(let i=0;i<4;i++){
 x.run('select('+i+')');
 x.get('answer').value=x.run('q().samples[0].a');x.get('submit').onclick();
 assert(x.html().includes('YOUR NEXT STEP'));assert(!x.get('reveal'));
 x.get('hint').onclick();x.get('hint').onclick();assert(x.html().includes('Hint 2'));
 x.get('revise').onclick();x.get('answer').value=x.run('q().samples[2].a');x.get('submit').onclick();
 assert(x.html().includes('FIRST ANSWER'));assert(x.html().includes('Illustrated'));assert(x.get('reveal'));
 assert(!x.html().includes('One possible answer'));
 x.get('reveal').onclick();assert(x.html().includes('One possible answer'));x=boot();assert(x.html().includes('One possible answer'));
 x.get('reset').onclick();
}
x.get('answer').value='A genuinely unfamiliar free text answer';x.get('submit').onclick();assert(x.html().includes('cannot assess unfamiliar answers semantically'));assert(!x.get('reveal'));
assert.equal(store.get('lumen8-business-v1'),'production');assert.equal(store.get('lumen8-business-phase2-preview-v1'),'phase2');
console.log('Concept: 4 synthetic sample routes, hints, revision, model gate, reload, unknown-answer fallback, storage isolation passed');
const old=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'src/lumen8/data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'src/lumen8/coach.js'),'utf8'),old);
console.log('bank',vm.runInContext('JSON.stringify({units:units.length,questions:questions.length,types:questions.reduce((a,q)=>(a[q.type]=(a[q.type]||0)+1,a),{})})',old));
const result=vm.runInContext('coachReview(questions.find(q=>q.id==="ex1"),"Technology creates opportunities because it is good for business. Therefore sales and profits increase.")',old);
console.log('Existing weak answer flagged present:',result.criteria.filter(c=>c.present).map(c=>c.name).join(', '));
