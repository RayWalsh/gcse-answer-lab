// System-assigned identity for Azure OpenAI and the single dedicated ledger container.
// No API secrets, no arbitrary host from HTTP data.
const tokenEndpoint=process.env.IDENTITY_ENDPOINT;
const tokenHeader=process.env.IDENTITY_HEADER;
const storageName=process.env.PILOT_STORAGE;
const modelOrigin=process.env.PILOT_MODEL_ORIGIN;
const cache=new Map();
async function token(resource){
 const cached=cache.get(resource);
 if(cached&&cached.expires>Date.now()+120000)return cached.value;
 if(!tokenEndpoint||!tokenHeader)throw Error('Managed identity unavailable');
 const url=new URL(tokenEndpoint);url.searchParams.set('resource',resource);url.searchParams.set('api-version','2019-08-01');
 const r=await fetch(url,{headers:{'X-IDENTITY-HEADER':tokenHeader},redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Managed identity unavailable');
 const j=await r.json();if(!j.access_token)throw Error('Managed identity unavailable');
 cache.set(resource,{value:j.access_token,expires:Number(j.expires_on)*1000});return j.access_token;
}
async function blob(id,{method='GET',body,onlyNew=false}={}){
 if(!/^[a-z0-9-]{3,24}$/.test(storageName??'')||!/^\w{2}\d+-b\d$/.test(id))throw Error('Invalid ledger route');
 const headers={authorization:'Bearer '+await token('https://storage.azure.com/'),'x-ms-version':'2023-11-03','x-ms-date':new Date().toUTCString()};
 if(method==='PUT'){headers['x-ms-blob-type']='BlockBlob';headers['content-type']='application/json';if(onlyNew)headers['if-none-match']='*';}
 return fetch('https://'+storageName+'.blob.core.windows.net/pilot-ledger/'+id+'.json',{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)});
}
export const ledger={
 async read(id){const r=await blob(id);if(r.status===404)return null;if(!r.ok)throw Error('Ledger unavailable');return await r.json()},
 async reserve(id){const r=await blob(id,{method:'PUT',body:{state:'reserved'},onlyNew:true});if(r.status===409||r.status===412)return false;if(!r.ok)throw Error('Ledger reservation failed');return true},
 async finish(id,result){const r=await blob(id,{method:'PUT',body:{state:'done',result}});if(!r.ok)throw Error('Ledger update failed')}
};
export async function invoke(body){
 if(!/^https:\/\/[a-z0-9-]+\.openai\.azure\.com\/?$/.test(modelOrigin??'')||body.model!=='lumi-coach-v1'||body.max_completion_tokens!==1800)throw Error('Unexpected deployment');
 const url=new URL('/openai/v1/chat/completions',modelOrigin);
 const r=await fetch(url,{method:'POST',headers:{authorization:'Bearer '+await token('https://cognitiveservices.azure.com'),'content-type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(90000)});
 if(!r.ok)throw Error('Model unavailable');return r.json();
}
