import { readFile, writeFile } from 'node:fs/promises';
const config = await readFile('.dev.vars','utf8');
const match = config.match(/^\s*MCP_API_KEY\s*=\s*(.*?)\s*$/m);
const token = match?.[1]?.replace(/^['"]|['"]$/g,'');
if(!token) throw new Error('No local MCP credential available');
const response = await fetch('https://nexrivium.com/api/mcp',{
  method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
  body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'get_afbooster_offers',arguments:{}}})
});
if(!response.ok){console.log(JSON.stringify({status:response.status,message:'Offer catalog access unavailable with local credential'}));process.exit(0);}
const result=await response.json();
const text=result.result?.content?.find(c=>c.type==='text')?.text;
let catalog;try{catalog=JSON.parse(text);}catch{console.log(JSON.stringify({message:'Offer catalog did not return structured data',error:result.error?.message}));process.exit(0);}
const offers=(catalog.offers||[]).map(o=>({id:o.id,name:o.name,gameTitle:o.gameTitle,conversionFlow:o.conversionFlow,currency:o.currency,payout:o.payout,geos:o.geos,payouts:o.payouts,status:o.status,allowedTraffic:o.allowedTraffic,restrictedTraffic:o.restrictedTraffic,dailyCap:o.dailyCap,description:o.description}));
const summary={lastSynced:catalog.last_synced,count:offers.length,offers};
await writeFile('affiliate-offer-audit-2026-09-17.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
