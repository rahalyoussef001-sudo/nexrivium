import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]||'http://127.0.0.1:4321';
const local=base.startsWith('http://127.0.0.1:');
const langs=['en','de','ja','ko','fr','it'];
const geos=local?['JP','KR','US','DE','AT','CH','GB','AU','XX']:[''];
const checks=[];
for(const lang of langs)for(const geo of geos){
 const path=`/${lang}/guides/nte-steam-windows`;
 const response=await fetch(base+path,{headers:geo?{'cf-ipcountry':geo}:{}});
 const html=await response.text();
 assert.equal(response.status,200,path);
 assert.ok(html.includes(`lang="${lang}"`),path);
 assert.ok(html.includes(`href="https://nexrivium.com${path}"`),path);
 assert.ok(/Neverness to Everness/.test(html),path);
 assert.ok(html.includes('GTM-TRDBBK2X'),path);
 assert.ok(html.includes('translate="no"'),path);
 for(const alternate of [...langs,'x-default'])assert.ok(html.includes(`hreflang="${alternate}"`),path);
 const cta=html.includes('data-offer-id="20246"');
 if(local)assert.equal(cta,['JP','KR','US','DE','AT','CH'].includes(geo),`${path} ${geo} CTA`);
 if(cta){assert.ok(html.includes('offer=20246'));assert.ok(html.includes('data-placement='));assert.ok(html.includes('data-game-name='));}
 assert.ok(!html.includes('offer=20309')&&!html.includes('/nte/play'),path);
 checks.push({path,geo:geo||'server-detected',status:response.status,cta,canonical:true,hreflang:true,cache:response.headers.get('cache-control')});
}
for(const geo of local?['JP','US']:['']){
 const path='/ja/guides/endfield-pc-installation';
 const response=await fetch(base+path,{headers:geo?{'cf-ipcountry':geo}:{}});
 const html=await response.text();assert.equal(response.status,200);
 const cta=html.includes('data-offer-id="20116"');if(local)assert.equal(cta,geo==='JP');
 if(cta)assert.ok(html.includes('offer=20116'));checks.push({path,geo:geo||'server-detected',status:response.status,cta});
}
const sitemap=await fetch(base+'/sitemap.xml').then(r=>r.text());
for(const lang of langs)assert.ok(sitemap.includes(`/${lang}/guides/nte-steam-windows`),'Sitemap missing '+lang);
await writeFile(`audits/nexrivium/paid-audit/2026-10-07/steam-guides-${local?'local':'live'}-checks.json`,JSON.stringify({base,checks,sitemap:true},null,2));
console.log(JSON.stringify({checks:checks.length,sitemap:true,scope:local?'Local synthetic country headers; no affiliate click':'Published pages, naturally detected country; no affiliate click'}));
