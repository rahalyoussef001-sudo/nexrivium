import { readFile, writeFile } from 'node:fs/promises';
import { resolve4 } from 'node:dns/promises';
const data = JSON.parse(await readFile('public-site-audit-2026-09-17.json','utf8'));
const known = new Map(data.results.map(r=>[r.url,r.status]));
const sources = new Map();
for(const page of data.results.filter(p=>p.status===200)) for(const link of page.links||[]) {
  if(link.href.includes('${')) continue; // Ignore JavaScript template strings, not rendered links.
  let url; try {url = new URL(link.href,page.url);}catch{continue;}
  if(url.origin !== 'https://nexrivium.com' || url.pathname.startsWith('/go/') || url.pathname.startsWith('/api/')) continue;
  url.hash=''; const key=url.href;
  if(!sources.has(key)) sources.set(key,[]);
  sources.get(key).push(page.url);
}
const checks=[];
const queue=[...sources.keys()].filter(u=>!known.has(u));
async function worker(){while(queue.length){const url=queue.shift();try{const r=await fetch(url,{redirect:'manual'});await r.body?.cancel();checks.push({url,status:r.status,location:r.headers.get('location')});}catch(e){checks.push({url,error:e.message});}}}
await Promise.all(Array.from({length:4},worker));
const broken=[...data.results,...checks].filter(r=>r.status>=400 && sources.has(r.url)).map(r=>({url:r.url,status:r.status,sources:[...new Set(sources.get(r.url))]}));
const dns=await Promise.all(['afb.nexrivium.com','afb.nexirivium.com'].map(async host=>{try{return {host,addresses:await resolve4(host)};}catch(e){return {host,error:e.code};}}));
const affiliatePages=data.results.filter(r=>r.links?.some(l=>l.href.includes('afb.nexirivium.com'))).map(r=>r.url);
const output={checkedInternal:sources.size,extraChecks:checks,broken,dns,affiliatePages};
await writeFile('public-link-audit-2026-09-17.json',JSON.stringify(output,null,2));
console.log(JSON.stringify(output,null,2));
