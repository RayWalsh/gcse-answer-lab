// System-assigned identity for Azure OpenAI and the single dedicated ledger container.
// No API secrets, no arbitrary host from HTTP data.
const tokenEndpoint=process.env.IDENTITY_ENDPOINT;
const tokenHeader=process.env.IDENTITY_HEADER;
const storageName=process.env.PILOT_STORAGE;
const modelOrigin=process.env.PILOT_MODEL_ORIGIN;
const cache=new Map();
const failure=code=>Object.assign(new Error('Pilot dependency unavailable'),{code});
async function token(resource){
 const cached=cache.get(resource);
 if(cached&&cached.expires>Date.now()+120000)return cached.value;
 if(!tokenEndpoint||!tokenHeader)throw failure('identity-missing');
 const url=new URL(tokenEndpoint);url.searchParams.set('resource',resource);url.searchParams.set('api-version','2019-08-01');
 let r;try{r=await fetch(url,{headers:{'X-IDENTITY-HEADER':tokenHeader},redirect:'error',signal:AbortSignal.timeout(10000)})}catch{throw failure('identity-network')}
 if(!r.ok)throw failure('identity-'+r.status);
 const j=await r.json();if(!j.access_token)throw failure('identity-response');
 cache.set(resource,{value:j.access_token,expires:Number(j.expires_on)*1000});return j.access_token;
}
async function blob(id,{method='GET',body,onlyNew=false}={}){
 if(!/^[a-z0-9-]{3,24}$/.test(storageName??'')||!/^\w{2}\d+-b\d$/.test(id))throw failure('ledger-route');
 const headers={authorization:'Bearer '+await token('https://storage.azure.com/'),'x-ms-version':'2023-11-03','x-ms-date':new Date().toUTCString()};
 if(method==='PUT'){headers['x-ms-blob-type']='BlockBlob';headers['content-type']='application/json';if(onlyNew)headers['if-none-match']='*';}
 try{return await fetch('https://'+storageName+'.blob.core.windows.net/pilot-ledger/'+id+'.json',{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)})}catch{throw failure('ledger-network')}
}
export const ledger={
 async read(id){const r=await blob(id);if(r.status===404)return null;if(!r.ok)throw failure('ledger-read-'+r.status);return await r.json()},
 async reserve(id){const r=await blob(id,{method:'PUT',body:{state:'reserved'},onlyNew:true});if(r.status===409||r.status===412)return false;if(!r.ok)throw failure('ledger-reserve-'+r.status);return true},
 async finish(id,result){const r=await blob(id,{method:'PUT',body:{state:'done',result}});if(!r.ok)throw failure('ledger-finish-'+r.status)}
};
export async function invoke(body){
 if(!/^https:\/\/[a-z0-9-]+\.openai\.azure\.com\/?$/.test(modelOrigin??'')||body.model!=='lumi-coach-v1'||body.max_completion_tokens!==1800)throw failure('model-configuration');
 const url=new URL('/openai/v1/chat/completions',modelOrigin);
 const auth='Bearer '+await token('https://cognitiveservices.azure.com');let r;try{r=await fetch(url,{method:'POST',headers:{authorization:auth,'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(90000)})}catch{throw failure('model-network')}
 if(!r.ok)throw failure('model-'+r.status);return r.json();
}
