// Turns an authored expectation into the v3.2 transport shape, i.e. "what if the model
// judged every criterion exactly as authored". Used to test the contract and renderer
// offline. It says NOTHING about what the Azure model would actually return.
export function benchCase(c,p){
 const q=p.questions.find(q=>q.id===c.questionId);
 const {id,type,marks,prompt,context,options}=q;
 return {id:c.id,questionId:c.questionId,category:c.category,answer:c.answer,priorId:null,question:{id,type,marks,prompt,context,options}};
}
export function oracle(c,p){
 const bc=benchCase(c,p),task=p.v32.semanticTask32(bc);
 const ids=c.expected.evidence.map(e=>task.answer.find(s=>s.text.includes(e))?.id).filter(Boolean);
 const current={};
 for(const [criterion,status] of Object.entries(c.expected.criteria)){
  const needs=status==='demonstrated'||status==='partial'||(criterion==='accuracy'&&status==='not_demonstrated');
  current[criterion]={status,evidenceKey:needs?[...new Set(ids)].slice(0,3).join('+'):'none'};
 }
 return {bc,task,transport:{current,previous:null}};
}
export const respond=(transport,extra={})=>({model:'offline-oracle',choices:[{finish_reason:'stop',message:{content:JSON.stringify(transport)}}],...extra});
