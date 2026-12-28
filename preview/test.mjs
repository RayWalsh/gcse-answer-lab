import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
class Element{constructor(){this.children=[];this.handlers={};this.hidden=false;}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[]}addEventListener(k,f){this.handlers[k]=f}focus(){this.focused=true}}
const elements=new Map();const document={createElement:()=>new Element(),getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)}};
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document});
const el=id=>document.getElementById(id);
assert.equal(el('fixture').children.length,9);
for(let i=0;i<9;i++){el('fixture').handlers.change({target:{value:i}});assert(el('result').hidden);el('review').handlers.click();assert(!el('result').hidden);assert(el('model').textContent.length>10);if([0,1,4,5].includes(i)){assert.match(el('headline').textContent,/Great answer/);assert(el('focus').hidden)}else if(i===8){assert.match(el('headline').textContent,/not sure/);assert(el('focus').hidden);assert(el('evidence').hidden)}else{assert(!el('focus').hidden);assert(el('focus-question').textContent.length>3)}el('reset').handlers.click();assert(el('result').hidden)}
el('next').handlers.click();assert.equal(el('fixture').value,0);
assert(html.includes("connect-src 'none'"));
console.log('PASS 9 fixture flows; praise, next skill, uncertainty, immediate comparison, reset/next, CSP');
