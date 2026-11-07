import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const v=JSON.parse(fs.readFileSync('scratch/affiliate-gtm-draft-20261029.json','utf8')).containerVersion;
const resolve=(s,e)=>s==='{{_event}}'?e.event:s.replace(/\{\{dlv - ([^}]+)\}\}/g,(_,key)=>String(e[key]||''));
function matches(f,e){const p=Object.fromEntries(f.parameter.map(p=>[p.key,p.value]));return f.type==='equals'?resolve(p.arg0,e)===p.arg1:new RegExp(p.arg1,p.ignore_case==='true'?'i':'').test(resolve(p.arg0,e));}
const triggered=(id,e)=>{const t=v.trigger.find(t=>t.triggerId===id);return [...t.customEventFilter||[],...t.filter||[]].every(f=>matches(f,e));};
const tag=v.tag.find(t=>t.tagId==='37');let cases=0;
for(const platform of ['windows','windows_mac'])for(const os of ['windows','mac','other'])for(const placement of ['article_cta','banner_sidebar','sponsored_popup','tracking_diagnostic']){
 const eligible=os==='windows'||platform==='windows_mac'&&os==='mac';
 const event={event:eligible?(platform==='windows'?'go2offer':'go2offer_all'):'offer_click_ineligible',offer_platform:platform,device_os:os,placement};
 const fires=tag.firingTriggerId.some(id=>triggered(id,event))&&!tag.blockingTriggerId.some(id=>triggered(id,event));
 assert.equal(fires,eligible&&placement!=='tracking_diagnostic',`${platform}/${os}/${placement}`);cases++;
}
assert.ok(v.tag.find(t=>t.tagId==='13').paused,'No second GA4 emitter');
for(const id of ['21','30']){
 const code=v.tag.find(t=>t.tagId===id).parameter.find(p=>p.key==='html').value.replace(/<\/?script>/g,'').replace(/\{\{[^}]+\}\}/g,'test');
 let calls=0;const c={window:{},localStorage:{getItem:()=>null},document:{cookie:'',createElement:()=>({}),getElementsByTagName:()=>[{parentNode:{insertBefore(){calls++;}}}]},fbq(){calls++;}};c.window=c;c.addEventListener=()=>{};
 vm.runInNewContext(code,c);assert.equal(calls,0,'Meta must not start without explicit grant');
}
console.log(`PASS GTM draft: ${cases} platform/OS/placement cases, diagnostics excluded, Meta guards, single GA4 owner`);
