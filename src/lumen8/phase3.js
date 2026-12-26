// Phase 3 local review: retrieval cues and specific questions, not semantic marking.
// Preserve all Phase 2 draft fields and reward rules. No network or external inference.
const p3Norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/\.(?!\d)/g,' ').replace(/[^\p{L}\p{N}£%.]+/gu,' ').trim().replace(/\s+/g,' ');
const p3Words=s=>p3Norm(s).split(/\s+/).filter(Boolean);
const p3Unique=a=>[...new Set(a)];
function p3Matches(text,phrases){
 const normalized=' '+p3Norm(text)+' ';
 return p3Unique(phrases.filter(p=>normalized.includes(' '+p3Norm(p)+' ')));
}
function p3QuestionCopy(q,a){const n=p3Norm(a),question=p3Norm(q.prompt).replace(/^(explain|outline|analyse|justify)\s+/,'');return n===question||n===p3Norm(q.prompt)||n.startsWith(question+' ')&&p3Words(n).length<=p3Words(question).length+3}
function p3Repeat(a){const clauses=a.split(/[.!?;\n]+/).map(p3Norm).filter(x=>p3Words(x).length>=4);return new Set(clauses).size<clauses.length}
function p3Claim(a){const s=p3Norm(a);return /\b(?:guarantees?|always|definitely|automatically)\b.{0,35}\b(?:profits?|success|sales|revenue|failure)\b/.test(s)&&! /\b(?:not|never|cannot|doesnt|wont)\b.{0,16}\b(?:guarantee|always|definitely|automatically)\b/.test(s)}
// Explicit misconception wording triggers a check, never an automatic incorrect grade.
// Conservative narrow patterns; general business understanding still requires human review.
function p3Misconception(q,a){
 const s=p3Norm(a);
 if(/\b(?:not|never|cannot|isnt|doesnt)\b/.test(s))return null;
 if(['ex9','ex10','ex11','ex25','ol9','ol11','an9','an10'].includes(q.id)&&/\badded value (?:is|equals|means) (?:the )?profit\b/.test(s))return 'How is added value different from profit? Compare selling price and bought-in input cost.';
 if(['ex24','ex22','an12','an22','ju22'].includes(q.id)&&/\b(?:revenue (?:is|equals|means) profit|profit (?:is|equals|means) revenue)\b/.test(s))return 'How does revenue differ from profit? What happens to costs?';
 if(['ex16','ol16','an16'].includes(q.id)&&/\bsecondary research (?:is|means) (?:new|first hand|firsthand|collecting new)\b/.test(s))return 'Is secondary information collected first-hand or already available? Check your definition.';
 if(['ex17','ex29','ol17'].includes(q.id)&&/\bqualitative (?:data|research) (?:is|means) (?:numbers|numerical|percentages)\b/.test(s))return 'Does this data describe opinions and reasons or numerical results? Check the distinction.';
 if(['ex20','ol20','an20','ju20'].includes(q.id)&&/\b(?:gap|empty position).{0,25}\b(?:proves|guarantees) (?:customer )?demand\b/.test(s))return 'Does an empty position prove customers will buy? What evidence is still needed?';
 return null;
}
function p3Review(q,answer){
 const r=P3_RUBRICS[q.id];if(!r)return {criteria:[],observed:[],focus:{id:'point',name:'Check your answer',prompt:'Does your answer directly address the question?',check:'Check the question wording.',hints:[]},wordCount:p3Words(answer).length};
 const a=String(answer||'').trim(),copy=p3QuestionCopy(q,a),repeat=p3Repeat(a),claim=p3Claim(a),misconception=p3Misconception(q,a);
 // Search only for the authored phrase family. Absence explicitly means uncertainty, not wrong.
 const p=p3Matches(a,r.point),reason=p3Matches(a,r.reason).filter(v=>!p.includes(v)),development=p3Matches(a,r.development).filter(v=>!p.includes(v)&&!reason.includes(v));
 const context=p3Matches(a,r.context).filter(v=>!p3Matches(q.prompt,[v]).length);
 const decision=q.type==='justify'?p3Matches(a,q.options||[]):[];
 const decisionCue=q.type==='justify'&&/\b(?:i would|i recommend|i choose|should choose|should prioritise|prefer|my choice|recommend|better option)\b/i.test(a);
 const condition=q.type==='justify'&&/\b(?:if|unless|depends on|provided that|however|although|but|only when|whereas)\b/i.test(a);
 const criteria=[];
 function add(id,name,clues,prompt,check,hint1,hint2){
   const found=clues.length>0&&!copy&&!claim&&!misconception;criteria.push({id,name,present:false,status:found?'wording clue':'self-check',clues:found?clues:[],observed:found?'Possible wording clue: “'+clues[0]+'”. This does not establish credit.':'No reliable local evidence judgement for this requirement.',prompt,check,hints:[hint1,hint2]});
 }
 add('point',q.type==='justify'?'Relevant choice and reason':'Relevant point',p,r.question,'Does your claim answer this exact question accurately?', 'Read the specific demand in the question, not just the topic.',r.hint);
 if(q.context)add('context','Relevant case application',context,'Which detail from this case makes your reasoning specifically relevant to this business?','Have you used the detail as part of the reasoning rather than just named the firm or repeated the question?','Return to the case and choose a detail that matters to your point.',r.hint);
 add('reason',q.type==='outline'?'Linked development':r.demand==='process'?'How the process works':'Linked reasoning',reason,q.id==='ex1'?'How does your chosen technology change who a business can reach or what it can deliver?':r.hint,'Does your next idea explain how or why the first claim works?', 'Identify the cause and its direct effect. Say how they connect.',r.hint);
 if(q.type!=='outline')add('development',r.demand==='process'?'Further development of the method':'Further developed reasoning',development,r.demand==='process'?'What further step explains how this method works for the business?':q.context?'What happens next for this business as a result of the effect you described?':'What happens next as a result of the effect you described, and why does it matter?','Does this add a new, relevant development rather than repeat the point or force a generic profit outcome?','Read the first idea and the next idea. What logically follows?',r.hint);
 if(q.type==='analyse')add('depth','Depth of contextual analysis',[], 'Can you extend one chain of reasoning, or develop a second relevant impact using the case?', 'Is the reasoning detailed, logical and specific throughout?', 'Focus on one or two impacts, not a long list.',r.hint);
 if(q.type==='justify'){
   add('choice','Supported judgement',decisionCue&&decision.length?decision:[],'Which of the available options do you recommend for this business, and why is that choice suitable?', 'Does your recommendation follow from your reasons and the case?','Choose either option; both may be defensible.',r.question);
   add('tradeoff','Evaluative judgement',condition?['conditional or contrast wording']:[],r.hint,'Does the condition or limitation matter to this business, and have you weighed its significance?','Consider a limitation, competing priority or circumstance that could affect your decision.',r.hint);
 }
 let focus,observation;
 if(copy){focus={...criteria[0],name:'Answer instead of repeating',prompt:'What specific idea answers the question? Try stating it in your own words.'};observation='Your wording appears to repeat the question. A repeated question is not a developed answer.'}
 else if(misconception){focus={...criteria[0],name:'Check this business concept',prompt:misconception};observation='I found wording that may reflect a misconception. Check the meaning before developing your answer.'}
 else if(claim){focus={...criteria[0],name:'Check the certainty of your claim',prompt:'Is this outcome guaranteed, or does it depend on something? Explain the conditions for your claim.'};observation='I noticed wording that suggests a certain outcome. Check whether the business result is actually guaranteed.'}
 else if(repeat){focus={...criteria.find(c=>c.id==='development')||criteria.find(c=>c.id==='reason'),id:'development',name:'Add a new idea',prompt:'I found a repeated sentence. What new development could you add instead?'};observation='A sentence appears more than once. Repetition alone does not develop your answer.'}
 else {
   const point=criteria[0],ctx=criteria.find(c=>c.id==='context'),link=criteria.find(c=>c.id==='reason'),dev=criteria.find(c=>c.id==='development'),choice=criteria.find(c=>c.id==='choice'),trade=criteria.find(c=>c.id==='tradeoff');
   focus=!p.length?point:ctx&&!context.length?ctx:!reason.length?link:dev&&!development.length?dev:choice&&!decisionCue?choice:trade&&!condition?trade:null;
   if(!focus){focus={...(q.type==='justify'?trade:q.type==='analyse'?criteria.find(c=>c.id==='depth'):dev||link),name:'Check your reasoning',prompt:q.type==='justify'?r.hint:q.type==='analyse'?'Check whether your case detail supports each impact and whether each link adds something new.':'Read each idea back. Does it add a distinct, accurate development that directly answers the question?'};}
   observation=p.length?'I noticed the wording “'+p[0]+'”. Check that it is used accurately and directly answers the question.':'You have attempted the question. I cannot reliably confirm a valid point from wording alone; other approaches may be correct.';
 }
 // No criterion is marked "met". Cue detection is a navigation aid only.
 return {criteria,focus,observed:criteria.filter(c=>c.status==='wording clue'),observation,wordCount:p3Words(a).length};
}
coachReview=p3Review;
const p3OriginalPacket=examinerPacket;
examinerPacket=(q,attempt,previous='')=>{
 const r=P3_RUBRICS[q.id],base=p3OriginalPacket(q,attempt,previous);
 return base.replace('Outline 2: one relevant point applied to case.','Outline 2: a relevant point, linked development and contextual application; business name alone is not application.').replace('Justify 9: reasoned supported choice, context and relevant trade-off/condition;','Justify 9: reasoned supported choice, integrated context, developed analysis and evaluation; one option may be considered thoroughly;').replace('Explain 3 marks: look for one valid point and developed explanation, not three disconnected points.','Explain 3 marks: one valid point and two distinct developments; no case application required; process questions explain how the method works rather than forcing profit.')+'\n\nQUESTION DEMAND: '+r.demand+' · '+r.ao+'. Do not treat illustrative wording cues as a whitelist or calculate marks.';
};
// Update answer-goal-first teaching, not question content or drill scenarios.
const p3ProcessGoal={title:'Build a developed explanation',aim:'Your aim is to explain one relevant way or method and develop how it works.',steps:[['Point','Identify a relevant way or method.'],['Because / how','Explain how the method works.'],['Further development','Develop the process or relevant consequence. Do not force a generic profit claim.']],reminder:'Point → How it works → Further development'};
P2_GOALS.outline={title:'Make a point and apply it',aim:'Your aim is to give one correct point, develop it and use a relevant case detail.',steps:[['Point','Make a relevant point that answers the question.'],['Develop','Add a linked explanation or effect.'],['Apply','Integrate a specific relevant detail from the case.']],reminder:'Point → Linked development → Case application'};
P2_GOALS.justify={title:'Support your decision',aim:'Your aim is to support a suitable option with contextual analysis and a justified judgement.',steps:[['Choose','Choose an option to develop; either can be valid.'],['Develop','Explain why it suits this business with connected reasoning.'],['Evaluate','Weigh a relevant limitation, condition or competing priority.'],['Justify','Explain why the decision fits the business. You need not discuss both options.']],reminder:'Choose → Develop → Evaluate → Justify'};
// Keep drill IDs, choices indices and reward records intact; refine the Outline teaching text.
const p3OutlineDrill=P2_BY('command-2');
p3OutlineDrill.choices[0]='Give one benefit, develop it and apply it to the demand for waterproof shoes.';
p3OutlineDrill.why='Outline requires a valid point, linked development and relevant case application. Merely naming a case detail is not enough.';
types.outline.how='Make one valid point, develop it and apply it to the case.';types.outline.task='Point → Linked development → Case application';types.outline.options[1]='Make a relevant point, develop it and apply it to the case.';
types.justify.how='Support either option with contextual analysis and weigh its suitability. Both options are not compulsory.';types.justify.task='Choose → Develop → Evaluate → Justify';
const p3IntroBase=p2Intro,p3WritingBase=p2WritingAim;
function p3GoalWrap(fn,q,...args){const old=P2_GOALS.explain;if(P3_RUBRICS[q.id]?.demand==='process')P2_GOALS.explain=p3ProcessGoal;try{return fn(q,...args)}finally{P2_GOALS.explain=old}}
p2Intro=(q,u,t)=>p3GoalWrap(p3IntroBase,q,u,t);
p2WritingAim=q=>p3GoalWrap(p3WritingBase,q);
// Additive optional hint history; never populate or save on initial load.
const p3PreviousValidDraft=validDraft;
validDraft=d=>p3PreviousValidDraft(d)&&(!('p3Hints'in d)||p2Plain(d.p3Hints)&&Object.entries(d.p3Hints).every(([k,v])=>/^(first|round[1-9]\d*)$/.test(k)&&Number.isInteger(v)&&v>=0&&v<=2));
function p3HintCount(d,key){return d.p3Hints?.[key]||0}
function p3Hints(q,d,attempt,key,button=true){const focus=p3Review(q,attempt).focus,n=p3HintCount(d,key);return '<div class="p3-hints">'+(button?'<button class="ghost" id="p3Hint" aria-controls="p3HintList" '+(n>=2?'disabled':'')+'>'+(n===0?'I need a hint':n===1?'I need another hint':'Both hints shown')+'</button>':'')+'<div id="p3HintList" aria-live="polite">'+focus.hints.slice(0,n).map((h,i)=>'<div class="p3-hint"><strong>Hint '+(i+1)+'</strong><p>'+esc(h)+'</p></div>').join('')+'</div></div>'}
const p3LegacyCoachMarkup=coachMarkup,p3LegacyBind=bindCoach,p3LegacyReflection=finalReflection;
function p3Evidence(c){return '<div class="p3-evidence">'+c.criteria.map(a=>'<div class="p3-criterion"><div><strong>'+esc(a.name)+'</strong><p>'+esc(a.observed)+'</p><p>'+esc(a.check)+'</p></div><span class="p3-chip '+(a.status==='wording clue'?'cue':'')+'">'+esc(a.status==='wording clue'?'Wording clue':'Self-check')+'</span></div>').join('')+'</div>'}
coachMarkup=(q,d,attempt,key,prior='')=>{
 const c=p3Review(q,attempt),legacy=p3LegacyCoachMarkup(q,d,attempt,key,prior),ai=legacy.slice(legacy.indexOf('<details class="coach-details ai-handoff"'),legacy.lastIndexOf('</div>'));
 return '<div class="coach-panel p3-coach"><div class="p3-lumi">'+p2Lumi()+'<div><strong>Lumi · Examiner Coach</strong><div class="small">Local formative guidance · not marking</div></div></div><div class="coach-observation"><strong>What I noticed</strong><p>'+esc(c.observation)+'</p></div><div class="coach-focus"><span class="small">YOUR NEXT IMPROVEMENT</span><h2>'+esc(c.focus.name)+'</h2><p>'+esc(c.focus.prompt)+'</p></div>'+p3Hints(q,d,attempt,key)+'<details class="coach-details"><summary>Review assessment requirements · '+esc(P3_RUBRICS[q.id].ao)+'</summary>'+p3Evidence(c)+'<p class="small">Wording clues are not evidence of marks. Missing clues may simply mean an alternative answer or phrasing. Check the meaning yourself or with a teacher.</p></details>'+ai+'</div>';
};
bindCoach=(d,key)=>{p3LegacyBind(d,key);act('p3Hint',()=>{const n=p3HintCount(d,key);if(n>=2)return;d.p3Hints={...(d.p3Hints||{}),[key]:n+1};save();render();$('p3Hint')?.focus?.({preventScroll:true})})};
function p3Compare(q,d){
 const a=p3Review(q,d.answer),b=p3Review(q,d.rewrite);
 return '<section class="p3-compare"><h3>What changed?</h3><p class="small">'+(sameAnswer(d.answer,d.rewrite)?'No changed revision yet. Reflection still matters.':'You revised your wording. Compare the reasoning yourself; a changed cue is not proof of improvement.')+'</p><div class="p3-evidence">'+a.criteria.map((c,i)=>'<div class="p3-criterion"><strong>'+esc(c.name)+'</strong><span class="small">'+esc(c.status==='wording clue'?'Wording clue':'Self-check')+' → '+esc(b.criteria[i].status==='wording clue'?'Wording clue':'Self-check')+'</span></div>').join('')+'</div></section>';
}
finalReflection=(q,d)=>{
 let html=p3LegacyReflection(q,d);
 const marker=d.modelRevealed?'<div class="feedback"><strong>One possible developed answer':'<div class="note"><strong>Model answer still hidden.';
 html=html.replace('<div class="case"><strong>YOUR FIRST ANSWER','<div class="p3-answers"><div class="case"><strong>YOUR FIRST ANSWER').replace(marker,'</div>'+p3Compare(q,d)+marker);
 return html.replace('You can continue working on your own answer or choose to compare with an example now.','Review the change yourself. You can revise again, or compare with an example if you have tried to improve or are stuck.');
};
// Preserve hint history in completed records without changing awards or draft semantics.
const p3FinishBase=finish;
finish=()=>{const d=state.draft,oldLen=state.history.length;p3FinishBase();if(d?.p3Hints&&state.history.length===oldLen+1){state.history.at(-1).p3Hints={...d.p3Hints};save()}};
function p3WritingHint(q){return P3_RUBRICS[q.id]?.demand==='process'?'Identify one way or method. Develop how it works and what logically follows; do not force a generic profit claim.':q.type==='outline'?'Give one valid point, develop it and apply it to the case.':q.hint}
function p3RoundKey(d){return d.rounds.length?'round'+d.rounds.length:'first'}
function p3RevisionHints(q,d,last){return p3Hints(q,d,last,p3RoundKey(d))}
function p3BindRevisionHints(q,d){act('p3Hint',()=>{const key=p3RoundKey(d),n=p3HintCount(d,key);if(n>=2)return;d.p3Hints={...(d.p3Hints||{}),[key]:n+1};save();render();$('p3Hint')?.focus?.({preventScroll:true})})}
