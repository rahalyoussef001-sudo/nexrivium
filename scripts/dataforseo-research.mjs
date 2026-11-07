import {mkdir,readFile,writeFile} from 'node:fs/promises';
const dir='audits/nexrivium/keyword-research/2026-10-07';
await mkdir(dir,{recursive:true});
const login=process.env.DATAFORSEO_LOGIN?.trim(),password=process.env.DATAFORSEO_PASSWORD?.trim();
if(!login||!password)throw Error('Missing API credentials');
const authorization='Basic '+Buffer.from(`${login}:${password}`).toString('base64');
const cap=Math.min(1,Number(process.env.DATAFORSEO_BUDGET_USD||1));
let ledger;
try{ledger=JSON.parse(await readFile(`${dir}/cost-ledger.json`,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;ledger={cap,calls:[]};}
async function call(path,payload,name,reserve=0){
 const old=ledger.calls.find(c=>c.name===name);
 if(old){if(old.state!=='complete')throw Error(`Unresolved request ${name}; no automatic retry`);const cached=JSON.parse(await readFile(`${dir}/${name}.json`,'utf8'));if(cached.status_code===20000)return cached;if(payload)throw Error(`Prior paid request failed: ${name}; no automatic retry`);ledger.calls.splice(ledger.calls.indexOf(old),1);}
 if(ledger.calls.reduce((n,c)=>n+(c.cost??c.reserve),0)+reserve>cap)throw Error('Budget cap reached');
 const record={name,path,reserve,state:'pending'};ledger.calls.push(record);
 await writeFile(`${dir}/cost-ledger.json`,JSON.stringify(ledger,null,2));
 let response;
 try{response=await fetch('https://api.dataforseo.com/v3/'+path,{method:payload?'POST':'GET',headers:{Authorization:authorization,'Content-Type':'application/json'},...(payload?{body:JSON.stringify(payload)}:{}),signal:AbortSignal.timeout(60000)});}catch{throw Error(`Network error for ${name}; reserved budget retained`);}
 let result;try{result=await response.json();}catch{throw Error(`Unreadable API response HTTP ${response.status}`);}
 record.cost=Number(result.cost||0);record.state='complete';record.http=response.status;record.status=result.status_code;
 // Account data contains personal details: persist only prices and API status.
 if(name==='account')result={status_code:result.status_code,cost:result.cost,tasks:result.tasks?.map(t=>({status_code:t.status_code,result:t.result?.map(r=>({price:r.price}))}))};
 await writeFile(`${dir}/${name}.json`,JSON.stringify(result,null,2));
 await writeFile(`${dir}/cost-ledger.json`,JSON.stringify(ledger,null,2));
 console.log(JSON.stringify({name,http:response.status,status:result.status_code,cost:record.cost,total:ledger.calls.reduce((n,c)=>n+(c.cost??c.reserve),0),taskStatuses:result.tasks?.map(t=>t.status_code)}));
 if(!response.ok||result.status_code!==20000||result.tasks?.some(t=>t.status_code!==20000))throw Error(`API request failed: ${name}; inspect status codes, no paid retry`);
 return result;
}
if(process.argv[2]==='diagnostic'){
 const account=await call('appendix/user_data',null,'account');
 console.log(JSON.stringify(account.tasks?.[0]?.result?.[0]?.price?.keywords_data?.google_ads||account.tasks?.[0]?.result?.[0]?.price?.keywords_data||{}));
 await call('keywords_data/google_ads/locations',null,'locations');
 await call('keywords_data/google_ads/languages',null,'languages');
}
if(process.argv[2]==='volumes'){
 const plan=JSON.parse(await readFile(`${dir}/research-plan.json`,'utf8'));
 const locations=(await call('keywords_data/google_ads/locations',null,'locations')).tasks[0].result;
 const prices=(await call('appendix/user_data',null,'account')).tasks[0].result[0].price;
 const price=prices.keywords_data.google_ads.search_volume.live.priority_normal;
 if(price.some(p=>p.cost_type!=='per_request'))throw Error('Unexpected volume pricing');
 const reserve=price.reduce((n,p)=>n+p.cost,0);
 for(const market of plan.markets){
  const location=locations.find(l=>l.location_name===market.country&&l.location_type==='Country');
  if(!location)throw Error('Unknown country');
  await call('keywords_data/google_ads/search_volume/live',[{location_code:location.location_code,language_code:market.language,keywords:market.keywords}],`volume-${location.country_iso_code}`,reserve);
 }
}
