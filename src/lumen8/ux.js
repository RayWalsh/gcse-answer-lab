// UX-1 additive route and review layer, based on released Phase 2.
// Never store answer content in navigation state. Existing question, coaching, reward and backup logic remains authoritative.
const UX_PREF=KEY+':navigation';
const UX_TABS=nav.map(n=>n[0]), UX_MODULES=[...new Set(units.map(u=>u.module))];
const uxMode=m=>({path:'Journey',lab:'Exam Lab',practice:'Training',progress:'Progress',independent:'Independent'}[m]||'Practice');
const uxTopic=u=>'1.'+u.module+' '+group(u.module);
const uxUnit=q=>byU(q.topic);
const uxQuestion=q=>esc(types[q.type].title)+' · '+q.marks+' marks';
const uxHistory=u=>state.history.map((h,i)=>({h,i})).filter(({h})=>byQ(h.q)?.topic===u.id).reverse();
const uxDrafts=u=>allDrafts().filter(d=>byQ(d.q)?.topic===u.id);
const uxDraft=k=>allDrafts().find(d=>draftKey(d)===k);
let uxPrefs={topic:1,scroll:{},epoch:0}, uxRoute=null, uxRendering=false, uxScrollTimer, uxClickFocus=null;
let uxFilters={topic:'all',type:'all',status:'all',question:''};
function uxReadPref(){try{const p=JSON.parse(localStorage.getItem(UX_PREF)||'null');if(p&&UX_MODULES.includes(p.topic)){uxPrefs.topic=p.topic;uxPrefs.epoch=Number.isSafeInteger(p.epoch)&&p.epoch>=0?p.epoch:0;for(const n of UX_MODULES){const y=p.scroll?.[n];if(Number.isFinite(y)&&y>=0)uxPrefs.scroll[n]=y}}}catch{}}
function uxWritePref(){try{localStorage.setItem(UX_PREF,JSON.stringify(uxPrefs))}catch{}}
function uxHome(tab=uxRoute?.tab||'path',topic=uxPrefs.topic){return {tab,view:tab,topic,epoch:uxPrefs.epoch,scroll:tab==='path'?(uxPrefs.scroll[topic]||0):0}}
function uxOrigin(){return UX_TABS.includes(uxRoute?.view)?{...uxRoute,origin:undefined}:uxRoute?.origin||uxHome()}
function uxMark(d){return d?{step:d.step,drill:d.p2?.index||0,rounds:d.rounds?.length||0,model:!!d.modelRevealed}:null}
function uxSameMark(a,b){return !!a&&!!b&&a.step===b.step&&a.drill===b.drill&&a.rounds===b.rounds&&a.model===b.model}
const uxFocusAttrs=['data-unit','data-ux-topic','data-ux-attempt','data-resume','data-type','data-p2-skill','data-retry','data-nav','data-ux-question'];
function uxFocusKey(e){if(!e)return null;for(const a of uxFocusAttrs){const v=e.getAttribute?.(a);if(v)return {a,v}}if(e.id&&/^[\w-]+$/.test(e.id)&&!['answer','rewrite','aiFeedback','aiPacket'].includes(e.id))return {id:e.id};return null}
function uxFocusTarget(f){if(!f)return null;if(f.id)return $(f.id);if(!uxFocusAttrs.includes(f.a))return null;return [...document.querySelectorAll('['+f.a+']')].find(e=>e.getAttribute(f.a)===f.v&&e.getClientRects().length)}
function uxSnapshot(){if(!uxRoute||uxRendering)return;uxRoute.scroll=Math.max(0,window.scrollY||0);uxRoute.focus=uxClickFocus||uxFocusKey(document.activeElement)||uxRoute.focus;if(uxRoute.view==='path'){uxPrefs.scroll[uxRoute.topic]=uxRoute.scroll;uxWritePref()}try{history.replaceState({lumen8ux:1,route:uxRoute},'')}catch{}}
document.addEventListener('click',e=>{uxClickFocus=uxFocusKey(e.target.closest?.('button,a,select'));if(uxClickFocus)uxSnapshot();queueMicrotask(()=>uxClickFocus=null)},true);
window.addEventListener('scroll',()=>{if(uxRendering)return;clearTimeout(uxScrollTimer);uxScrollTimer=setTimeout(uxSnapshot,100)},{passive:true});
window.addEventListener('pagehide',uxSnapshot);
function uxValid(r){return r&&UX_TABS.includes(r.tab)&&UX_MODULES.includes(r.topic)&&['path','lab','practice','progress','lesson','drill','result','review','attempts','questions'].includes(r.view)}
function uxAttempt(r){const h=state.history[r.i];return h&&h.q===r.q&&h.mode===r.mode?h:null}
function uxLatest(q,mode){for(let i=state.history.length-1;i>=0;i--){const h=state.history[i];if(h.q===q&&(!mode||h.mode===mode))return {h,i}}return null}
function uxReviewRoute(i,extra={}){const h=state.history[i];return h?{tab:uxRoute.tab,view:'review',topic:uxRoute.topic,origin:uxOrigin(),q:h.q,mode:h.mode,i,...extra}:uxHome()}
function uxRestoreDraft(k){const d=uxDraft(k);if(!d)return null;if(state.draft!==d){delete state.drafts[k];if(state.draft)state.drafts[draftKey(state.draft)]=state.draft;state.draft=d;save()}return d}
function uxResolve(r){
 if(!uxValid(r)||(r.epoch??uxPrefs.epoch)!==uxPrefs.epoch)return uxHome();
 if(UX_TABS.includes(r.view))return {...r,tab:r.view,origin:undefined};
 if(!r.origin||!UX_TABS.includes(r.origin.view))r={...r,origin:uxHome(r.tab,r.topic)};
 if(r.view==='lesson'){const d=uxRestoreDraft(r.key);if(!d){const q=String(r.key||'').split(':')[0],mode=String(r.key||'').split(':')[1],last=uxLatest(q,mode);return last?{...r,view:'review',q,mode,i:last.i}:r.origin}if(!r.mark||r.mark.step>d.step&&r.mark.rounds>=uxMark(d).rounds)r={...r,mark:uxMark(d)}}
 if((r.view==='review'||r.view==='result')&&!uxAttempt(r))return r.origin;
 if(['attempts','questions'].includes(r.view)&&!byU(r.unit))return r.origin;
 if(r.view==='drill'&&(!P2_BY(r.drill)||!state.p2.training[r.drill]))return r.origin;
 return r;
}
function uxNavigate(r,{replace=false,restore=false,pop=false}={}){
 clearTimeout(uxScrollTimer);
 if(!pop)uxSnapshot();
 uxRendering=true;uxRoute={...uxResolve(r),epoch:uxPrefs.epoch};uxPrefs.topic=uxRoute.topic;uxWritePref();
 try{if(!pop||uxRoute!==r)history[replace||pop?'replaceState':'pushState']({lumen8ux:1,route:uxRoute},'')}catch{}
 page=uxRoute.view;if(page==='drill')p2TrainingId=uxRoute.drill;if(page==='result')result=uxAttempt(uxRoute);
 render();uxRendering=false;
 const target=restore?uxFocusTarget(uxRoute.focus):null;
 if(target)target.focus({preventScroll:true});else focusHeading();
 window.scrollTo(0,restore?(uxRoute.scroll||0):0);
}
function uxBoot(){uxReadPref();if('scrollRestoration' in history)history.scrollRestoration='manual';const r=history.state?.lumen8ux===1?history.state.route:null;uxNavigate(r||uxHome('path'),{replace:true,restore:true,pop:true})}
window.addEventListener('popstate',e=>uxNavigate(e.state?.lumen8ux===1?e.state.route:uxHome('path'),{restore:true,pop:true}));
go=p=>{
 if(UX_TABS.includes(p)){const dest=uxHome(p);if(uxRoute?.view===p)return;return uxNavigate(dest,{restore:p==='path'})}
 const base={tab:uxRoute?.tab||'path',topic:uxPrefs.topic,origin:uxOrigin(),view:p};
 if(p==='lesson'&&state.draft)return uxNavigate({...base,key:draftKey(state.draft),mark:uxMark(state.draft)});
 if(p==='drill')return uxNavigate({...base,drill:p2TrainingId});
 if(p==='result'&&result){const i=state.history.lastIndexOf(result);return uxNavigate({...base,i,q:result.q,mode:result.mode})}
 return uxNavigate(uxHome());
};
nextScreen=()=>{if(page==='lesson'&&state.draft)return uxNavigate({...uxRoute,mark:uxMark(state.draft),scroll:0,focus:null});render();focusHeading();window.scrollTo(0,0)};
function uxExit(){uxNavigate(uxRoute.origin||uxHome(),{restore:true})}
function uxBack(){if(uxRoute.view==='lesson'){
 const d=state.draft,m=uxRoute.mark;if(d&&m){
 let prev=null;
 if(m.step===1&&m.drill>0)prev={...m,drill:m.drill-1};
 else if(m.step===2&&d.mode!=='independent')prev={...m,step:1,drill:Math.max(0,(d.p2?.plan.length||1)-1)};
 else if(m.step===5&&m.model)prev={...m,model:false};
 else if(m.step>(d.mode==='independent'?2:0))prev={...m,step:m.step-1};
 if(prev)return uxNavigate({...uxRoute,mark:prev,focus:null,scroll:0});
 }}
 if(uxRoute.back)return uxNavigate(uxRoute.back,{restore:true});
 uxExit();
}
const uxBaseNavigation=navigation;
navigation=()=>{const old=page;page=uxRoute?.tab||page;uxBaseNavigation();page=old};
function uxOpenReview(i,fromList=false){const back=fromList?{...uxRoute}:undefined;uxNavigate(uxReviewRoute(i,back?{back}:{}))}
function uxOpenMission(id){const u=byU(id);if(!u)return;const hs=uxHistory(u),ds=uxDrafts(u);
 if(hs.length===1&&!ds.length)return uxOpenReview(hs[0].i);
 if(ds.length===1&&!hs.length)return resume(draftKey(ds[0]));
 if(!hs.length&&!ds.length&&!state.completed[id])return start(pickQuestion(u),'path');
 uxNavigate({tab:uxRoute.tab,view:'attempts',topic:uxPrefs.topic,origin:uxOrigin(),unit:id});
}
function uxStatus(u){const a=uxHistory(u),d=uxDrafts(u);const q=byQ(d[0]?.q||a[0]?.h.q||pickQuestion(u)?.id);return {a,d,q,label:d.length&&a.length?'Resume or review previous answer':d.length?'Unfinished · Resume':a.length?'Completed · Review answer':state.completed[u.id]?'Completed · View records':'New · Start'}}
path=()=>{
 const n=uxPrefs.topic,us=units.filter(u=>u.module===n),pending=allDrafts().find(d=>d.mode==='path'&&uxUnit(byQ(d.q)).module===n),next=us.find(u=>!state.completed[u.id])||us[0],featured=pending?uxUnit(byQ(pending.q)):next;
 const featuredStatus=uxStatus(featured),fq=featuredStatus.q,done=us.filter(u=>state.completed[u.id]).length;
 const selector='<section class="card ux-topics"><h2>Choose your topic</h2><div class="ux-topic-grid">'+UX_MODULES.map(m=>'<button class="ux-topic '+(n===m?'selected':'')+'" data-ux-topic="'+m+'" aria-pressed="'+(n===m)+'"><strong>1.'+m+' '+esc(group(m))+'</strong><small>'+units.filter(u=>u.module===m&&state.completed[u.id]).length+'/'+units.filter(u=>u.module===m).length+' missions complete</small></button>').join('')+'</div></section>';
 const tiles=us.map(u=>{const {a,d,q,label}=uxStatus(u);return '<button class="node '+(a.length||state.completed[u.id]?'done':featured.id===u.id?'active':'')+'" data-unit="'+u.id+'"><span class="orb" aria-hidden="true">'+(a.length?'✓':icons[Number(u.id.slice(1))-1])+'</span><span class="nodetext"><strong>'+esc(u.code)+' · '+esc(u.title)+'</strong><small>'+esc(label)+(q?' · '+uxQuestion(q):'')+'</small></span></button>'}).join('');
 main.innerHTML=renderHeader()+selector+'<div class="layout"><div><section class="hero"><div><span class="tag">'+(pending?'YOUR UNFINISHED MISSION':done===us.length?'YOUR TOPIC REVIEW':'YOUR NEXT MISSION')+'</span><h1>Every mark makes a difference.</h1><p class="mission-detail">'+esc(featured.title)+(fq?' · '+uxQuestion(fq):'')+'</p><button class="button" id="continue">'+(pending?'Resume mission':featuredStatus.a.length?'Review answer':'Start mission')+'</button></div>'+p2Lumi()+'</section><div class="sectionhead"><div><h2>1.'+n+' '+esc(group(n))+'</h2><p>'+done+' of '+us.length+' missions complete</p></div></div><div class="path">'+tiles+'</div>'+p2PathExtras()+'</div><aside class="aside"><section class="card"><h3>Daily goal</h3><strong class="metric">'+todayXP()+'</strong> <span class="small">/ '+state.goal+' XP</span>'+meter(todayXP()/state.goal*100)+'<p>'+(todayXP()>=state.goal?'Goal achieved! Great work today.':'Take your time — a little practice counts.')+'</p></section><section class="card"><h3>Your level</h3><strong>Level '+(1+Math.floor(state.xp/150))+'</strong>'+meter(state.xp%150/150*100,'purple')+'<p>'+(150-state.xp%150)+' XP to next level</p></section><section class="card"><h3>Exam toolkit</h3><p>Coach first. Model answer last.</p><button class="ghost wide" id="toolkit">Go to Exam Lab</button></section></aside></div>';
 bind('data-ux-topic',v=>{const topic=Number(v);if(topic!==n){uxSnapshot();uxNavigate(uxHome('path',topic),{restore:true})}});
 bind('data-unit',uxOpenMission);act('continue',()=>pending?resume(draftKey(pending)):uxOpenMission(featured.id));act('toolkit',()=>go('lab'));p2BindPath();
};
function uxDetailHead(u,q,label){return '<div class="ux-detail-head"><button class="ghost" id="uxBack">← Back</button><button class="ghost" id="uxExit">Save &amp; exit</button></div><p class="ux-crumb">'+esc(uxTopic(u))+' › '+esc(u.code)+' '+esc(u.title)+'</p>'+(q?'<p class="tag">'+uxQuestion(q)+' · '+esc(label)+'</p>':'')}
function uxPrompt(q){return (q.context?'<div class="case"><strong>CASE STUDY</strong><p>'+esc(q.context)+'</p></div>':'')+'<div class="question">'+esc(q.prompt)+' <span class="small">('+q.marks+' marks)</span></div>'}
function uxSavedText(title,s){return '<div class="case ux-saved"><strong>'+esc(title)+'</strong><p>'+esc(s||'No saved text.')+'</p></div>'}
function uxReview(){
 const h=uxAttempt(uxRoute),q=byQ(h.q),u=uxUnit(q),all=uxHistory(u).filter(x=>x.h.q===q.id),drafts=uxDrafts(u).filter(d=>d.q===q.id);
 // Completed Phase 2 records can only be written after model reveal. Legacy records without evidence are conservative.
 const unlocked=h.modelRevealed===true||!!h.p2;
 const rounds=Array.isArray(h.rounds)?h.rounds:[],notes=Object.entries(h.aiNotes||{}).filter(([,v])=>typeof v==='string'&&v.trim());
 main.innerHTML=renderHeader()+'<div class="lessonwrap">'+uxDetailHead(u,q,'Completed attempt')+'<section class="card lessoncard"><h1>Review your answer</h1><p class="small">'+esc(h.date||'Date not recorded')+' · '+esc(uxMode(h.mode))+' · Attempt '+(all.length-all.findIndex(a=>a.i===uxRoute.i))+' of '+all.length+'</p>'+uxPrompt(q)+uxSavedText('Your first answer',h.answer)+uxSavedText('Your revised answer',h.rewrite)+(rounds.length?'<h2>Saved revision rounds</h2>'+rounds.map((r,i)=>uxSavedText('Revision '+(i+1),r.answer)+(r.focus?'<p class="small">Saved coaching focus: '+esc(r.focus)+'</p>':'')).join(''):'')+(notes.length?'<h2>Saved coaching feedback</h2>'+notes.map(([k,v])=>uxSavedText(k==='first'?'First answer feedback':'Revision feedback: '+k,v)).join(''):'<p class="small">No pasted coaching feedback was saved with this attempt.</p>')+(h.coachFocus?'<p class="small">Last recorded local coaching focus: '+esc(h.coachFocus)+'. This is not a mark.</p>':'')+'<p class="small">Self-review: '+h.firstChecks.length+'/'+h.total+' → '+h.finalChecks.length+'/'+h.total+' checks (not exam grades).</p>'+(unlocked?'<details class="ux-example"><summary>View previously unlocked example</summary>'+uxSavedText('One possible answer',q.model)+'</details>':'<p class="small">Example unlock was not recorded for this older attempt.</p>')+'</section><section class="card"><h2>Keep practising</h2>'+drafts.map(d=>'<button class="draft-tile" data-resume="'+esc(draftKey(d))+'"><span><strong>Resume unfinished attempt</strong><small>'+esc(uxMode(d.mode))+' · '+esc(stageNames[d.step])+'</small></span>→</button>').join('')+'<div class="actions"><button class="button" id="uxReplay">Practise again</button><button class="ghost" id="uxAnother">Try another question</button></div><p class="small">Your previous answers stay saved. Replaying a question does not earn duplicate written XP.</p></section>'+(all.length>1?'<section class="card"><h2>Other attempts for this question</h2>'+all.filter(x=>x.i!==uxRoute.i).map(uxHistoryButton).join('')+'</section>':'')+'</div>';
 act('uxReplay',()=>start(q,h.mode&&['path','lab','practice','independent'].includes(h.mode)?h.mode:'path'));act('uxAnother',()=>uxNavigate({...uxRoute,view:'questions',unit:u.id,back:{...uxRoute},scroll:0,focus:null}));bind('data-ux-attempt',i=>uxOpenReview(+i));
}
function uxHistoryButton({h,i}){const q=byQ(h.q),ordinal=state.history.slice(0,i+1).filter(a=>a.q===h.q).length;return '<button class="draft-tile" data-ux-attempt="'+i+'"><span><strong>'+esc(q.prompt)+'</strong><small>'+uxQuestion(q)+' · '+esc(uxMode(h.mode))+' · '+esc(h.date||'Date not recorded')+' · Attempt '+ordinal+' · Completed · Review answer</small></span><span aria-hidden="true">→</span></button>'}
function uxDraftButton(d){const q=byQ(d.q);return '<button class="draft-tile" data-resume="'+esc(draftKey(d))+'"><span><strong>'+esc(q.prompt)+'</strong><small>'+uxQuestion(q)+' · '+esc(uxMode(d.mode))+' · Unfinished · '+esc(stageNames[d.step])+'</small></span><span aria-hidden="true">→</span></button>'}
function uxAttemptList(){const u=byU(uxRoute.unit),hs=uxHistory(u),ds=uxDrafts(u);
 main.innerHTML=renderHeader()+'<div class="lessonwrap">'+uxDetailHead(u,null,'')+'<section class="card lessoncard"><h1>'+esc(u.title)+'</h1><p>Choose the exact question and attempt you want to reopen.</p>'+(ds.length?'<h2>Unfinished · Resume</h2>'+ds.map(uxDraftButton).join(''):'')+(hs.length?'<h2>Completed · Review</h2>'+hs.map((a,i)=>(i===0?'<p class="small">Latest completed attempt</p>':'')+uxHistoryButton(a)).join(''):'<p>No completed answer is recorded for this mission on this device.</p>')+'<button class="ghost wide" id="uxAnother">Try another question</button></section></div>';
 bind('data-ux-attempt',i=>uxOpenReview(+i,true));act('uxAnother',()=>uxNavigate({...uxRoute,view:'questions',back:{...uxRoute},scroll:0,focus:null}));
}
function uxQuestions(){const u=byU(uxRoute.unit),qs=questions.filter(q=>q.topic===u.id&&q.type!=='mc'),seen=p2Seen();main.innerHTML=renderHeader()+'<div class="lessonwrap">'+uxDetailHead(u,null,'')+'<section class="card lessoncard"><h1>Choose a question</h1><p>Stay in this mission. Previous answers open in review; new questions begin a new attempt.</p>'+[...qs].sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))).map(q=>'<button class="draft-tile" data-ux-question="'+esc(q.id)+'"><span><strong>'+esc(q.prompt)+'</strong><small>'+uxQuestion(q)+' · '+(uxLatest(q.id)?'Review previous answer':allDrafts().some(d=>d.q===q.id)?'Resume unfinished':'Start new question')+'</small></span>→</button>').join('')+'</section></div>';
 bind('data-ux-question',id=>{const a=uxLatest(id),ds=allDrafts().filter(d=>d.q===id);if(a)return uxOpenReview(a.i,true);if(ds.length)return resume(draftKey(ds[0]));start(byQ(id),'path')});
}
const uxBaseProgress=progress;
function uxHistoryMarkup(){
 const f=uxFilters,filtered=q=>(f.topic==='all'||String(uxUnit(q).module)===f.topic)&&(f.type==='all'||q.type===f.type)&&(!f.question||q.prompt.toLowerCase().includes(f.question.toLowerCase())||q.id.toLowerCase().includes(f.question.toLowerCase()));
 const hs=state.history.map((h,i)=>({h,i})).reverse().filter(({h})=>filtered(byQ(h.q))),ds=allDrafts().filter(d=>filtered(byQ(d.q)));
 return '<h2 id="uxHistoryTitle">Answer history</h2><p>Reopen your exact question and saved work.</p><div class="ux-filters"><label>Topic<select id="uxFilterTopic"><option value="all">All topics</option>'+UX_MODULES.map(n=>'<option value="'+n+'" '+(f.topic===String(n)?'selected':'')+'>1.'+n+' '+esc(group(n))+'</option>').join('')+'</select></label><label>Command word<select id="uxFilterType"><option value="all">All command words</option>'+Object.entries(types).map(([k,t])=>'<option value="'+k+'" '+(f.type===k?'selected':'')+'>'+esc(t.title)+'</option>').join('')+'</select></label><label>Attempt status<select id="uxFilterStatus">'+[['all','All attempts'],['completed','Completed'],['unfinished','Unfinished']].map(([k,v])=>'<option value="'+k+'" '+(f.status===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Find a question<input id="uxFilterQuestion" type="search" placeholder="Search question wording" value="'+esc(f.question)+'"></label></div><div id="uxHistoryResults">'+uxHistoryResults(hs,ds,f.status)+'</div>';
}
function uxHistoryResults(hs,ds,status){return (status!=='completed'&&ds.length?'<h3>Unfinished</h3>'+ds.map(uxDraftButton).join(''):'')+(status!=='unfinished'&&hs.length?'<h3>Completed</h3>'+hs.map(uxHistoryButton).join(''):'')+((status==='completed'||!ds.length)&&(status==='unfinished'||!hs.length)?'<p>No matching saved attempts.</p>':'')}
function uxUpdateHistory(){
 const f=uxFilters,filtered=q=>(f.topic==='all'||String(uxUnit(q).module)===f.topic)&&(f.type==='all'||q.type===f.type)&&(!f.question||q.prompt.toLowerCase().includes(f.question.toLowerCase())||q.id.toLowerCase().includes(f.question.toLowerCase()));
 $('uxHistoryResults').innerHTML=uxHistoryResults(state.history.map((h,i)=>({h,i})).reverse().filter(({h})=>filtered(byQ(h.q))),allDrafts().filter(d=>filtered(byQ(d.q))),f.status);
 bind('data-ux-attempt',i=>uxOpenReview(+i));bindDrafts();
}
progress=()=>{
 uxBaseProgress();
 const historyCard=[...main.querySelectorAll('section.card')].find(e=>e.querySelector('h2')?.textContent==='Answer history');
 if(!historyCard)return;
 historyCard.id='uxHistory';historyCard.innerHTML=uxHistoryMarkup();
 const section=main.querySelector('.sectionhead');section.after(historyCard);
 const shortcut=document.createElement('button');shortcut.className='ghost';shortcut.id='uxHistoryShortcut';shortcut.textContent='View answer history ↓';section.append(shortcut);
 shortcut.onclick=()=>{$('uxHistoryTitle').tabIndex=-1;$('uxHistoryTitle').focus({preventScroll:true});historyCard.scrollIntoView({block:'start',behavior:'instant'})};
 for(const [id,k] of [['uxFilterTopic','topic'],['uxFilterType','type'],['uxFilterStatus','status'],['uxFilterQuestion','question']]){const el=$(id);el[id==='uxFilterQuestion'?'oninput':'onchange']=()=>{uxFilters[k]=el.value;uxUpdateHistory()}}
 bind('data-ux-attempt',i=>uxOpenReview(+i));
 // A backup is an explicit replacement; stale review routes must not identify unrelated imported entries.
 const input=$('file'),old=input.onchange;input.onchange=async e=>{const before=state;await old(e);if(page==='progress'&&before!==state){uxPrefs.epoch++;uxWritePref();uxRoute={...uxHome('progress'),scroll:window.scrollY};history.replaceState({lumen8ux:1,route:uxRoute},'')}};
};
const uxBasePractice=practice;
practice=()=>{uxBasePractice();document.querySelectorAll('[data-retry]').forEach(e=>e.textContent='Review answer');bind('data-retry',id=>{const a=uxLatest(id);if(a)uxOpenReview(a.i)})};
function uxEarlier(d,m){
 const q=byQ(d.q),u=uxUnit(q),t=types[q.type];let body='';
 if(m.step===0)body=p2Intro(q,u,t).replace(/<div class="actions">[\s\S]*?<\/div>/,'');
 else if(m.step===1&&d.p2){const a=P2_BY(d.p2.plan[m.drill]),r=a&&d.p2.records[a.id];body=a?'<h1>'+esc(a.title)+'</h1><p>'+esc(a.prompt)+'</p>'+uxSavedText('Your selected response',r?.selection?.map(i=>a.choices[i]).join(' → '))+(r?.checked?'<p>'+esc(a.why)+'</p>':''):'<h1>Practise the technique</h1>'}
 else if(m.step===1)body='<h1>Decode the question</h1><p>'+esc(t.how)+'</p>';
 else if(m.step===2)body='<h1>Your written answer</h1>'+uxPrompt(q)+uxSavedText('Saved first answer',d.answer);
 else if(m.step===3)body='<h1>Examiner Coach</h1>'+uxPrompt(q)+uxSavedText('Saved first answer',d.answer)+(d.aiNotes.first?uxSavedText('Saved feedback',d.aiNotes.first):'<p>No pasted coaching feedback saved.</p>');
 else if(m.step===4)body='<h1>Revision</h1>'+uxPrompt(q)+uxSavedText('Saved revision',d.rounds?.[Math.max(0,m.rounds-1)]?.answer||d.rewrite);
 else body='<h1>Reflection</h1>'+uxPrompt(q)+uxSavedText('Your first answer',d.answer)+uxSavedText('Your revised answer',d.rewrite)+(m.model&&d.modelRevealed?uxSavedText('Previously unlocked example',q.model):'<p>Example not shown in this earlier step.</p>');
 main.innerHTML=renderHeader()+'<div class="lessonwrap">'+uxDetailHead(u,q,'Earlier stage · Read only')+'<section class="card lessoncard"><p class="note">You are reviewing an earlier stage. Your current draft and coaching are unchanged.</p>'+body+'<button class="button wide" id="uxCurrent">Return to current stage</button></section></div>';
 act('uxCurrent',()=>uxNavigate({...uxRoute,mark:uxMark(d),scroll:0,focus:null}));
}
const uxBaseRender=render;
render=()=>{
 if(!uxRoute)return uxBaseRender();
 if(['review','attempts','questions'].includes(page)||(page==='lesson'&&state.draft&&!uxSameMark(uxRoute.mark,uxMark(state.draft)))){navigation();if(page==='review')uxReview();else if(page==='attempts')uxAttemptList();else if(page==='questions')uxQuestions();else uxEarlier(state.draft,uxRoute.mark);act('profile',()=>go('progress'));bindDrafts();updateSaveStatus()}
 else{uxBaseRender();
  if(page==='lesson'&&state.draft){const d=state.draft,q=byQ(d.q),u=uxUnit(q),head=main.querySelector('.lessonhead');if(head){
    const exit=$('exit');if(exit){exit.textContent='Save & exit';exit.setAttribute('aria-label','Save and exit to '+uxMode(uxRoute.tab));exit.onclick=uxExit}
    const shell=document.createElement('div');shell.innerHTML='<div class="ux-detail-head"><button class="ghost" id="uxBack">← Back</button></div><p class="ux-crumb">'+esc(uxTopic(u))+' › '+esc(u.code)+' '+esc(u.title)+' · '+uxQuestion(q)+'</p>';head.before(shell);
  }}
  if(page==='drill')act('p2Back',uxExit);
  if(page==='result'&&result){const q=byQ(result.q),u=uxUnit(q),card=main.querySelector('.result');if(card){const prefix=document.createElement('div');prefix.innerHTML=uxDetailHead(u,q,'Completed');card.before(prefix);const ret=$('return');if(ret){ret.textContent='Continue '+(uxRoute.tab==='path'?'my journey':uxMode(uxRoute.tab));ret.onclick=uxExit;const b=document.createElement('button');b.className='ghost wide';b.textContent='Review answer';b.id='uxReviewResult';ret.after(b);b.onclick=()=>uxOpenReview(uxRoute.i)}
    const fresh=$('p2Transfer');if(fresh){const seen=p2Seen(),next=questions.find(x=>x.type===q.type&&uxUnit(x).module===u.module&&!seen.has(x.id));if(next){fresh.onclick=()=>start(next,'independent',{transferFrom:q.id});fresh.textContent='Try a fresh '+types[q.type].title+' in Topic 1.'+u.module}else{fresh.textContent='Choose another question';fresh.onclick=()=>uxNavigate({...uxRoute,view:'questions',unit:u.id,back:{...uxRoute},scroll:0,focus:null})}}
  }}
 }
 act('uxBack',uxBack);act('uxExit',uxExit);
};
