// Prototype UI. All learning decisions come from the engine modules bundled above.
'use strict';
// Some viewers forbid storage altogether: keep the demo working in memory and say so.
let backing;try{backing=window.localStorage;backing.getItem(P4_KEY);}catch{const m=new Map();backing={getItem:k=>m.get(k)??null,setItem(k,v){m.set(k,v);throw Error('memory only');},removeItem:k=>m.delete(k)};}
const store=createStore(backing);
const examiner=createMockExaminer(SAMPLES);
const main=document.getElementById('main'),nav=document.querySelector('nav'),picker=document.getElementById('persona');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=Object.fromEntries(DATA.questions.map(q=>[q.id,q]));
const lumi='<div class="lumiwrap" aria-hidden="true"><div class="lumi"><span class="lumi-face"><i></i><i></i></span><span class="lumi-cheek"></span><span class="lumi-cheek right"></span><span class="lumi-foot"></span><span class="lumi-foot right"></span></div></div>';
const TABS=[['journey','⌂','Journey'],['lab','✎','Exam Lab'],['training','◎','Training'],['progress','▥','Progress']];
let state=store.load(),topic='1.1',feedback=null,draft={q:null,text:''},drillResult=null,saveFailed=false;
const today=DEMO_TODAY;
function persist(){saveFailed=!store.save(state);}
let seq=Date.now();
const nextId=()=>'live-'+(++seq);

function buildPersona(key){
 const rows=personas[key].rows;
 const records=rows.map(([qid,at,support,result,gap],i)=>{
  const q=Q[qid],need=REQUIRED[q.command];
  const criteria=result==='abstain'?null:Object.fromEntries(need.map(c=>[c,c===gap?(result==='miss'?'not_demonstrated':'partial'):'demonstrated']));
  return {id:`${key}-${i}`,at,source:'mock',profile:'mock-1',validated:false,questionId:qid,topic:q.topic,command:q.command,support,activity:'written',status:criteria?'assessed':'abstained',criteria};
 });
 const s={...emptyState(),records,persona:key};
 s.ledger=newMilestones(computeMastery(records),[]); // history is not re-celebrated
 return s;
}
const missions=()=>DATA.missions.map((m,i)=>({...m,done:state.persona&&state.persona!=='new'?i<{building:5,secure:14,wobbly:4}[state.persona]:false}));
const input=()=>({records:state.records,catalogue:{questions:DATA.questions,drills,missions:missions()},today,topic,unfinished:state.unfinished});

const href=i=>i.type==='drill'?'#drill/'+i.drillId:i.questionId?'#write/'+i.questionId:'#progress';
const destination={journey:'Journey',lab:'Exam Lab',training:'Training'};
const card=(i,n)=>`<a class="tile" style="text-decoration:none;color:inherit" href="${href(i)}">${n?`<span class="pill">Step ${n}</span> `:''}<span class="pill">${destination[i.destination]}</span><h3>${esc(i.title)}</h3>${i.questionId?`<small>${esc(Q[i.questionId].prompt)}</small>`:''}<p class="why">${esc(i.why)}</p></a>`;
const meter=(label,m)=>{const level=Math.max(0,STAGES.indexOf(m.stage));
 const note=m.refresh?'Worth a refresh':m.mixed?'Recent answers are mixed':'';
 return `<div><div class="row" style="justify-content:space-between"><strong>${esc(label)}</strong><span class="pill">${STAGE_LABEL[m.stage]}</span></div><div class="meter" role="img" aria-label="${esc(label)}: stage ${level} of 4, ${STAGE_LABEL[m.stage]}">${[1,2,3,4].map(n=>`<i class="${n<=level?'on':''}"></i>`).join('')}</div><small>${m.stage==='not_assessed'?'No assessed writing yet.':`Met on your own: ${m.independentSuccesses} · with help: ${m.assistedSuccesses}.`}${note?' '+note+'.':''}</small></div>`;};

const views={
 journey(){
  const s=buildSession(input());
  return `<section class="card hero"><div><h1>Today’s training</h1><p>${s.enoughEvidence?'Picked from what your answers have shown.':'I don’t know your writing yet, so let’s start small.'}</p></div>${lumi}</section>
  <section class="card" aria-labelledby="pick"><h2 id="pick">Picked for you</h2>${s.steps.map((x,i)=>card(x,i+1)).join('')||'<p>Nothing is due. Rest is fine; choose anything in Exam Lab if you like.</p>'}<small>Short on purpose. Stop whenever you like.</small></section>
  ${s.items.filter(i=>i.rule==='uncertain').map(i=>`<section class="card"><h3>${esc(i.title)}</h3><p>${esc(i.why)}</p></section>`).join('')}
  <section class="card" aria-labelledby="path"><h2 id="path">Course path</h2><small>Syllabus order. This is separate from what is picked for you.</small>
  <div class="seg" role="group" aria-label="Topic">${['1.1','1.2'].map(t=>`<button type="button" data-topic="${t}" aria-pressed="${t===topic}">Topic ${t}</button>`).join('')}</div>
  ${s.syllabus?`<p><strong>Next mission:</strong> ${esc(s.syllabus.title)}</p>`:'<p>All missions in this topic are done.</p>'}
  <ul>${missions().filter(m=>m.topic===topic).map(m=>`<li>${m.done?'✓':'○'} ${esc(m.title)}${m.done?' <small>completed</small>':''}</li>`).join('')}</ul></section>`;
 },
 lab(){
  const r=recommend(input()),met=new Set(state.records.map(x=>x.questionId)),picked=new Set(r.items.filter(i=>i.type==='challenge').map(i=>i.questionId));
  return `<h1>Exam Lab</h1><p>Unaided writing. No hints before you submit. A question only counts as independent the first time you meet it.</p>
  ${COMMANDS.map(c=>{const list=DATA.questions.filter(q=>q.command===c&&!met.has(q.id)).sort((a,b)=>picked.has(b.id)-picked.has(a.id)).slice(0,2);
  return `<section class="card"><h2 style="text-transform:capitalize">${c}</h2>${list.map(q=>`<a class="tile" style="text-decoration:none;color:inherit" href="#write/${q.id}">${picked.has(q.id)?'<span class="pill gold">Picked for you</span>':''}<h3>${esc(q.prompt)}</h3><small>Topic ${q.topic} · ${q.marks} marks · new to you</small></a>`).join('')||'<p>You have met every question here. New ones are needed before this can test you again.</p>'}</section>`;}).join('')}`;
 },
 write(id){
  const q=Q[id];if(!q)return views.lab();
  const met=state.records.some(x=>x.questionId===id);
  if(draft.q!==id)draft={q:id,text:state.unfinished?.questionId===id?state.unfinished.text:''};
  return `<h1>${esc(q.prompt)}</h1><p><span class="pill">${q.command} · ${q.marks} marks</span> <span class="pill">${feedback?.improving===id?'Improving with help':met?'Practice again':'Independent challenge'}</span></p>
  ${q.context?`<section class="card"><p>${esc(q.context)}</p></section>`:''}
  <section class="card"><label for="answer"><strong>Your answer</strong></label><textarea id="answer">${esc(draft.text)}</textarea>
  <small>Demo: play the student with a sample. The pretend examiner cannot read your own writing and will say so.</small>
  <div class="row">${SAMPLES.filter(s=>s.questionId===id).map((s,i)=>`<button type="button" class="btn alt" data-sample="${i}">Use ${esc(s.label)}</button>`).join('')}</div>
  <button type="button" class="btn wide" id="submit">Submit answer</button></section>`;
 },
 feedback(){
  if(!feedback)return views.lab();
  const {view,questionId,milestones,support}=feedback,q=Q[questionId];
  return `<section class="card ${view.kind==='sufficient'?'hero':''}"><div><h1>${esc(view.headline)}</h1>
  ${view.strengths.length?`<p>In this answer:</p><ul>${view.strengths.map(x=>`<li>${esc(x[0].toUpperCase()+x.slice(1))}</li>`).join('')}</ul>`:''}
  ${view.kind==='sufficient'?'<p>No rewrite needed. Move on when you like.</p>':''}
  ${view.kind==='uncertain'?'<p>This does not count for or against you. Show it to your teacher, or try another question.</p>':''}</div>${view.kind==='sufficient'?lumi:''}</section>
  ${view.next?`<section class="card"><h2>One thing to try (optional)</h2><p class="why">${esc(view.next)}</p><a class="btn alt" style="text-align:center;text-decoration:none" href="#write/${questionId}">Improve my answer</a></section>`:''}
  ${milestones.length?`<section class="card"><span class="pill gold">New</span><h2>Skill milestone</h2><ul>${milestones.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></section>`:''}
  <details class="card"><summary style="min-height:44px"><strong>See an example answer</strong></summary><p>${esc(q.model)}</p></details>
  <small>Practice estimate from a pretend examiner. ${support==='assisted'?'Counted as improved with help.':'Not an exam mark.'}</small>
  <a class="btn wide" style="text-align:center;text-decoration:none" href="#journey">Continue</a>`;
 },
 training(){
  const r=recommend(input()),top=r.items.find(i=>i.type==='drill');
  return `<h1>Training</h1><p>Short drills for one skill at a time. Drills are practice: skill stages only rise through written answers.</p>
  ${top?`<section class="card"><h2>Picked for you</h2>${card(top)}</section>`:'<section class="card"><p>No recurring weak spot in your recent answers. Pick any drill.</p></section>'}
  <section class="card">${drills.map(d=>`<a class="tile" style="text-decoration:none;color:inherit" href="#drill/${d.id}"><h3>${esc(d.title)}</h3><small>${SKILLS[d.skill].label}</small></a>`).join('')}</section>`;
 },
 drill(id){
  const d=drills.find(x=>x.id===id);if(!d)return views.training();
  const done=drillResult?.id===id?drillResult:null;
  return `<h1>${esc(d.title)}</h1><span class="pill">${SKILLS[d.skill].label}</span><section class="card"><p><strong>${esc(d.question)}</strong></p>
  ${d.options.map((o,i)=>`<button type="button" class="tile" data-option="${i}" ${done?'disabled':''} aria-pressed="${done?.pick===i}">${done&&i===d.correct?'✓ ':''}${esc(o)}</button>`).join('')}</section>
  ${done?`<section class="card"><h2>${done.pick===d.correct?'Yes, that’s it.':'Not quite, and that’s fine.'}</h2><p>${esc(d.why)}</p><a class="btn" style="text-align:center;text-decoration:none" href="#journey">Next step</a></section>`:''}`;
 },
 progress(){
  const m=computeMastery(state.records),written=m.records.filter(r=>r.activity==='written'),drilled=m.records.filter(r=>r.activity==='drill').length;
  const pairs=written.filter(r=>r.support==='assisted'&&r.status==='assessed').map(after=>{const before=written.find(b=>b.questionId===after.questionId&&b.id!==after.id&&b.status==='assessed'&&b.at<=after.at);if(!before)return null;
   const gained=Object.keys(after.criteria).filter(c=>after.criteria[c]==='demonstrated'&&before.criteria[c]!=='demonstrated');return gained.length?{q:Q[after.questionId],gained}:null;}).filter(Boolean);
  if(!written.length)return `<h1>Progress</h1><section class="card">${lumi}<h2>Nothing assessed yet</h2><p>Write one short answer and this page will start to show what you can do on your own.</p><a class="btn" style="text-align:center;text-decoration:none" href="#lab">Try one</a></section>`;
  return `<h1>Progress</h1>
  <section class="card"><h2>On your own</h2><p><strong>${m.transfer.successes} of ${m.transfer.attempts}</strong> new questions answered fully without help.</p>${m.abstained?`<small>${m.abstained} answer(s) could not be assessed and are not counted.</small>`:''}</section>
  <section class="card"><h2>Command words</h2>${COMMANDS.map(c=>meter(c[0].toUpperCase()+c.slice(1),m.command[c])).join('')}</section>
  <section class="card"><h2>Exam skills</h2>${Object.entries(SKILLS).map(([k,s])=>meter(s.label,m.skill[k])).join('')}</section>
  <section class="card"><h2>Before and after</h2>${pairs.map(p=>`<p><strong>${esc(p.q.prompt)}</strong><br>After help you also showed: ${esc(p.gained.map(c=>({accuracy:'accurate knowledge',point:'a clear point',context:'use of the case',reason:'linked reasoning',development:'development',depth:'depth',judgement:'a supported decision',tradeoff:'evaluation'})[c]).join(', '))}.</p>`).join('')||'<p>No improved answers to compare yet.</p>'}</section>
  <section class="card"><h2>Effort</h2><p>${written.length} written answers · ${drilled} drills.</p><small>Effort builds skill, but only assessed writing moves the stages. XP is never a mark.</small></section>
  <small>Stages are a practice estimate from a pretend examiner, not exam marks.</small>`;
 }
};
function milestoneText(key){const [group,name,stage]=key.split(':');return `${group==='skill'?SKILLS[name].label:name[0].toUpperCase()+name.slice(1)}: ${STAGE_LABEL[stage]}`;}
function submit(id){
 const text=draft.text.trim(),q=Q[id];
 if(!text){announce('Write something first.');document.getElementById('answer').focus();return;}
 const support=feedback?.improving===id||state.records.some(r=>r.questionId===id)?'assisted':'independent';
 const result=examiner.assess({questionId:id,answer:text});
 const record=toEvidence(examiner,result,{id:nextId(),at:today,questionId:id,topic:q.topic,command:q.command,support});
 state.records=[...state.records,record];
 const fresh=newMilestones(computeMastery(state.records),state.ledger);
 state.ledger=[...state.ledger,...fresh];state.unfinished=null;persist();
 feedback={view:presentFeedback(record),questionId:id,support,milestones:fresh.map(milestoneText)};
 draft={q:null,text:''};location.hash='#feedback';
}
function announce(t){document.getElementById('live').textContent=t;}
function render(focus=true){
 const [name,id]=(location.hash.slice(1)||'journey').split('/'),view=views[name]?name:'journey';
 // Arriving at a question from its own feedback means "improve with help".
 if(view==='write'&&feedback?.questionId===id)feedback.improving=id;
 else if(view!=='feedback'&&view!=='write'&&feedback)feedback.improving=null;
 if(view!=='drill')drillResult=null;
 main.innerHTML=(saveFailed?'<p role="alert"><strong>Not saved on this device.</strong> Your work stays here until you close the page.</p>':'')+views[view](id);
 main.className='enter';
 const tab={write:'lab',feedback:'lab',drill:'training'}[view]||view;
 nav.innerHTML=TABS.map(([k,i,l])=>`<a href="#${k}" ${k===tab?'aria-current="page"':''}><span aria-hidden="true">${i}</span>${l}</a>`).join('');
 if(focus){window.scrollTo(0,0);main.focus({preventScroll:true});}
}
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const [view,id]=location.hash.slice(1).split('/');
 if(b.dataset.topic){topic=b.dataset.topic;render(false);main.querySelector(`[data-topic="${topic}"]`).focus();}
 else if(b.dataset.sample){const s=SAMPLES.filter(x=>x.questionId===id)[+b.dataset.sample];draft={q:id,text:s.answer};document.getElementById('answer').value=s.answer;announce('Sample answer filled in.');}
 else if(b.id==='submit')submit(id);
 else if(b.dataset.option&&view==='drill'){
  const d=drills.find(x=>x.id===id);drillResult={id,pick:+b.dataset.option};
  state.records=[...state.records,{id:nextId(),at:today,source:'drill',profile:'mock-1',validated:false,questionId:id,topic,command:null,skill:d.skill,support:'guided',activity:'drill',status:'assessed',criteria:null}];
  persist();render(false);announce(d.correct===drillResult.pick?'Correct. '+d.why:'Not quite. '+d.why);
 }
});
main.addEventListener('input',e=>{
 if(e.target.id!=='answer')return;
 draft.text=e.target.value;
 state.unfinished=draft.text.trim()?{questionId:draft.q,text:draft.text}:null;persist();
});
picker.innerHTML=Object.entries(personas).map(([k,p])=>`<option value="${k}">${esc(p.label)}</option>`).join('');
if(!state.persona){state=buildPersona('building');persist();}
picker.value=state.persona;
function load(key){state=buildPersona(key);feedback=null;draft={q:null,text:''};persist();picker.value=key;if(location.hash==='#journey')render();else location.hash='#journey';}
picker.addEventListener('change',()=>load(picker.value));
document.getElementById('reset').addEventListener('click',()=>{store.clear();load(picker.value);announce('Demo reset.');});
window.addEventListener('hashchange',()=>render());
render(false);
