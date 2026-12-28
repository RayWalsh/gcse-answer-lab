// UX-3.1 owner-approved timing experiment. Original UX-3 is never changed.
export const TIMING=Object.freeze({press:100,select:130,nav:220,step:320,reveal:280,sheet:350,progress:500,celebration:650});
export const EASING=Object.freeze({
 press:'cubic-bezier(.2,.6,.3,1)',select:'cubic-bezier(.2,.55,.3,1)',
 nav:'cubic-bezier(.25,.35,.35,1)',step:'cubic-bezier(.25,.35,.35,1)',
 reveal:'cubic-bezier(.24,.32,.3,1)',sheet:'cubic-bezier(.24,.32,.3,1)',
 progress:'cubic-bezier(.35,0,.25,1)',celebration:'linear'
});
// Per-segment easing avoids compressing a multi-stage 650ms flourish into its first half.
const oldLumi="[{transform:'scale(1) translateY(0)'},{transform:'scale(1.05,.96) translateY(-2px)',offset:.22},{transform:'scale(.98,1.04) translateY(-7px)',offset:.48},{transform:'scale(1) translateY(0)'}]";
const newLumi="[{transform:'scale(1) translateY(0)',offset:0,easing:'cubic-bezier(.3,.1,.45,1)'},{transform:'scale(1.04,.97) translateY(-2px)',offset:.20,easing:'cubic-bezier(.25,.35,.35,1)'},{transform:'scale(.99,1.03) translateY(-7px)',offset:.46,easing:'cubic-bezier(.35,0,.25,1)'},{transform:'scale(1) translateY(0)',offset:.88},{transform:'scale(1) translateY(0)',offset:1}]";
const oldReward="[{transform:'scale(.85) rotate(-9deg)'},{transform:'scale(1.12) rotate(4deg)',offset:.55},{transform:'scale(1) rotate(0)'}]";
const newReward="[{transform:'scale(.94) rotate(-4deg)',offset:0,easing:'cubic-bezier(.25,.35,.35,1)'},{transform:'scale(1.08) rotate(3deg)',offset:.43,easing:'cubic-bezier(.35,0,.25,1)'},{transform:'scale(1) rotate(0)',offset:.91},{transform:'scale(1) rotate(0)',offset:1}]";
export function refineUx3(html){
 const replace=(anchor,value)=>{
  if(html.split(anchor).length!==2)throw Error('UX-3 baseline anchor changed: '+anchor.slice(0,90));
  html=html.replace(anchor,()=>value);
 };
 replace("const KEY='lumen8-business-ux3-preview-v1';","const KEY='lumen8-business-ux31-preview-v1';");
 replace('UX-3 motion & polish preview · separate test progress. Use fictional answers only.','UX-3.1 gentler motion preview · separate test progress. Use fictional answers only.');
 const old={press:90,select:130,nav:150,step:210,reveal:200,sheet:250,progress:300,celebration:440};
 for(const token of Object.keys(old))replace('--ux3-'+token+':'+old[token]+'ms','--ux3-'+token+':'+TIMING[token]+'ms');
 replace('--ux3-out:cubic-bezier(.2,.72,.25,1);--ux3-inout:cubic-bezier(.45,0,.25,1);','--ux3-out:'+EASING.step+';--ux3-inout:'+EASING.progress+';--ux31-press-ease:'+EASING.press+';--ux31-select-ease:'+EASING.select+';');
 // Keep high-frequency press acknowledgement immediate, with short duration and its own easing.
 replace('background-color var(--ux3-select) var(--ux3-out),border-color var(--ux3-select) var(--ux3-out),box-shadow var(--ux3-press) var(--ux3-out),transform var(--ux3-press) var(--ux3-out)','background-color var(--ux3-select) var(--ux31-select-ease),border-color var(--ux3-select) var(--ux31-select-ease),box-shadow var(--ux3-press) var(--ux31-press-ease),transform var(--ux3-press) var(--ux31-press-ease)');
 replace('transition:transform var(--ux3-press) var(--ux3-out)','transition:transform var(--ux3-press) var(--ux31-press-ease)');
 replace('const UX3_DURATION={press:90,select:130,nav:150,step:210,reveal:200,sheet:250,progress:300,celebration:440};','const UX3_DURATION='+JSON.stringify(TIMING)+';');
 replace("const UX3_EASE='cubic-bezier(.2,.72,.25,1)';",'const UX3_EASE='+JSON.stringify(EASING)+';');
 replace("easing:UX3_EASE,fill:'none'","easing:UX3_EASE[token]||UX3_EASE.step,fill:'none'");
 replace(oldLumi,newLumi);
 replace(oldReward,newReward);
 return html;
}
