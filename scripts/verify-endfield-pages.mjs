import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const base=process.argv[2]||'http://127.0.0.1:8788';
const checks=[];
for(const [lang,country,title,banner] of [['pl','PL','pobieranie',true],['it','IT','installazione',true],['zh-tw','TW','終末地',false],['en','US','installation',false],['pl','MA','pobieranie',false]]) {
 const path=`/${lang}/guides/endfield-pc-installation`;
 const response=await fetch(base+path,{headers:{'user-agent':'Mozilla/5.0 (Nexrivium offline QA)','cf-ipcountry':country}});
 assert.equal(response.status,200,path);
 const html=await response.text();
 assert.ok(html.includes(title),lang+' title');
 assert.ok(html.includes(`https://nexrivium.com${path}`),lang+' canonical');
 for(const locale of ['en','pl','it','zh-TW','ja','x-default']) assert.ok(html.includes(`hreflang="${locale}"`));
 assert.equal((html.match(/data-offer-id="20331"/g)||[]).length,country==='MA'?0:7,lang+' offer availability');
 assert.ok(html.includes(`data-required="${banner}"`),lang+' consent region');
 assert.ok(html.includes('url_passthrough'));assert.ok(html.includes('ads_data_redaction'));
 const assets = lang === 'zh-tw' ? ['shi-53.webp','shi-61.webp','boss-720p.mp4'] : ['characters-hq.png','typhoeus-hq.jpg','combat-hq.jpg'];
 for(const asset of assets) assert.ok(html.includes(asset),lang+' media '+asset);
 assert.equal(/<dialog[^>]*data-game-video-popup/.test(html),country!=='MA');
 assert.ok(!html.includes('wide-slideshow-v5.gif'));
 assert.ok(!html.includes('sidebar-slideshow-v5.gif'));
 assert.ok(!html.includes('jp-popup.jpg'));
 const reward = {pl:'Do 140 darmowych losowań',it:'Fino a 140 evocazioni gratuite','zh-tw':'最多 140 次免費抽卡',en:'Up to 140 free pulls'}[lang];
 assert.equal(html.includes(reward),country!=='MA',lang+' localized reward');
 assert.ok(html.includes('endfield-creative'));
 assert.ok(html.includes('50 GB'));assert.ok(html.includes('40 GB'));
 if(country!=='MA') {
  const offerLinks=[...html.matchAll(/href="([^"]*\/arknights-endfield\/play\?[^"]+)"/g)];
  assert.equal(offerLinks.length,7);
  for(const [,link] of offerLinks) {
   const target=new URL(link.replaceAll('&amp;','&'),base);
   assert.equal(target.searchParams.get('offer'),'20331');
   assert.ok(target.searchParams.get('placement'));
   assert.equal(target.searchParams.get('ref_page'),path);
  }
 }
 checks.push({lang,country,status:response.status,ctaCount:country==='MA'?0:7});
}
for(const [country,expected] of [['PL','pl'],['IT','it'],['TW','zh-tw'],['JP','ja'],['MA','en']]) {
 const response=await fetch(base+'/guides/endfield-pc-installation?gclid=offline-only&utm_campaign=test',{redirect:'manual',headers:{'user-agent':'Mozilla/5.0','cf-ipcountry':country,'accept-language':'en'}});
 assert.equal(response.status,302);
 assert.equal(response.headers.get('location'),`/${expected}/guides/endfield-pc-installation?gclid=offline-only&utm_campaign=test`);
 assert.equal(response.headers.get('cache-control'),'private, no-store');
}
writeFileSync('scratch/endfield-local-render-checks.json',JSON.stringify({checkedAt:new Date().toISOString(),base,checks,noOutboundClicks:true},null,2));
console.log('PASS: rendered locale pages, 7 tracked links in eligible geos, blocked country, consent, SEO alternates and neutral redirects. No offer clicks.');
