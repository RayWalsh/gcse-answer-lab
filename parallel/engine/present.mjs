// "Assess first, coach second". Turns evidence into what Lumi says.
import {REQUIRED} from './taxonomy.mjs';
const STRENGTH={accuracy:'your business knowledge is accurate',point:'you made a clear, relevant point',context:'you used the case',reason:'your reasoning links up',development:'you developed your idea',depth:'you took the impact further',judgement:'your decision is supported',tradeoff:'you weighed a real drawback'};
const NEXT={accuracy:'Check one claim: is that always true for a business?',point:'What one idea answers this exact question?',context:'Which detail from the case makes this matter here?',reason:'How does your first idea lead to that effect?',development:'What happens next because of that?',depth:'What does that effect lead to for this business?',judgement:'Why is your choice the better one here?',tradeoff:'What could make your choice less suitable?'};
const ORDER=['accuracy','point','context','reason','development','depth','judgement','tradeoff'];
export function presentFeedback(e){
 if(e.status!=='assessed'||!e.criteria)return {kind:'uncertain',headline:'I can’t judge this one reliably.',strengths:[],next:null,canMoveOn:true};
 const need=REQUIRED[e.command],state=c=>e.criteria[c];
 const strengths=ORDER.filter(c=>need.includes(c)&&c!=='accuracy'&&state(c)==='demonstrated').map(c=>STRENGTH[c]);
 const gap=ORDER.find(c=>need.includes(c)&&(state(c)==='partial'||state(c)==='not_demonstrated'));
 if(!gap&&need.every(c=>state(c)==='demonstrated'))return {kind:'sufficient',headline:'Brilliant, that answers the question.',strengths,next:null,canMoveOn:true};
 if(!gap)return {kind:'uncertain',headline:'I’m not sure about part of this.',strengths,next:null,canMoveOn:true};
 return {kind:'one_step',headline:strengths.length?'Good start. One thing would help.':'Let’s look at one idea.',strengths,next:NEXT[gap],gap,canMoveOn:true};
}
