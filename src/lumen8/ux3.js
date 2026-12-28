// UX-3 presentation only. No timers, synthetic grades, data migration or network calls.
function ux3Icon(name){
 const glyphs={
  path:'<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h7a4 4 0 0 0 0-8h-4a3 3 0 0 1 0-6h7"/>',
  lab:'<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h4"/><path d="m14 17 2 2 4-4"/>',
  practice:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  progress:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V9M16 16V5"/>',
  check:'<path d="m5 12 4 4L19 6"/>', current:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  resume:'<path d="m8 5 11 7-11 7z"/>', lock:'<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  book:'<path d="M4 5c4-1 6 0 8 2 2-2 4-3 8-2v14c-4-1-6 0-8 2-2-2-4-3-8-2zM12 7v14"/>',
  back:'<path d="M19 12H5m7 7-7-7 7-7"/>',reward:'<path d="m12 3 2.8 6 6.5.8-4.8 4.6 1.1 6.6-5.6-3.1-5.6 3.1 1.1-6.6-4.8-4.6 6.5-.8z"/>'
 };
 return '<svg class="ux3-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(glyphs[name]||glyphs.book)+'</svg>';
}
const UX3_DURATION={press:90,select:130,nav:150,step:210,reveal:200,sheet:250,progress:300,celebration:440};
const UX3_EASE='cubic-bezier(.2,.72,.25,1)';
const ux3Preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const ux3Running=new Set();
let ux3Previous=null;
const ux3MeterMemory=new Map();
const ux3MotionAllowed=()=>!!ux3Preference&&!ux3Preference.matches;
function ux3Cancel(){for(const a of [...ux3Running]){a.cancel();ux3Running.delete(a)}}
function ux3Animate(node,frames,token){
 if(!node||!ux3MotionAllowed()||typeof node.animate!=='function')return null;
 try{
  // State and focus are already committed. Unsupported animation APIs fail open.
  const a=node.animate(frames,{duration:UX3_DURATION[token],easing:UX3_EASE,fill:'none'});
  ux3Running.add(a);
  a.onfinish=a.oncancel=()=>ux3Running.delete(a);
  return a;
 }catch{return null}
}
const ux3OnPreference=()=>{if(!ux3MotionAllowed())ux3Cancel()};
if(ux3Preference?.addEventListener)ux3Preference.addEventListener('change',ux3OnPreference);
else ux3Preference?.addListener?.(ux3OnPreference);
window.addEventListener('pagehide',ux3Cancel);
function ux3RouteCopy(r){return r?{tab:r.tab,view:r.view,topic:r.topic,epoch:r.epoch,key:r.key,i:r.i,unit:r.unit,drill:r.drill,mark:r.mark?{...r.mark}:null,scroll:r.scroll||0,back:r.back?{view:r.back.view,i:r.back.i}:null}:null}
function ux3CompareMark(a,b){for(const key of ['rounds','step','drill','model']){const diff=Number(b?.[key]||0)-Number(a?.[key]||0);if(diff)return Math.sign(diff)}return 0}
function ux3Transition(a,b){
 if(!a||!b)return null;
 if(a.tab!==b.tab)return {token:'nav',direction:0};
 if(a.view===b.view&&a.topic!==b.topic)return {token:'nav',direction:Math.sign(b.topic-a.topic)};
 if(a.view===b.view){
  if(a.view==='lesson'&&a.key===b.key){const direction=ux3CompareMark(a.mark,b.mark);return direction?{token:'step',direction}:null}
  if(a.key!==b.key||a.i!==b.i||a.unit!==b.unit||a.drill!==b.drill)return {token:'step',direction:1};
  return null;
 }
 if(UX_TABS.includes(b.view))return {token:'nav',direction:-1};
 if(UX_TABS.includes(a.view))return {token:'step',direction:1};
 if(a.back?.view===b.view)return {token:'step',direction:-1};
 if(b.back?.view===a.view)return {token:'step',direction:1};
 const rank={attempts:1,questions:2,transfer:2,lesson:3,drill:3,result:4,review:5};
 return {token:'step',direction:Math.sign((rank[b.view]||0)-(rank[a.view]||0))||1};
}
function ux3Enter(node,{token,direction},restore=false){
 const x=restore?0:direction*(token==='step'?12:8);
 ux3Animate(node,[{opacity:.94,transform:'translateX('+x+'px)'},{opacity:1,transform:'translateX(0)'}],token);
}
function ux3Reveal(node,token='reveal'){
 if(!node||node.hidden)return;
 ux3Animate(node,[{opacity:.9,transform:'translateY(-7px) scale(.985)',transformOrigin:'top left'},{opacity:1,transform:'translateY(0) scale(1)',transformOrigin:'top left'}],token);
}
function ux3Decorate(){
 for(const id of ['uxBack','ux2Back','ux2TransferBack','p2Back']){
  const b=$(id);
  if(b&&typeof b.textContent==='string'&&b.textContent.startsWith('←')){
   const text=b.textContent.slice(1).trim();
   b.classList?.add('ux3-back');b.innerHTML=ux3Icon('back')+esc(text);
  }
 }
 // Only explicit disclosure, not every rerender or initially open saved feedback.
 for(const detail of main.querySelectorAll('details')){
  let open=detail.open;
  detail.addEventListener?.('toggle',()=>{
   if(detail.open&&!open)for(const child of detail.children)if(child.tagName!=='SUMMARY')ux3Reveal(child,'sheet');
   open=detail.open;
  });
 }
 const reward=main.querySelector('.result > .metric');
 if(reward&&result){
  reward.innerHTML=(result.xp>0?ux3Icon('reward'):'')+'<span>'+esc(result.xp>0?'+'+result.xp+' XP':'0 XP')+'</span>';
 }
}
const ux3BaseSaveStatus=updateSaveStatus;
updateSaveStatus=()=>{
 ux3BaseSaveStatus();
 const status=storageOK?'saved':'failed';
 document.querySelectorAll('[data-save-status]').forEach(e=>{
  e.classList?.add('ux3-save');if(e.getAttribute?.('data-ux3-save')!==status)e.setAttribute?.('data-ux3-save',status)
 });
};
function ux3Snapshot(){
 const d=state.draft,route=ux3RouteCopy(uxRoute);
 // Scope visual meter continuity by page and topic. Never use answer text or persist animation state.
 const meters=Array.from(main.querySelectorAll('.meter')).filter(e=>!e.closest('.ux2-superseded')).map(e=>({value:Number(e.getAttribute('aria-valuenow')),bar:e.querySelector('i')}));
 return {route,xp:state.xp,count:state.history.length,hint:!!d?.hint,meters};
}
function ux3Progress(previous,now){
 const r=now.route,scope=r&&['path','progress'].includes(r.view)?[r.epoch,r.view,r.topic].join(':'):null;
 const prior=scope?ux3MeterMemory.get(scope):previous?.route?.view===r?.view&&previous?.route?.topic===r?.topic?previous?.meters:null;
 if(scope){
  // Numeric prior values only, bounded to the two topics and current import epoch.
  for(const key of ux3MeterMemory.keys())if(!key.startsWith(r.epoch+':'))ux3MeterMemory.delete(key);
  ux3MeterMemory.set(scope,now.meters.map(({value})=>({value})));
 }
 if(!prior||prior.length!==now.meters.length)return;
 for(let i=0;i<now.meters.length;i++){
  const from=prior[i].value,to=now.meters[i].value;
  if(Number.isFinite(from)&&Number.isFinite(to)&&from!==to&&to>0&&now.meters[i].bar)
   ux3Animate(now.meters[i].bar,[{transform:'scaleX('+Math.max(0,from/to)+')'},{transform:'scaleX(1)'}],'progress');
 }
}
function ux3After(previous,now){
 ux3Progress(previous,now);
 if(!previous)return; // No entrance or reward celebration on first load.
 const motion=ux3Transition(previous.route,now.route);
 if(motion){
  const target=main.querySelector('.lessoncard,.result')||main.querySelector('.hero')||main.querySelector('.sectionhead');
  ux3Enter(target, motion, !!now.route?.scroll);
 }
 if(!motion&&now.hint&&!previous.hint&&now.route?.view==='lesson')ux3Reveal($('hint')?.nextElementSibling);
 // Actual new saved history only. Back/Forward, review, reload and replay XP do not re-award.
 if(storageOK&&now.route?.view==='result'&&now.count>previous.count&&result===state.history.at(-1)){
  ux3Animate(main.querySelector('.result .lumi'),[{transform:'scale(1) translateY(0)'},{transform:'scale(1.05,.96) translateY(-2px)',offset:.22},{transform:'scale(.98,1.04) translateY(-7px)',offset:.48},{transform:'scale(1) translateY(0)'}],'celebration');
  if(result.xp>0&&now.xp>previous.xp)ux3Animate(main.querySelector('.result > .metric .ux3-icon'),[{transform:'scale(.85) rotate(-9deg)'},{transform:'scale(1.12) rotate(4deg)',offset:.55},{transform:'scale(1) rotate(0)'}],'celebration');
 }
 // Correct drill feedback, only on an actual ledger increase, not retry or selecting options.
 if(storageOK&&!motion&&now.xp>previous.xp&&['lesson','drill'].includes(now.route?.view))ux3Reveal(main.querySelector('.feedback:not(.warn)'));
}
const ux3BaseRender=render;
render=()=>{
 const before=ux3Previous;
 ux3Cancel();
 ux3BaseRender();
 ux3Decorate();
 const after=ux3Snapshot();
 ux3Previous=after;
 ux3After(before,after);
};
// Native controls retain instant actions and focus; only reveal a genuinely opened panel.
document.addEventListener('click',e=>{
 const button=e.target.closest?.('button');
 if(button?.id==='p2Explain')ux3Reveal($('p2Explanation'),'sheet');
 if(button?.id==='showPacket')ux3Reveal($('packetBox'),'sheet');
});
