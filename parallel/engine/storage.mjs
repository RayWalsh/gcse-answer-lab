// Local-first store with a hard guard: this prototype may only ever touch its own key.
import {validateEvidence} from './evidence.mjs';
export const P4_KEY='lumen8-p4lab-v1';
export const emptyState=()=>({version:1,records:[],ledger:[],unfinished:null});
export function createStore(storage,key=P4_KEY){
 if(key!==P4_KEY)throw Error('Refusing to use a key other than '+P4_KEY);
 let ok=true,lastRaw=null;
 return {
  load(){
   try{lastRaw=storage.getItem(P4_KEY);if(lastRaw===null)return emptyState();
    const s=JSON.parse(lastRaw);
    if(s?.version!==1||!Array.isArray(s.records)||!Array.isArray(s.ledger)||s.records.some(r=>validateEvidence(r).length))throw Error('invalid');
    return s;
   }catch{ok=false;return emptyState();} // never overwrite something we cannot read
  },
  save(state){if(!ok)return false;try{storage.setItem(P4_KEY,JSON.stringify(state));return true;}catch{return false;}},
  clear(){try{storage.removeItem(P4_KEY);ok=true;return true;}catch{return false;}}
 };
}
// Legacy progress (current app) has no semantic assessment. It is activity, never mastery.
// Takes an already-parsed copy; reads no storage and returns no answer text.
export function legacyActivity(progress){
 const history=Array.isArray(progress?.history)?progress.history:[];
 return {answersWritten:history.length,revisions:history.filter(h=>h.rewrite&&h.rewrite!==h.answer).length,
  questionsMet:[...new Set(history.map(h=>h.q).filter(Boolean))],missionsCompleted:Object.keys(progress?.completed||{}).length,
  xp:Number.isFinite(progress?.xp)?progress.xp:0,masteryEvidence:[]};
}
