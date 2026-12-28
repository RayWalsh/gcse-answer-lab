// UX-2 connected learning shell: UX-1 routes and Phase 2 educational state remain authoritative.
const UX2_STAGES=[{id:'learn',name:'Learn',step:0},{id:'practise',name:'Practise',step:1},{id:'write',name:'Write',step:2},{id:'improve',name:'Improve',step:3},{id:'reflect',name:'Reflect',step:5}];
const ux2Stages=d=>UX2_STAGES.filter(s=>d.mode!=='independent'||s.step>=2);
const ux2StageFor=step=>step===4?'improve':UX2_STAGES.find(s=>s.step===step)?.id;
function ux2OriginForMode(){return UX_TABS.includes(uxRoute?.tab)?uxRoute.tab:'lab'}
function ux2OriginOf(d){return d.mode==='independent'?(UX_TABS.includes(d.ux2Origin)?d.ux2Origin:'lab'):d.mode}
function ux2Pending(tab){return allDrafts().find(d=>d.mode==='independent'&&!d.p2?.milestone&&ux2OriginOf(d)===tab)}
function ux2StageState(d,view=uxMark(d)){
 const stages=ux2Stages(d),current=stages.findIndex(s=>s.id===ux2StageFor(view.step)),saved=stages.findIndex(s=>s.id===ux2StageFor(d.step));
 return stages.map((s,i)=>({...s,i,status:i===current?'current':i<saved?'complete':i===saved?'resume':'locked',available:i<=saved,viewed:i===current,saved:i===saved}));
}
function ux2StageTarget(d,id){
 const stages=ux2Stages(d),s=stages.find(x=>x.id===id),saved=stages.findIndex(x=>x.id===ux2StageFor(d.step));
 if(!s||stages.indexOf(s)>saved)return null;
 if(stages.indexOf(s)===saved)return uxMark(d);
 return {...uxMark(d),step:s.step,drill:s.step===1?0:uxMark(d).drill,model:false};
}
function ux2StageOpen(id){const d=state.draft;if(page!=='lesson'||!d)return;const mark=ux2StageTarget(d,id);if(mark&&!uxSameMark(mark,uxRoute.mark))uxNavigate({...uxRoute,mark,scroll:0,focus:null})}
function ux2HeaderMarkup(d,m=uxMark(d)){
 const q=byQ(d.q),u=uxUnit(q),stages=ux2StageState(d,m),current=stages.find(s=>s.viewed),earlier=!uxSameMark(m,uxMark(d));
 const subtitle=m.step===1&&d.p2?'Drill '+Math.min(m.drill+1,d.p2.plan.length)+' of '+d.p2.plan.length:m.step===3?'Read your coaching feedback':m.step===4?'Improve your own answer':m.step===5?'Compare and reflect':'';
 return '<div class="ux2-toolbar"><button class="ghost" id="ux2Back" aria-label="Back to previous stage or page">← Back</button><button class="ghost" id="ux2Exit" aria-label="Save and exit to '+esc(uxMode(uxRoute?.tab||d.mode))+'">Save &amp; exit</button></div><p class="ux2-location">'+esc(uxTopic(u))+' › '+esc(u.code)+' · '+esc(u.title)+' <span>'+uxQuestion(q)+'</span></p><div class="ux2-stage-title"><strong>'+esc(current?.name||'Learn')+'</strong><span class="small">'+(earlier?'Reviewing an earlier stage · ':'')+'Stage '+((current?.i??0)+1)+' of '+stages.length+(subtitle?' · '+esc(subtitle):'')+'</span></div><ol class="ux2-stage-track" style="--ux2-count:'+stages.length+'" aria-label="Learning stages">'+stages.map(s=>{
 const text=s.status==='complete'?'✓':s.status==='current'?'●':s.status==='resume'?'↗':'–',label=s.name+(s.status==='current'?' — viewing':s.status==='complete'?' — completed, review only':s.status==='resume'?' — return to current saved stage':' — not yet available');
 const inner='<span class="ux2-stage-symbol" aria-hidden="true">'+text+'</span><span>'+esc(s.name)+'</span>';
 if(s.available&&!s.viewed)return '<li><button type="button" class="ux2-stage '+s.status+'" data-ux2-stage="'+s.id+'" aria-label="'+esc(label)+'">'+inner+'</button></li>';
 return '<li><span class="ux2-stage '+s.status+'" '+(s.viewed?'aria-current="step"':'aria-disabled="true"')+' aria-label="'+esc(label)+'">'+inner+'</span></li>';
 }).join('')+'</ol>';
}
function ux2Hide(e){if(e){e.hidden=true;e.classList?.add('ux2-superseded');e.setAttribute?.('aria-hidden','true')}}
function ux2MountHeader(d){
 const wrap=main.querySelector('.lessonwrap');if(!wrap)return;
 const oldBack=$('uxBack'),head=wrap.querySelector('.lessonhead'),toolbar=oldBack?.closest('.ux-detail-head');
 if(toolbar){const parent=toolbar.parentElement;if(parent&&parent!==wrap)ux2Hide(parent);else ux2Hide(toolbar)}
 if(head)ux2Hide(head);
 Array.from(wrap.children).filter(e=>e.matches('.ux-crumb,.row,p.tag')).forEach(ux2Hide);
 const h=document.createElement('header');h.className='ux2-flow-header';h.innerHTML=ux2HeaderMarkup(d,uxRoute.mark);wrap.prepend(h);
 act('ux2Back',uxBack);act('ux2Exit',uxExit);bind('data-ux2-stage',ux2StageOpen);
 if(uxSameMark(uxRoute.mark,uxMark(d))&&d.step===4){
  const label=wrap.querySelector('label[for="rewrite"]'),q=byQ(d.q);
  if(label){const prior=d.rounds.length?d.rounds.at(-1).answer:d.answer,context=document.createElement('div');context.className='ux2-revision-context';context.innerHTML=(d.mode==='independent'?'':p2WritingAim(q))+'<details class="ux2-previous"><summary>See your previous answer</summary>'+uxSavedText(d.rounds.length?'Previous revision':'First answer',prior)+'</details>';label.before(context)}
 }
}
function ux2FreshOptions(type,from,topic=uxPrefs.topic){
 const seen=p2Seen(),available=questions.filter(q=>q.type!=='mc'&&q.id!==from&&!seen.has(q.id)&&(!type||q.type===type));
 return {local:available.find(q=>uxUnit(q).module===topic)||null,other:available.find(q=>uxUnit(q).module!==topic)||null,topic};
}
function ux2BeginFresh(type,from,milestone){
 const topic=from&&byQ(from)?uxUnit(byQ(from)).module:uxPrefs.topic,{local,other}=ux2FreshOptions(type,from,topic);
 if(local)return start(local,'independent',{transferFrom:from,milestone});
 if(other)return uxNavigate({tab:uxRoute.tab,topic:uxRoute.topic,view:'transfer',origin:uxOrigin(),sourceTopic:topic,transferType:type||null,from:from||null,milestone:milestone||null,back:{...uxRoute}});
 notify('No unseen question of this type remains. Review an existing answer or choose another skill.');
}
p2StartFresh=ux2BeginFresh;
const ux2BaseValid=uxValid;
uxValid=r=>ux2BaseValid(r)||!!(r&&r.view==='transfer'&&UX_TABS.includes(r.tab)&&UX_MODULES.includes(r.topic)&&UX_MODULES.includes(r.sourceTopic)&&(!r.transferType||Object.hasOwn(types,r.transferType))&&(!r.from||byQ(r.from)?.type!=='mc'&&byQ(r.from))&&(!r.milestone||[3,6,12,22].includes(r.milestone)));
function ux2Transfer(){
 navigation();
 const r=uxRoute,{local,other}=ux2FreshOptions(r.transferType,r.from,r.sourceTopic),q=local||other,dest=q?uxUnit(q).module:null;
 main.innerHTML=renderHeader()+'<div class="lessonwrap"><div class="ux-detail-head"><button class="ghost" id="ux2TransferBack">← Back</button><button class="ghost" id="ux2TransferExit">Save &amp; exit</button></div><section class="card lessoncard"><h1>'+(q&&dest!==r.sourceTopic?'Try a different topic?':q?'A fresh question is ready':'No fresh question available')+'</h1><p>'+(q&&dest!==r.sourceTopic?'There are no unseen '+(r.transferType?esc(types[r.transferType].title)+' ':'')+'written questions left in Topic 1.'+r.sourceTopic+'. The next unseen question is in Topic 1.'+dest+' — '+esc(group(dest))+'.':q?'This question is in your current topic.':'Review an existing answer or choose another skill.')+'</p>'+(q?'<div class="note"><strong>Topic 1.'+dest+' · '+esc(group(dest))+'</strong><p>'+uxQuestion(q)+' · Independent exam challenge</p></div><div class="actions"><button class="button" id="ux2TransferAccept">'+(dest!==r.sourceTopic?'Start in Topic 1.'+dest:'Start fresh question')+'</button><button class="ghost" id="ux2TransferStay">Stay in Topic 1.'+r.sourceTopic+'</button></div>':'<button class="button wide" id="ux2TransferStay">Return</button>')+'</section></div>';
 act('ux2TransferAccept',()=>{const now=ux2FreshOptions(r.transferType,r.from,r.sourceTopic),a=local?now.local:now.other;if(a&&uxUnit(a).module===dest)start(a,'independent',{transferFrom:r.from||undefined,milestone:r.milestone||undefined});else render()});
 act('ux2TransferStay',()=>r.back?uxNavigate(r.back,{restore:true}):uxExit());act('ux2TransferBack',()=>r.back?uxNavigate(r.back,{restore:true}):uxExit());act('ux2TransferExit',uxExit);act('profile',()=>go('progress'));updateSaveStatus();
}
const ux2DraftsMarkup=draftsMarkup;
draftsMarkup=(filter=()=>true)=>ux2DraftsMarkup(d=>filter(d)&&(!['lab','practice'].includes(page)||d.mode!=='independent'||ux2OriginOf(d)===page));
const ux2BaseLab=lab;
lab=()=>{ux2BaseLab();act('independent',()=>{const d=ux2Pending('lab');if(d)return resume(draftKey(d));ux2BeginFresh()})};
const ux2BasePractice=practice;
practice=()=>{ux2BasePractice();act('p2Fresh',()=>{const d=ux2Pending('practice');if(d)return resume(draftKey(d));ux2BeginFresh()})};
function ux2JourneyIndependent(){
 const ds=allDrafts().filter(d=>d.mode==='independent'&&!d.p2?.milestone&&ux2OriginOf(d)==='path'&&uxUnit(byQ(d.q)).module===uxPrefs.topic);
 const p=main.querySelector('.p2-path-card');if(!ds.length||!p)return;
 const s=document.createElement('section');s.className='card saved-drafts';s.innerHTML='<h2>Unfinished independent challenges</h2><p>Return to your saved written answer when you are ready.</p>'+ds.map(uxDraftButton).join('');p.before(s);bindDrafts();
}
function ux2ResultActions(){
 const card=main.querySelector('.result');if(!card||!result)return;
 const q=byQ(result.q),u=uxUnit(q),ret=$('return'),review=$('uxReviewResult'),progressLink=$('progressLink');if(!ret)return;
 let fresh=$('p2Transfer');
 const options=ux2FreshOptions(q.type,q.id,u.module);
 if(options.local||options.other){if(!fresh){fresh=document.createElement('button');fresh.id='p2Transfer';card.append(fresh)}
 fresh.className='ghost wide';fresh.textContent=options.local?'Try a fresh '+types[q.type].title+' in Topic 1.'+u.module:'Explore a fresh '+types[q.type].title+' in Topic 1.'+uxUnit(options.other).module;fresh.onclick=()=>ux2BeginFresh(q.type,q.id)}
 else if(fresh){fresh.className='ghost wide';fresh.textContent='Choose another question';fresh.onclick=()=>uxNavigate({...uxRoute,view:'questions',unit:u.id,back:{...uxRoute},scroll:0,focus:null})}
 const actions=document.createElement('div');actions.className='ux2-result-actions';ret.className='button wide';ret.style.marginTop='0';ret.textContent=({path:'Continue my journey',lab:'Return to Exam Lab',practice:'Return to Training',progress:'Return to Progress'})[uxRoute.tab]||'Continue learning';actions.append(ret);
 if(review){review.className='ghost wide';review.style.marginTop='0';review.onclick=()=>uxOpenReview(uxRoute.i,true);actions.append(review)}
 if(fresh){fresh.style.marginTop='0';actions.append(fresh)}
 const finishToday=document.createElement('button');finishToday.id='ux2FinishToday';finishToday.className='ghost wide';finishToday.textContent='Finish for today';finishToday.onclick=()=>{uxExit();notify(storageOK?'Session finished. Your work is saved on this device.':'Session finished. Your work is not saved — export a backup.')};actions.append(finishToday);
 if(progressLink){progressLink.className='ghost wide';progressLink.style.marginTop='0';actions.append(progressLink)}
 card.append(actions);
}
function ux2ArrangeActions(){for(const group of main.querySelectorAll('.lessoncard > .actions')){const primary=group.querySelector('button.button');if(primary&&group.firstElementChild!==primary)group.prepend(primary)}}
const ux2BaseRender=render;
render=()=>{
 if(page==='transfer')return ux2Transfer();
 ux2BaseRender();
 if(page==='lesson'&&state.draft)ux2MountHeader(state.draft);
 if(page==='lesson'||page==='drill')ux2ArrangeActions();
 if(page==='result')ux2ResultActions();
 if(page==='path')ux2JourneyIndependent();
};
