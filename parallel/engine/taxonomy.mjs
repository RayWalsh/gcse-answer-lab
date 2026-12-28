// Skill taxonomy. Criterion names mirror the Phase 3B rubric criterion ids so evidence
// maps across without the engine knowing anything about a model.
export const COMMANDS=['outline','explain','analyse','justify'];
export const REQUIRED={outline:['accuracy','point','context','reason'],explain:['accuracy','point','reason','development'],analyse:['accuracy','point','context','reason','depth'],justify:['accuracy','point','context','reason','depth','judgement','tradeoff']};
export const SKILLS={
 knowledge:{label:'Accurate knowledge',criteria:['accuracy','point']},
 application:{label:'Using the case',criteria:['context']},
 reasoning:{label:'Connected reasoning',criteria:['reason','development']},
 depth:{label:'Depth of analysis',criteria:['depth']},
 judgement:{label:'Supported judgement',criteria:['judgement','tradeoff']}
};
// Independent transfer is not a criterion: it is derived from how evidence was produced.
export const TRANSFER={label:'Independent transfer'};
export const STAGES=['not_assessed','learning','developing','independent','consistent'];
export const STAGE_LABEL={not_assessed:'Not yet assessed',learning:'Learning',developing:'Developing',independent:'Independent',consistent:'Consistent'};
