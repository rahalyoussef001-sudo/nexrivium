import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.argv[2]||'http://127.0.0.1:4321';
assert.ok(base.startsWith('http://127.0.0.1:'),'Synthetic country checks must remain local');
const checks=[];
const human='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36';
for(const [path,country,id,available,lang] of [
 ['/ja/guides/endfield-pc-installation','JP','20116',true,'ja'],
 ['/ja/guides/endfield-pc-installation','US','20116',false,'ja'],
 ['/ja/guides/nte-steam-windows','JP','20246',true,'ja'],
 ['/ko/guides/nte-steam-windows','KR','20246',true,'ko'],
 ['/ja/guides/nte-steam-windows','US','20246',true,'ja'],
 ['/en/guides/nte-steam-windows','JP','20246',true,'en'],
 ['/en/guides/nte-steam-windows','US','20246',true,'en'],
 ['/en/guides/nte-steam-windows','GB','20246',false,'en'],
 ['/en/guides/nte-steam-windows','XX','20246',false,'en'],
]){
 const response=await fetch(base+path,{headers:{'cf-ipcountry':country,'user-agent':human,'accept-language':'en'}});
 const html=await response.text();assert.equal(response.status,200);
 assert.equal(new URL(response.url).pathname,path,'Keep the language selected in the URL');
 assert.ok(html.includes(`lang="${lang}"`));
 assert.ok(html.includes('data-campaign-revision="2026-10-10"'));
 const buttons=[...html.matchAll(/<a\b[^>]*class="btn btn-primary"[^>]*data-offer-id="(\d+)"[^>]*>/g)];
 assert.equal(buttons.length,available?3:0,`${path} ${country}: three guide CTAs if eligible`);
 for(const [tag,offer] of buttons){assert.equal(offer,id);assert.ok(tag.includes('data-placement='));assert.ok(tag.includes('ref_page='));assert.ok(tag.includes('sponsored'));}
 assert.ok(!/120 Free Pulls|ガチャ120回|限定ローンチ報酬|무료 뽑기 120/.test(html));
 assert.ok(html.includes('private')||response.headers.get('cache-control')?.includes('private'));
 assert.ok(html.includes('offer_cta_view'));
 if(available){assert.ok(html.includes('affiliate')||html.includes('アフィリエイト')||html.includes('제휴'));}
 checks.push({path,country,finalUrl:response.url,available,ctas:buttons.length,status:response.status});
}
for(const path of ['/ja/guides/endfield-pc-installation','/ja/guides/nte-steam-windows']){
 const html=await fetch(base+path,{headers:{'cf-ipcountry':'JP','user-agent':'Googlebot'}}).then(r=>r.text());
 assert.ok(!html.includes('data-offer-id="20116"')&&!html.includes('data-offer-id="20246"'),'No commercial CTAs for known bots');
 checks.push({path,bot:true,cta:false});
}
await mkdir('audits/nexrivium/landing-pages/2026-10-10',{recursive:true});
await writeFile('audits/nexrivium/landing-pages/2026-10-10/local-checks.json',JSON.stringify({checkedAt:new Date().toISOString(),checks,scope:'Synthetic local offers. No affiliate clicks.'},null,2));
console.log('PASS: '+checks.length+' country/locale/bot cases; hero, disclosures, three tracked CTAs, no outdated rewards. No affiliate clicks.');
