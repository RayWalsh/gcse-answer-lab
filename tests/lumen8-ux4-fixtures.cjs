// Generate fictional progress through the frozen, released app scripts, never a real learner store.
const {boot}=require('./lumen8-ux4-harness.cjs');
const fs=require('node:fs'),path=require('node:path');
const live='lumen8-business-v1';
const read=p=>fs.readFileSync(path.join(__dirname,'../docs',p,'index.html'),'utf8');
function written(t,label){
 t.input('answer','Fictional '+label+' first answer: a business may attract more customers.');
 t.click('submitAnswer');t.run("state.draft.aiNotes.first='Fictional saved coaching note';save()");t.click('next');
 t.input('rewrite','Fictional '+label+' revised answer: more customers could increase revenue and help cover fixed costs.');
 t.click('checkRevision');t.click('revealModel');t.run('state.draft.firstChecks=[0];state.draft.finalChecks=[0,1]');t.click('finish');
}
function complete(t,topic,label,phase2=true){
 t.run('start(questions.find(q=>q.topic==='+JSON.stringify(topic)+'&&q.type!=="mc"),"path")');t.click('next');
 if(phase2){for(let i=0;i<3;i++){t.run('var a=P2_BY(state.draft.p2.plan[state.draft.p2.index]);state.draft.p2.records[a.id].selection=[...a.correct]');t.click('p2Check');t.click('p2Next')}}
 else{t.run('state.draft.choice=types[byQ(state.draft.q).type].correct');t.click('check');t.click('next')}
 written(t,label);
}
function makePhase2(){
 const old=read('lumen8-phase2').replace("const KEY='lumen8-business-phase2-preview-v1'","const KEY='lumen8-business-v1'");
 const bytes=Buffer.from(old);if(require('node:crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!=='7d2c4edb2bb62a99af55263bc728382e1741e6b6')throw Error('Frozen Phase 2 mismatch');
 const t=boot(new Map(),null,{html:old});
 complete(t,'t1','Topic 1.1');complete(t,'t12','Topic 1.2');complete(t,'t12','Topic 1.2 replay');
 t.run('start(questions.find(q=>q.topic==="t2"&&q.type!=="mc"),"independent")');t.input('answer','Fictional parked independent draft.');
 t.run('start(questions.find(q=>q.topic==="t3"&&q.type!=="mc"),"lab")');t.click('next');
 t.run('start(questions.find(q=>q.topic==="t4"&&q.type!=="mc"),"practice")');t.click('next');
 t.run("go('practice');p2SelectTraining('chain');state.p2.training[p2TrainingId].selection=[0];save()");
 return t.snapshot();
}
function makePhase1(){
 const t=boot(new Map(),null,{html:read('lumen8-phase1').replace("const KEY='lumen8-business-phase1-preview-v1'","const KEY='"+live+"'")});
 complete(t,'t1','Legacy Phase 1',false);
 t.run('start(questions.find(q=>q.topic==="t2"&&q.type!=="mc"),"independent")');t.input('answer','Fictional legacy unfinished answer.');
 return t.snapshot();
}
module.exports={makePhase2,makePhase1};
if(require.main===module)console.log(JSON.stringify(makePhase2(),null,2));
