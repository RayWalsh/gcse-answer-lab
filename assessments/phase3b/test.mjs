import assert from 'node:assert/strict';
import vm from 'node:vm';
import {cases,read,modelTask,validateResponse,focusList} from './core.mjs';
assert.equal(cases.length,80);
assert.equal(new Set(cases.map(c=>c.id)).size,80);
assert.equal(new Set(cases.map(c=>c.questionId)).size,16);
for(const type of ['explain','outline','analyse','justify'])assert.equal(cases.filter(c=>c.question.type===type).length,20);
assert.equal(cases.filter(c=>c.split==='reserved').length,16);
for(const c of cases){
 assert(focusList.includes(c.expected.focus),c.id);
 assert(c.illustrative.action.length<=240&&c.illustrative.question.length<=240&&c.illustrative.strength.length<=240,c.id);
 assert(c.local.criteria.every(k=>['wording clue','self-check'].includes(k.status)),c.id);
 if(c.priorId){const prior=cases.find(x=>x.id===c.priorId);assert(prior&&prior.questionId===c.questionId&&prior.id!==c.id,c.id)}
 assert(!('illustrative' in modelTask(c)));
}
assert.equal(cases[0].local.focus.id,'point');assert.equal(cases[0].expected.focus,'development');
assert.equal(cases[1].expected.focus,'regression');assert(cases[1].local.criteria.some(k=>k.status==='wording clue'));
assert.equal(cases[2].category,'improved');
const good={strength:'Specific plausible idea',evidenceQuote:'AI chatbot',focus:'development',action:'Connect to opportunity',question:'What new opportunity could this create?',change:'not_applicable'};
assert(validateResponse(good,modelTask(cases[0])));assert(!validateResponse({...good,evidenceQuote:'invented'},modelTask(cases[0])));assert(!validateResponse({...good,marks:3},modelTask(cases[0])));
const html=read('docs/lumen8-phase3b/index.html');
assert(html.includes("connect-src 'none'"));assert(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|<form|<textarea/i.test(html));
class Element{constructor(){this.children=[];this.value='';this.handlers={}}append(...n){this.children.push(...n)}replaceChildren(...n){this.children=n}addEventListener(k,f){this.handlers[k]=f}}
const map=new Map();const get=id=>{if(!map.has(id))map.set(id,new Element());return map.get(id)};get('format').value='all';
const context=vm.createContext({document:{createElement:()=>new Element(),getElementById:get}});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
assert.equal(get('fixture').children.length,80);assert.equal(get('fixture').value,'ex1-b1');get('next').handlers.click();assert.equal(get('fixture').value,'ex1-b2');get('prev').handlers.click();assert.equal(get('fixture').value,'ex1-b1');
for(const t of ['explain','outline','analyse','justify']){get('format').value=t;get('format').handlers.change();assert.equal(get('fixture').children.length,20);for(const option of get('fixture').children){get('fixture').value=option.value;get('fixture').handlers.change();assert(get('ai').children.length>0);assert(get('local').children.length>0)}}
console.log('PASS: 80 fixtures, 16 questions, 4 formats, paired revisions, schema checks, no network/storage and all 80 scripted UI renders.');
