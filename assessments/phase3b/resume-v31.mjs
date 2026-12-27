// Assemble the five previously observed synthetic cases with new JSONL results.
// Generates no model responses and performs no network requests.
import fs from 'node:fs';
import {cases} from './core.mjs';
import {semanticProfile31,semanticTask31,diagnose31,coach31} from './semantic-v31.mjs';
const [mode,...paths]=process.argv.slice(2);
if(!['--missing','--jsonl','--status'].includes(mode))throw Error('Use --missing, --jsonl or --status followed by zero or more new synthetic result files');
const seed=JSON.parse(fs.readFileSync(new URL('./v31-observed-synthetic.json',import.meta.url),'utf8'));
if(seed.profile!==semanticProfile31||seed.records.length!==5)throw Error('Unexpected observed seed');
const rows=seed.records.map(r=>{
 const c=cases.find(c=>c.id===r.id);
 if(!c||r.valid!==true||diagnose31(r.assessment,semanticTask31(c)))throw Error('Invalid observed seed '+r.id);
 return {fixtureId:r.id,profile:semanticProfile31,valid:true,assessment:r.assessment,coaching:coach31(r.assessment,c),diagnostic:null,usage:null,source:'observed initial synthetic retest; per-case token usage unavailable'};
});
for(const path of paths)rows.push(...fs.readFileSync(path,'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse));
const seen=new Set();
for(const r of rows){
 const c=cases.find(c=>c.id===r.fixtureId);
 if(!c||seen.has(r.fixtureId)||r.profile!==semanticProfile31)throw Error('Unknown, duplicate or wrong-profile fixture '+r.fixtureId);
 seen.add(r.fixtureId);
 if(r.valid!==(diagnose31(r.assessment,semanticTask31(c))===null)||JSON.stringify(r.coaching)!==JSON.stringify(coach31(r.assessment,c)))throw Error('Invalid or inconsistent result '+r.fixtureId);
}
const missing=cases.filter(c=>!seen.has(c.id)).map(c=>c.id);
if(mode==='--missing')console.log(missing.join(','));
else if(mode==='--jsonl')for(const row of rows)console.log(JSON.stringify(row));
else console.log(JSON.stringify({observed:rows.length,accepted:rows.filter(r=>r.valid).length,missing:missing.length,complete:missing.length===0,knownAdditionalTokens:rows.slice(5).reduce((sum,r)=>sum+(r.usage?.total??0),0),initialFiveAggregateTokens:11380},null,2));
