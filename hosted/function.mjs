import {app} from '@azure/functions';
import fs from 'node:fs';
import {fixtures,ownerAllowed,makeReview,parsePilotRequest} from './pilot.mjs';
import {ledger,invoke} from './azure-adapter.mjs';
const review=makeReview({ledger,invoke});
const html=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const json=(status,jsonBody)=>({status,headers,jsonBody});
const allowed=req=>process.env.PILOT_ENABLED==='true'&&ownerAllowed(req.headers,process.env.PILOT_OWNER_OID,process.env.PILOT_TENANT_ID);
app.http('pilotHome',{methods:['GET'],route:'pilot',authLevel:'anonymous',handler:async req=>{
 if(!allowed(req))return json(403,{error:'Owner-only preview'});
 return {status:200,headers:{...headers,'content-type':'text/html; charset=utf-8'},body:html};
}});
app.http('pilotFixtures',{methods:['GET'],route:'fixtures',authLevel:'anonymous',handler:async req=>allowed(req)?json(200,{fixtures}):json(403,{error:'Owner-only preview'})});
app.http('pilotReview',{methods:['POST'],route:'review',authLevel:'anonymous',handler:async req=>{
 if(!allowed(req))return json(403,{error:'Owner-only preview'});
 const parsed=await parsePilotRequest(req,process.env.PILOT_ORIGIN);
 if(parsed.status)return json(parsed.status,parsed.body);
 const payload=parsed.payload;
 const r=await review(payload);return json(r.status,r.body);
}});
