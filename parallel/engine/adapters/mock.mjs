// Mock examiner: replays authored criterion states for known fictional answers.
// It never reads free text, so anything else is honestly "abstained".
export function createMockExaminer(samples){
 const byText=new Map(samples.map(s=>[s.questionId+'\n'+s.answer,s]));
 return {name:'mock',validated:false,profile:'mock-1',
  assess({questionId,answer}){
   const s=byText.get(questionId+'\n'+answer);
   return s?{status:'assessed',criteria:{...s.criteria}}:{status:'abstained',criteria:null};
  }};
}
export function toEvidence(examiner,result,context){
 const {id,at,questionId,topic,command,support}=context;
 return {id,at,questionId,topic,command,support,activity:'written',source:examiner.name,profile:examiner.profile,validated:examiner.validated,status:result.status,criteria:result.criteria};
}
