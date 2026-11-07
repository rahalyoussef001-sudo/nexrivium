import fs from 'node:fs';
const audit=JSON.parse(fs.readFileSync('scratch/deep-google-audit-20261028.json','utf8'));
const live=structuredClone(audit.configuration.gtmLive.data);
const tag=id=>live.tag.find(t=>t.tagId===id);
const trigger=id=>live.trigger.find(t=>t.triggerId===id);
const filter=(field,value,type='equals')=>({type,parameter:[{type:'template',key:'arg0',value:field},{type:'template',key:'arg1',value}]});
trigger('8').filter=[filter('{{dlv - device_os}}','windows'),filter('{{dlv - offer_platform}}','windows')];
trigger('42').filter=[filter('{{dlv - device_os}}','^(windows|mac)$','matchRegex'),filter('{{dlv - offer_platform}}','windows_mac')];
trigger('39').customEventFilter=[filter('{{_event}}','^(go2offer|go2offer_all)$','matchRegex')];
tag('37').firingTriggerId=['8','42'];
tag('37').name='Google Ads - Desktop affiliate click (primary offer platform contract)';
// One emitted conversion per click now makes the two triggers mutually exclusive.
for(const id of ['21','24','33'])tag(id).firingTriggerId=['8','42'];
for(const id of ['21','30']){
 const html=tag(id).parameter.find(p=>p.key==='html');
 html.value=html.value.replace(/var c = localStorage.getItem\("rp-consent"\);[\s\S]*?if \(c !== "granted" && document.cookie.indexOf\("rp-consent=denied"\) !== -1\) return;/,'if (localStorage.getItem("rp-consent") !== "granted") return;');
 html.value=html.value.replace('return document.cookie.indexOf("rp-consent=denied") === -1;','return false;').replace('catch(e) { return true; }','catch(e) { return false; }');
}
const dimensions=['page_type','content_category','game_slug','content_language','measurement_version'];
let next=Math.max(...live.variable.map(v=>Number(v.variableId)||0))+1;
for(const name of [...dimensions,'offer_platform'])if(!live.variable.some(v=>v.name===`dlv - ${name}`))live.variable.push({name:`dlv - ${name}`,type:'v',variableId:String(next++),parameter:[{type:'integer',key:'dataLayerVersion',value:'2'},{type:'template',key:'name',value:name}]});
tag('15').parameter=tag('15').parameter.filter(p=>p.key!=='configSettingsTable');
tag('15').parameter.push({type:'list',key:'configSettingsTable',list:dimensions.map(name=>({type:'map',map:[{type:'template',key:'parameter',value:name},{type:'template',key:'parameterValue',value:`{{dlv - ${name}}}`}]}))});
// No duplicate GA4 sender and no accidental activation of the obsolete conversion.
tag('13').paused=true;tag('27').paused=true;
const draft={exportFormatVersion:2,exportTime:new Date().toISOString(),containerVersion:live};
const out='scratch/affiliate-gtm-draft-20261029.json';fs.writeFileSync(out,JSON.stringify(draft,null,2));
fs.writeFileSync('scratch/affiliate-gtm-draft-summary-20261029.json',JSON.stringify({status:'DRAFT_NOT_PUBLISHED',basedOnVersion:live.containerVersionId,basedOnFingerprint:live.fingerprint,sourceCheckedAt:audit.checkedAt,changes:['Native conversion accepts the single event selected by offer platform','Trigger filters enforce OS and offer platform','Diagnostic exclusion covers both events','Meta requires explicit granted','GA4 page context passed to Google tag','Duplicate GA4 and obsolete Ads tag stay paused']},null,2));
console.log(`Prepared private GTM draft from version ${live.containerVersionId}; no remote mutation.`);
