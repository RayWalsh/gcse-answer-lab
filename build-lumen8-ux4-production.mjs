import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
// Exact owner-tested, frozen release candidate. Source and full development suite:
// https://github.com/RayWalsh/gcse-answer-lab/tree/lumen8-ux4-release-candidate
const root=new URL('.',import.meta.url);
const args=process.argv.slice(2);
if(args.some(a=>a!=='--check'&&a!=='--production')||(!args.includes('--production')&&!args.includes('--check')))throw Error('Specify --check to verify or --production to build the authorised live artifact.');
const frozen=fs.readFileSync(new URL('docs/lumen8-ux4/index.html',root));
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
if(hash(frozen)!=='a84805dedf69b1cbab60bc77dd48ce19bb3cd7e6')throw Error('Approved UX-4 preview bytes differ; stop.');
let html=frozen.toString('utf8');
function replace(a,b){if(html.split(a).length!==2)throw Error('Production anchor differs: '+a.slice(0,100));html=html.replace(a,()=>b)}
replace("const KEY='lumen8-business-ux4-preview-v1';","const KEY='lumen8-business-v1';");
replace("const PREVIEW=KEY!=='lumen8-business-v1';",""); // Only used by preview banner and sample panel.
replace("(PREVIEW?'<div class=\"preview-note\">UX-4 release candidate · separate test progress. Progress → Load fictional test progress.</div>':'')+","");
const sample=html.match(/^const UX4_SAMPLE=.*;$/m);if(!sample)throw Error('Synthetic fixture missing');
replace(sample[0]+'\n','');
const control=html.match(/^ if\(PREVIEW&&KEY==='lumen8-business-ux4-preview-v1'\)\{\n[^\n]+\n \}\n/m);
if(!control)throw Error('Sample UI anchor missing');replace(control[0],'');
replace('function ux4Restore(x,token,fictional=false){','function ux4Restore(x,token){');
replace("fictional?'Replace only this preview’s test progress with fictional example answers?':'Replace the current progress with this backup? Export your current progress first if you need to keep it.'","'Replace the current progress with this backup? Export your current progress first if you need to keep it.'");
replace("notify(fictional?'Fictional test progress loaded':'Progress restored')","notify('Progress restored')");
for(const banned of ['UX4_SAMPLE','ux4Sample','lumen8-business-ux4-preview-v1','Fictional Topic','Load fictional test progress','UX-4 release candidate','PREVIEW'])if(html.includes(banned))throw Error('Preview-only material in production: '+banned);
if(!html.includes("connect-src 'none'"))throw Error('Privacy CSP changed');
const out=new URL('docs/lumen8/index.html',root);
if(args.includes('--check')){if(fs.readFileSync(out,'utf8')!==html)throw Error('UX-4 production build differs')}
else fs.writeFileSync(out,html);
console.log('UX-4 production '+(args.includes('--check')?'verified':'built')+' '+fileURLToPath(out));
