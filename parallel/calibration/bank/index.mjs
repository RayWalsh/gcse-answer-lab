import {analyse} from './analyse.mjs';
import {justify} from './justify.mjs';
export const criteriaOrder={analyse:['accuracy','point','context','reason','depth'],justify:['accuracy','point','context','reason','depth','judgement','tradeoff']};
const full={D:'demonstrated',P:'partial',N:'not_demonstrated',U:'uncertain'};
const make=(rows,command,tag)=>rows.map(r=>({
 id:`L8C-${tag}-${String(r.n).padStart(2,'0')}`,command,marks:command==='analyse'?6:9,questionId:r.q,category:r.cat,style:r.style,answer:r.a,
 expected:{outcome:r.outcome,criteria:Object.fromEntries(criteriaOrder[command].map((c,i)=>[c,full[r.s[i]]])),acceptableFocus:r.focus,evidence:r.ev,alternatives:r.alt,missingCriterion:r.missing,lumiFeedback:r.feedback,improvementOptional:r.opt,abstention:r.abstain}
}));
export const cases=[...make(analyse,'analyse','AN'),...make(justify,'justify','JU')];
export const PROVENANCE='Synthetic answers and expectations authored by Claude. Not learner work, not independently validated, not blind, not examiner marks.';
