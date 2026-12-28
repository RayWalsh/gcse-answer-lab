// Release safeguards: retain the exact saved payload until an explicit, successful replacement.
const UX4_MODE=['path','lab','practice','independent'];
const ux4Plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const ux4Optional=(o,k,ok)=>!(k in o)||ok(o[k]);
const ux4Checks=(list,q)=>Array.isArray(list)&&list.every(i=>Number.isInteger(i)&&i>=0&&i<q.points.length);
const ux4Written=o=>ux4Plain(o)&&ux4Optional(o,'rounds',a=>Array.isArray(a)&&a.every(r=>ux4Plain(r)&&typeof r.answer==='string'))&&ux4Optional(o,'aiNotes',n=>ux4Plain(n)&&Object.values(n).every(v=>typeof v==='string'))&&ux4Optional(o,'modelRevealed',v=>typeof v==='boolean');
const ux4DraftValid=validDraft,ux4BackupValid=validBackup;
validDraft=d=>ux4Plain(d)&&ux4DraftValid(d)&&ux4Written(d)&&ux4Checks(d.firstChecks,byQ(d.q))&&ux4Checks(d.finalChecks,byQ(d.q))&&(!d.p2||(d.p2.plan.every(id=>Object.hasOwn(d.p2.records,id))&&(d.step!==1||d.p2.index<d.p2.plan.length)));
validBackup=x=>{
 try{return ux4Plain(x)&&ux4Plain(x.completed)&&ux4Plain(x.dates)&&ux4BackupValid(x)&&x.history.every(h=>{
   const q=byQ(h.q);
   return ux4Written(h)&&q.type!=='mc'&&q.topic===h.topic&&Number.isInteger(h.total)&&h.total>0&&ux4Checks(h.firstChecks,q)&&ux4Checks(h.finalChecks,q)&&ux4Optional(h,'mode',m=>UX4_MODE.includes(m))&&ux4Optional(h,'p2',p=>ux4Plain(p)&&typeof p.fresh==='boolean'&&Array.isArray(p.drills)&&p.drills.every(id=>P2_BY(id))&&(!p.milestone||[3,6,12,22].includes(p.milestone))&&(!p.transferFrom||byQ(p.transferFrom)));
 })}catch{return false}
};
function ux4Conflict(){storageOK=false;updateSaveStatus();notify('Progress changed in another tab or storage is unavailable. Export your current work, then close other tabs and reload.');return false}
function ux4ReadForRestore(){try{const before=localStorage.getItem(KEY);if(before===lastSaved)return {before}}catch{}ux4Conflict();return null}
function ux4Restore(x,token,fictional=false){
 if(!token||!validBackup(x)){notify('This backup could not be imported. Existing progress was not replaced.');return false}
 const next=normalise(x),raw=JSON.stringify(next);
 if(!confirm(fictional?'Replace only this preview’s test progress with fictional example answers?':'Replace the current progress with this backup? Export your current progress first if you need to keep it.'))return false;
 try{
   if(token.before!==lastSaved||localStorage.getItem(KEY)!==token.before)return ux4Conflict();
   localStorage.setItem(KEY,raw);
 }catch{return ux4Conflict()}
 state=next;lastSaved=raw;readFailed=false;storageOK=true;result=null;
 uxPrefs.epoch++;uxPrefs.scroll={};uxFilters={topic:'all',type:'all',status:'all',question:''};
 uxNavigate(uxHome('progress'),{replace:true,pop:true});notify(fictional?'Fictional test progress loaded':'Progress restored');return true;
}
async function ux4ImportFile(e){
 const file=e.target.files[0];if(!file)return;
 const token=ux4ReadForRestore();if(!token)return;
 try{const x=JSON.parse(await file.text());ux4Restore(x,token)}
 catch{notify('This backup could not be imported. Existing progress was not replaced.')}
 finally{e.target.value=''}
}
function ux4RawExport(){
 if(!readFailed||typeof lastSaved!=='string')return;
 const blob=new Blob([lastSaved],{type:'text/plain'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lumen8-unreadable-progress.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500)
}
const ux4BaseProgress=progress;
progress=()=>{
 ux4BaseProgress();$('file').onchange=ux4ImportFile;
 if(readFailed&&typeof lastSaved==='string'){
   const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h2>Recover unreadable progress</h2><p>The saved data could not be opened. It has not been overwritten. Download the original data before importing a verified backup.</p><button class="ghost" id="ux4Raw">Download original saved data</button>';main.append(panel);act('ux4Raw',ux4RawExport)
 }
 if(PREVIEW&&KEY==='lumen8-business-ux4-preview-v1'){
   const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h2>iPhone test examples</h2><p>Load fictional completed answers in Topics 1.1 and 1.2, repeat attempts and unfinished activities. This replaces only this preview’s test progress. Do not import real learner data.</p><button class="ghost" id="ux4Sample">Load fictional test progress</button>';const heading=main.querySelector('.sectionhead');if(heading)heading.after(panel);else main.append(panel);act('ux4Sample',()=>{const token=ux4ReadForRestore();if(token)ux4Restore(JSON.parse(JSON.stringify(UX4_SAMPLE)),token,true)})
 }
};
// Keep the legacy completion gate as strict as Phase 2; a historical screen cannot finish a draft.
const ux4BaseFinish=finish;
finish=()=>{const d=state.draft;if(page!=='lesson'||!d||d.step!==5||!d.modelRevealed||!uxSameMark(uxRoute.mark,uxMark(d))||d.answer.trim().length<3)return;return ux4BaseFinish()};
