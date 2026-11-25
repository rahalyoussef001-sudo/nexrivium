import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const layout=readFileSync('src/layouts/BaseLayout.astro','utf8');
const marker='define:vars={{ isEUMarket, userCountry }}>';
const code=layout.split(marker)[1].split('</script>')[0];
assert.ok(layout.indexOf(marker)<layout.indexOf('<!-- Google Tag Manager ('));
for(const isEUMarket of [true,false]) for(const saved of [null,'denied','granted','invalid']) {
  const context={isEUMarket,userCountry:isEUMarket?'FR':'JP',localStorage:{getItem:()=>saved}};
  context.window=context;
  vm.runInNewContext(`(function(){${code}})()`,context);
  const commands=context.dataLayer.map(args=>Array.from(args));
  const expected=['granted','denied'].includes(saved)?saved:isEUMarket?'denied':'granted';
  assert.equal(commands[0][0],'consent');
  assert.equal(commands[0][1],'default');
  for(const key of ['ad_storage','analytics_storage','ad_user_data','ad_personalization']) assert.equal(commands[0][2][key],expected);
  assert.equal(commands[0][2].wait_for_update,500);
  assert.deepEqual(commands[1],['set','url_passthrough',true]);
  assert.deepEqual(commands[2],['set','ads_data_redaction',true]);
}
const deniedStorage={isEUMarket:true,userCountry:'FR',localStorage:{getItem(){throw Error('blocked')}}};
deniedStorage.window=deniedStorage;
vm.runInNewContext(`(function(){${code}})()`,deniedStorage);
assert.equal(deniedStorage.dataLayer[0][2].ad_storage,'denied');
console.log('PASS: regional consent defaults, explicit refusal, invalid/blocked storage, cookieless URL passthrough and Ads redaction queued before Google tags. No network.');
