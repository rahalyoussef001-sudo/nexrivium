import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const layout=fs.readFileSync('src/layouts/BaseLayout.astro','utf8');
const consentCode=layout.split('<!-- Google Consent Mode')[1]?.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1];
assert.ok(consentCode,'Consent initialization found');
const clickCode=layout.split('<!-- DataLayer Page Initialization & Outbound Offer Click Listener (go2offer) -->')[1].match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
const platforms=[['Windows NT 10.0',0,'windows'],['Macintosh; Intel Mac OS X',0,'mac'],['Macintosh; Intel Mac OS X',5,'other'],['Linux; Android',5,'other']];
let cases=0;
for(const [ua,touch,os] of platforms)for(const consent of [null,'granted','denied'])for(const offer of [{id:'20246',platform:'windows'},{id:'20237',platform:'windows_mac'}]){
 const listeners={},data=[],storage={},attrs={href:`/star-trek-fleet-command/play?offer=${offer.id}`,target:'_blank','data-offer-id':offer.id,'data-placement':'banner_sidebar'};
 const link={style:{},classList:{add(){},remove(){}},get href(){return new URL(attrs.href,'https://nexrivium.com').href},set href(v){attrs.href=v},get target(){return attrs.target},getAttribute:k=>attrs[k]||'',setAttribute:(k,v)=>attrs[k]=v,hasAttribute:k=>k in attrs,closest:()=>null,innerText:'PLAY FREE'};
 const c={URL,Set,Map,Date,Math,isEUMarket:true,userCountry:'FR',hasGtm:true,location:{origin:'https://nexrivium.com',pathname:'/guides/example',href:'https://nexrivium.com/guides/example'},navigator:{userAgent:ua,maxTouchPoints:touch},document:{cookie:'',title:'Example',readyState:'complete',querySelectorAll:()=>[link],addEventListener:(k,v)=>listeners[k]=v},localStorage:{getItem:()=>consent,setItem(){}},sessionStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},setTimeout(){},addEventListener(){},console:{log(){},warn(){}},dataLayer:{push:x=>data.push(x)},nxOfferPlatforms:{[offer.id]:offer.platform},nxMeasurement:{measurementId:'G-TEST',context:{page_type:'article'}}};c.window=c;
 vm.runInNewContext(`(function(){${consentCode}})()`,c);
 assert.equal(typeof c.gtag,'function','Google sender must survive Astro define:vars scope');
 vm.runInNewContext(`(function(){${clickCode}})()`,c);
 let prevented=false;
 listeners.click({type:'click',button:0,target:{closest:()=>link},preventDefault(){prevented=true},stopImmediatePropagation(){}});
 assert.equal(prevented,false,'Consent and analytics must not cancel first navigation');
 const eligible=os==='windows'||os==='mac'&&offer.platform==='windows_mac';
 const conversions=data.filter(x=>['go2offer','go2offer_all'].includes(x.event));
 assert.equal(conversions.length,eligible?1:0,'Exactly one eligible desktop conversion');
 if(eligible)assert.equal(conversions[0].event,offer.platform==='windows_mac'?'go2offer_all':'go2offer');
 const analytics=data.filter(x=>x[0]==='event'&&x[1]==='go2offer');
 assert.equal(analytics.length,eligible?1:0,'Single GA4 event for eligible clicks only');
 if(eligible){assert.equal(analytics[0][2].send_to,'G-TEST');assert.equal(analytics[0][2].device_os,os);}
 cases++;
}
console.log(`PASS affiliate contract: ${cases} OS/consent/offer cases, real scoped initialization, one conversion, navigation preserved`);
