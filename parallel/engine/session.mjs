// A short daily session: at most one drill, one written answer, one unseen challenge.
import {recommend} from './recommend.mjs';
export function buildSession(input){
 const r=recommend(input);
 const drill=r.items.find(i=>i.type==='drill');
 const written=r.items.filter(i=>i.type==='resume'||i.type==='challenge');
 const resume=written.find(i=>i.type==='resume');
 // Unfinished work always comes first, then the targeted drill, then unseen writing.
 const steps=[resume,drill,...written.filter(i=>i!==resume).slice(0,resume?1:2)].filter(Boolean);
 return {steps,enoughEvidence:r.mastery.records.some(x=>x.status==='assessed'&&x.activity==='written'),syllabus:r.syllabus,mastery:r.mastery,items:r.items};
}
