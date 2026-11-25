import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
const code = layout.slice(layout.indexOf('      function isInternalOfferUrl'), layout.indexOf('      // Strict Anti-Double Click Protection'));
for (const isEUMarket of [true, false]) for (const consent of ['granted', 'denied', null]) {
  const stored = {};
  const link = {href:'https://nexrivium.com/nte/play', getAttribute:()=>'', setAttribute(){}};
  const context = {
    isEUMarket, URL, Set,
    localStorage:{getItem:()=>consent},
    sessionStorage:{getItem:key=>stored[key]||null, setItem:(key,value)=>stored[key]=value},
    location:{href:'https://nexrivium.com/guide?gclid=test-click&gbraid=test-braid&wbraid=test-web',origin:'https://nexrivium.com'},
    document:{readyState:'complete',querySelectorAll:()=>[link]}, addEventListener(){}
  };
  context.window=context;
  vm.runInNewContext(code,context);
  const allowed = consent === 'granted' || (!isEUMarket && consent === null);
  for(const key of ['gclid','gbraid','wbraid']) assert.equal(new URL(link.href).searchParams.has(key),allowed,`${isEUMarket} ${consent} ${key}`);
  assert.equal(new URL(link.href).pathname,'/nte/play');
}
console.log('PASS: browser region/choice combinations preserve navigation and attribution unless denied. No network.');
