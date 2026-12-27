import assert from 'node:assert/strict';import vm from 'node:vm';import {read} from './core.mjs';
const html=read('docs/lumen8-phase3b-v31/index.html');assert(html.includes("connect-src 'none'"));assert(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|<form|<textarea/i.test(html));
class Element{constructor(){this.children=[];this.value='';this.handlers={};this.attrs={}}append(...n){this.children.push(...n)}replaceChildren(...n){this.children=n}addEventListener(k,f){this.handlers[k]=f}setAttribute(k,v){this.attrs[k]=v}}
const map=new Map();const get=id=>{if(!map.has(id))map.set(id,new Element());return map.get(id)};
const context=vm.createContext({document:{createElement:()=>new Element(),getElementById:get}});vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
assert.equal(get('fixture').children.length,5);assert.equal(get('fixture').value,'ex1-b1');
const walk=n=>[n,...n.children.flatMap(walk)];let tree=walk(get('review')),hint=tree.find(n=>n.textContent==='I need a hint');assert(hint);hint.handlers.click();assert.equal(hint.attrs['aria-expanded'],'true');hint.handlers.click();assert.equal(hint.attrs['aria-expanded'],'false');
get('next').handlers.click();assert.equal(get('fixture').value,'an1-b2');assert(!walk(get('review')).some(n=>n.textContent==='I need a hint'));
for(const o of get('fixture').children){get('fixture').value=o.value;get('fixture').handlers.change();assert(walk(get('review')).some(n=>n.textContent==='Review assessment evidence'));}
assert(get('next').disabled);console.log('PASS: five recorded synthetic cases, navigation, opt-in hint, strong-answer stop, evidence review, static privacy restrictions.');
