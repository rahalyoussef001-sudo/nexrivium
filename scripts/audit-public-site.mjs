import { writeFile } from 'node:fs/promises';
const base = 'https://nexrivium.com';
const sitemap = await (await fetch(base + '/sitemap.xml')).text();
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const extras = ['/robots.txt','/privacy','/cookies','/legal-notice','/articles/once-human.html','/games.html','/reviews/war-thunder','/reviews/enlisted','/reviews/world-of-tanks-heat','/reviews/audit-nonexistent-page','/audit-nonexistent-page','/index.html'];
const results = [];
const pageHtml = {};
const strip = s => s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const queue = [...new Set([...urls,...extras.map(p=>base+p)])];
async function worker() {
  while(queue.length) {
    const url = queue.shift();
    try {
      const start = Date.now();
      const r = await fetch(url,{redirect:'manual'});
      const html = await r.text();
      pageHtml[url] = html;
      const main = html.match(/<div class="prose"[^>]*>([\s\S]*?)<\/main>/)?.[1] || '';
      const jsonld = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{return JSON.parse(m[1]);}catch{return 'INVALID_JSON';}});
      results.push({url,status:r.status,location:r.headers.get('location'),ms:Date.now()-start,bytes:Buffer.byteLength(html),title:html.match(/<title>(.*?)<\/title>/s)?.[1],canonical:html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)?.[1],robots:html.match(/<meta[^>]*name="robots"[^>]*content="([^"]+)"/)?.[1],h1:[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>strip(m[1])),bodyWords:strip(main).split(/\s+/).filter(Boolean).length,jsonld,links:[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)].map(m=>({href:m[1],rel:m[0].match(/rel="([^"]+)"/)?.[1]})),text:strip(main).slice(0,24000)});
    } catch(e){results.push({url,error:e.message});}
  }
}
await Promise.all(Array.from({length:4},worker));
await writeFile('public-site-audit-2026-09-17.json',JSON.stringify({checkedAt:new Date().toISOString(),sitemapCount:urls.length,results},null,2));
console.log(JSON.stringify({sitemapCount:urls.length,checked:results.length,statuses:results.map(({url,status,location,error,bodyWords,bytes,h1,robots})=>({path:url.replace(base,''),status,location,error,bodyWords,bytes,h1,robots})),robots:pageHtml[base+'/robots.txt']},null,2));
