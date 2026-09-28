import {writeFile} from 'node:fs/promises';
const base='https://nexrivium.com', out='audits/nexrivium/seo/seo-audit/2026-09-28/';
const sitemap=await (await fetch(base+'/sitemap.xml')).text();
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const llms=await(await fetch(base+'/llms.txt')).text();
const robots=await(await fetch(base+'/robots.txt')).text();
const extras=[...llms.matchAll(/\]\((https:\/\/nexrivium.com\/[^)]+)\)/g)].map(m=>m[1]);
const queue=[...new Set([...urls,...extras,...['/about','/editorial-policy','/review-methodology','/legal-notice','/privacy','/search?q=nte','/audit-nonexistent-page','/reviews/audit-nonexistent-page','/articles/once-human.html','/articles/nte-guide-debutant.html','/contact.html','/games.html','/index.html'].map(x=>base+x)])];
const results=[]; const strip=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
async function work(){while(queue.length){const url=queue.shift();try{const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(30000)});const html=await r.text();const main=html.match(/<div class="prose"[^>]*>([\s\S]*?)<\/main>/)?.[1]||''; const meta=n=>html.match(new RegExp('<meta[^>]*name="'+n+'"[^>]*content="([^"]*)"','i'))?.[1];
results.push({url,inSitemap:urls.includes(url),status:r.status,location:r.headers.get('location'),xrobots:r.headers.get('x-robots-tag'),cache:r.headers.get('cache-control'),title:html.match(/<title>(.*?)<\/title>/s)?.[1],description:meta('description'),robots:meta('robots'),canonical:html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1],h1:[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>strip(m[1])),words:strip(main).split(/\s+/).filter(Boolean).length,text:strip(main),links:[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map(m=>({href:m[1],rel:m[0].match(/rel="([^"]+)"/)?.[1]})),images:[...html.matchAll(/<img\b[^>]*>/g)].map(m=>({alt:m[0].match(/alt="([^"]*)"/)?.[1],src:m[0].match(/src="([^"]*)"/)?.[1]})),jsonld:[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{return JSON.parse(m[1])}catch{return 'INVALID'}})});
}catch(e){results.push({url,error:e.message})}}}
await Promise.all(Array.from({length:4},work));
await writeFile(out+'crawl-after.json',JSON.stringify({checkedAt:new Date().toISOString(),sitemapCount:urls.length,llms,robots,results},null,2));
console.log(JSON.stringify({sitemapCount:urls.length,total:results.length,statuses:results.reduce((a,r)=>(a[r.status||'error']=(a[r.status||'error']||0)+1,a),{}),weakDescriptions:results.filter(r=>r.inSitemap&&(!r.description||r.description.length<60)).map(r=>({url:r.url,description:r.description})),noindex:results.filter(r=>/noindex/.test(r.robots)).map(r=>r.url),bad:results.filter(r=>r.status!==200).map(r=>({url:r.url,status:r.status,location:r.location,error:r.error}))},null,2));
