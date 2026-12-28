import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {REQUIRED,COMMANDS} from '../engine/taxonomy.mjs';
import {validateEvidence,annotate} from '../engine/evidence.mjs';
import {computeMastery,newMilestones} from '../engine/mastery.mjs';
import {recommend,weakness,unseen} from '../engine/recommend.mjs';
import {buildSession} from '../engine/session.mjs';
import {presentFeedback} from '../engine/present.mjs';
import {createStore,legacyActivity,P4_KEY,emptyState} from '../engine/storage.mjs';
import {createMockExaminer,toEvidence} from '../engine/adapters/mock.mjs';
import {fromPhase3b,liveExaminer} from '../engine/adapters/phase3b.mjs';
import {cases} from '../calibration/bank/index.mjs';
import {oracle,respond,benchCase} from '../calibration/oracle.mjs';
import {phase3b} from '../phase3b-pin.mjs';

let n=0;
function ev({command='explain',q,at='2026-01-01',support='independent',result='success',topic='1.1',gap,status='assessed',activity='written'}={}){
 const need=REQUIRED[command];
 let criteria=Object.fromEntries(need.map(c=>[c,'demonstrated']));
 if(result==='miss')criteria[gap||need.at(-1)]='not_demonstrated';
 if(result==='partial')criteria[gap||need.at(-1)]='partial';
 if(result==='uncertain')criteria=Object.fromEntries(need.map(c=>[c,'uncertain']));
 if(status!=='assessed'||activity==='drill')criteria=null;
 n++;const drill=activity==='drill';
 return {id:'e'+n,at,source:'mock',profile:'t',validated:false,questionId:q||'q'+n,topic,command:drill?null:command,support,status,activity,criteria,...(drill?{skill:'depth'}:{})};
}
const stage=(records,c='explain')=>computeMastery(records).command[c].stage;
const catalogue={
 questions:COMMANDS.flatMap(c=>['1.1','1.2'].flatMap(t=>[1,2,3,4,5,6].map(i=>({id:`${c}-${t}-${i}`,command:c,topic:t})))),
 drills:['knowledge','application','reasoning','depth','judgement'].map(s=>({id:'d-'+s,skill:s})),
 missions:[{id:'m1',topic:'1.1',done:true},{id:'m2',topic:'1.1',done:false}]
};

test('evidence schema rejects answer text, bad criteria and unassessed criteria',()=>{
 assert.deepEqual(validateEvidence(ev()),[]);
 assert.ok(validateEvidence({...ev(),answer:'secret'}).length);
 assert.ok(validateEvidence({...ev(),criteria:{point:'demonstrated'}}).length);
 assert.ok(validateEvidence({...ev({status:'abstained'}),criteria:{}}).length);
});
test('progression: not assessed, learning, developing, independent, consistent',()=>{
 assert.equal(stage([]),'not_assessed');
 assert.equal(stage([ev({result:'partial'})]),'learning');
 assert.equal(stage([ev()]),'developing');
 assert.equal(stage([ev(),ev()]),'independent');
 const four=[ev({at:'2026-01-01'}),ev({at:'2026-01-02'}),ev({at:'2026-01-05',topic:'1.2'}),ev({at:'2026-01-09',topic:'1.2'})];
 assert.equal(stage(four),'consistent');
});
test('consistent needs both topics and a week between first and latest success',()=>{
 assert.equal(stage([1,2,3,4].map(d=>ev({at:`2026-01-0${d}`}))),'independent');
 assert.equal(stage([1,2,3,4].map(d=>ev({at:`2026-01-0${d}`,topic:d>2?'1.2':'1.1'}))),'independent');
});
test('repeating a question cannot manufacture independence',()=>{
 const same=[ev({q:'x'}),ev({q:'x',at:'2026-01-02'}),ev({q:'x',at:'2026-01-03'})];
 assert.equal(stage(same),'developing');
 assert.equal(annotate(same).filter(r=>r.transfer).length,1);
 // drilled or assisted first meeting also disqualifies a later unaided answer
 assert.equal(annotate([ev({q:'y',activity:'drill',support:'guided'}),ev({q:'y',at:'2026-01-02'})])[1].transfer,false);
});
test('assisted success alone never exceeds developing',()=>{
 const help=[1,2,3,4,5,6].map(i=>ev({support:'assisted',at:`2026-01-1${i}`,topic:i%2?'1.1':'1.2'}));
 assert.equal(stage(help),'developing');
 assert.equal(computeMastery(help).transfer.attempts,0);
});
test('drills, abstentions, uncertainty and duplicates do not raise mastery',()=>{
 const drilled=computeMastery([1,2,3,4,5].map(()=>ev({activity:'drill',support:'guided'})));
 assert.equal(drilled.skill.depth.stage,'learning');
 assert.equal(drilled.skill.reasoning.stage,'not_assessed');
 assert.ok(Object.values(drilled.command).every(c=>c.stage==='not_assessed'));
 assert.equal(stage([ev({status:'abstained'}),ev({result:'uncertain'})]),'not_assessed');
 const one=ev();assert.equal(stage([one,{...one},{...one}]),'developing');
});
test('one slip holds the level; two misses lower one level and flag refresh',()=>{
 const base=[ev({at:'2026-01-01'}),ev({at:'2026-01-02'})];
 const slip=computeMastery([...base,ev({at:'2026-01-03',result:'miss'})]).command.explain;
 assert.equal(slip.stage,'independent');assert.equal(slip.mixed,true);assert.equal(slip.refresh,false);
 const two=computeMastery([...base,ev({at:'2026-01-03',result:'miss'}),ev({at:'2026-01-04',result:'miss'})]).command.explain;
 assert.equal(two.stage,'developing');assert.equal(two.refresh,true);
});
test('unvalidated evidence marks every derived stage provisional',()=>{
 assert.equal(computeMastery([ev()]).command.explain.provisional,true);
 assert.equal(computeMastery([{...ev(),validated:true}]).command.explain.provisional,false);
});
test('milestones are awarded once, including after losing and regaining a stage',()=>{
 const up=[ev({at:'2026-01-01'}),ev({at:'2026-01-02'})];
 const first=newMilestones(computeMastery(up),[]);
 assert.ok(first.includes('command:explain:independent'));
 assert.deepEqual(newMilestones(computeMastery(up),first),[]);
 const down=[...up,ev({at:'2026-01-03',result:'miss'}),ev({at:'2026-01-04',result:'miss'})];
 assert.deepEqual(newMilestones(computeMastery(down),first),[]);
 assert.deepEqual(newMilestones(computeMastery([...down,ev({at:'2026-01-05'})]),first),[]);
});
test('insufficient evidence: one starter, no weakness claimed',()=>{
 const r=recommend({records:[],catalogue,today:'2026-02-01'});
 assert.deepEqual(r.items.map(i=>i.rule),['starter']);
 assert.equal(buildSession({records:[],catalogue,today:'2026-02-01'}).enoughEvidence,false);
});
test('recurring weakness selects a matching drill; a fixed one does not',()=>{
 const weak=[ev({command:'analyse',result:'partial',gap:'context'}),ev({command:'analyse',result:'partial',gap:'context',at:'2026-01-02'})];
 assert.equal(weakness(annotate(weak)).key,'application');
 assert.equal(recommend({records:weak,catalogue,today:'2026-01-03'}).items[0].drillId,'d-application');
 assert.equal(weakness(annotate([...weak,ev({command:'analyse',at:'2026-01-03'})])),null);
});
test('challenges are always unseen, preferring the current topic',()=>{
 const records=[ev({command:'outline',q:'outline-1.1-1'})];
 const r=recommend({records,catalogue,today:'2026-01-02'});
 for(const i of r.items.filter(i=>i.type==='challenge')){assert.notEqual(i.questionId,'outline-1.1-1');assert.match(i.questionId,/1\.1/);}
 assert.equal(unseen({questions:[{id:'z',command:'outline',topic:'1.1'}]},[{questionId:'z'}],'outline','1.1'),null);
});
test('two unaided misses: an easy win comes first and no harder command word',()=>{
 const records=[ev({command:'outline'}),ev({command:'outline',at:'2026-01-02'}),ev({command:'explain',result:'miss',at:'2026-01-03'}),ev({command:'explain',result:'miss',at:'2026-01-04'})];
 const r=recommend({records,catalogue,today:'2026-01-05'});
 assert.equal(r.items[0].rule,'confidence');
 assert.ok(!r.items.some(i=>i.command==='analyse'||i.command==='justify'));
});
test('when struggling, the easier answer and the refresh come before spaced practice',()=>{
 const records=[ev({command:'outline'}),ev({command:'outline',at:'2026-01-02'}),ev({command:'explain',result:'miss',at:'2026-01-30'}),ev({command:'explain',result:'miss',at:'2026-01-31'})];
 const rules=recommend({records,catalogue,today:'2026-02-01'}).items.map(i=>i.rule);
 assert.deepEqual(rules.slice(0,2),['confidence','confidence']);assert.ok(!rules.includes('prove'));
});
test('spaced reinforcement waits 14 days; secure skills are not repeated before then',()=>{
 const records=[ev({command:'outline'}),ev({command:'outline',at:'2026-01-02'})];
 assert.ok(!recommend({records,catalogue,today:'2026-01-10'}).items.some(i=>i.command==='outline'));
 assert.ok(recommend({records,catalogue,today:'2026-01-16'}).items.some(i=>i.rule==='spaced'));
});
test('unfinished work first; abstention explained without blame',()=>{
 const r=recommend({records:[ev({status:'abstained'})],catalogue,today:'2026-01-02',unfinished:{questionId:'explain-1.1-2'}});
 assert.equal(r.items[0].rule,'resume');
 assert.match(r.items.find(i=>i.rule==='uncertain').why,/not a mark against you/);
});
test('session is at most three steps and every item explains itself',()=>{
 const records=[ev({command:'analyse',result:'partial',gap:'depth'}),ev({command:'analyse',result:'partial',gap:'depth',at:'2026-01-02'})];
 const s=buildSession({records,catalogue,today:'2026-01-03'});
 assert.ok(s.steps.length>=1&&s.steps.length<=3);
 for(const i of s.items)assert.ok(i.title&&i.why&&i.rule);
});
test('session puts unfinished work before the drill',()=>{
 const records=[ev({command:'analyse',result:'partial',gap:'depth'}),ev({command:'analyse',result:'partial',gap:'depth',at:'2026-01-02'})];
 const s=buildSession({records,catalogue,today:'2026-01-03',unfinished:{questionId:'analyse-1.1-6'}});
 assert.equal(s.steps[0].type,'resume');assert.equal(s.steps[1].type,'drill');assert.ok(s.steps.length<=3);
});
test('recommendations are deterministic and do not mutate input',()=>{
 const records=[ev({command:'outline'})],copy=structuredClone(records),input={records,catalogue,today:'2026-01-09'};
 assert.deepEqual(recommend(input),recommend(input));assert.deepEqual(records,copy);
});
test('feedback: celebrate when sufficient, one gap otherwise, never block moving on',()=>{
 assert.equal(presentFeedback(ev({command:'justify'})).kind,'sufficient');
 assert.equal(presentFeedback(ev({command:'justify'})).next,null);
 const one=presentFeedback(ev({command:'justify',result:'partial',gap:'tradeoff'}));
 assert.equal(one.gap,'tradeoff');assert.equal(one.canMoveOn,true);
 assert.equal(presentFeedback(ev({status:'abstained'})).kind,'uncertain');
 assert.equal(presentFeedback(ev({result:'uncertain'})).kind,'uncertain');
});
test('mock examiner only knows authored answers; other text abstains',()=>{
 const m=createMockExaminer([{questionId:'q',answer:'a',criteria:{point:'demonstrated'}}]);
 assert.equal(m.assess({questionId:'q',answer:'a'}).status,'assessed');
 assert.equal(m.assess({questionId:'q',answer:'something else'}).status,'abstained');
 assert.equal(m.validated,false);
});
test('Phase 3B adapter consumes real v3.2 output and drops all text',async()=>{
 const p=await phase3b();
 for(const c of cases){
  const result=p.v32.interpretSemantic32(respond(oracle(c,p).transport),benchCase(c,p));
  const e=fromPhase3b(result,{id:c.id,at:'2026-01-01',questionId:c.questionId,topic:'1.1',command:c.command,support:'independent'});
  assert.equal(e.status,'assessed',c.id);assert.deepEqual(validateEvidence(e),[],c.id);
  assert.deepEqual(e.criteria,c.expected.criteria,c.id);
  assert.ok(!JSON.stringify(e).includes(c.expected.evidence[0]),c.id);
 }
});
test('Phase 3B adapter consumes captured synthetic Azure v3.2 records',async()=>{
 const p=await phase3b();
 const rows=fs.readFileSync(path.join(p.dir,'assessments/phase3b/v32-gateway-2026-12-28.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
 let assessed=0;
 for(const row of rows){
  const r=row.result||row,c=p.bank.find(b=>b.id===r.fixtureId);
  const q=p.questions.find(q=>q.id===c.questionId);
  const e=fromPhase3b(r,{id:r.fixtureId,at:'2026-12-28',questionId:q.id,topic:'1.1',command:q.type,support:'independent'});
  assert.deepEqual(validateEvidence(e),[],r.fixtureId);if(e.status==='assessed')assessed++;
 }
 assert.equal(assessed,rows.length);assert.equal(rows.length,8);
});
test('Phase 3B adapter fails closed; no live examiner is connected',async()=>{
 const ctx={id:'i',at:'2026-01-01',questionId:'q',topic:'1.1',command:'analyse',support:'independent'};
 assert.equal(fromPhase3b(null,ctx).status,'unavailable');
 assert.equal(fromPhase3b({valid:false},ctx).status,'abstained');
 assert.equal(fromPhase3b({valid:true,assessment:{current:{point:{status:'demonstrated'}}}},ctx).status,'abstained');
 await assert.rejects(liveExaminer.assess());
});
test('storage isolation: only its own key, and corrupt data is never overwritten',()=>{
 const data=new Map([['lumen8-business-v1','LIVE']]),touched=new Set();
 const storage={getItem:k=>(touched.add(k),data.get(k)??null),setItem:(k,v)=>{touched.add(k);data.set(k,v)},removeItem:k=>{touched.add(k);data.delete(k)}};
 assert.throws(()=>createStore(storage,'lumen8-business-v1'),/Refusing/);
 const s=createStore(storage);s.save({...s.load(),records:[ev()]});s.clear();
 assert.deepEqual([...touched],[P4_KEY]);assert.equal(data.get('lumen8-business-v1'),'LIVE');
 data.set(P4_KEY,'{broken');const t=createStore(storage);t.load();
 assert.equal(t.save(emptyState()),false);assert.equal(data.get(P4_KEY),'{broken');
});
test('existing-app compatibility: legacy history is activity only, never mastery',()=>{
 const legacy=JSON.parse(fs.readFileSync(new URL('../../fixtures/lumen8-ux4-phase2-synthetic.json',import.meta.url)));
 const before=JSON.stringify(legacy),a=legacyActivity(legacy);
 assert.equal(a.answersWritten,legacy.history.length);assert.equal(a.xp,legacy.xp);
 assert.deepEqual(a.masteryEvidence,[]);
 assert.ok(!JSON.stringify(a).includes('Fictional'));
 assert.equal(JSON.stringify(legacy),before);
 assert.equal(computeMastery(a.masteryEvidence).command.explain.stage,'not_assessed');
});
