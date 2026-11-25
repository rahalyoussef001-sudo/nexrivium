import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const pages = ['archive/legacy-landing-pages-20261029/arknights-endfield/index.html', 'archive/legacy-landing-pages-20261029/arknights-endfield/v2/index.html'];
const countries = {
  JP: 'ja', CA: 'en', US: 'en', AT: 'de', CH: 'de', DE: 'de', HK: 'zh', MO: 'zh', TW: 'zh',
  BG: 'bg', CY: 'el', CZ: 'cs', DK: 'da', EE: 'et', ES: 'es', FI: 'fi', GR: 'el', HR: 'hr',
  HU: 'hu', IE: 'en', IS: 'is', IT: 'it', LT: 'lt', LU: 'fr', LV: 'lv', MC: 'fr', NL: 'nl',
  NO: 'no', PL: 'pl', PT: 'pt', RO: 'ro', SE: 'sv', SI: 'sl', SK: 'sk', VA: 'it', AU: 'en',
  BE: 'nl', FR: 'fr', GB: 'en', NZ: 'en', SG: 'en', RU: 'ru'
};
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, `${page}: inline script`);
  new vm.Script(script);
  assert.match(html, /<a class="cta" data-i18n="cta" href="#go2offer#" rel="sponsored nofollow">[^<]+<\/a>/);
  for (const [country, expected] of Object.entries(countries)) {
    const elements = Object.fromEntries(['reward', 'headline', 'cta', 'windows', 'free', 'purchases']
      .map(key => [key, { dataset: { i18n: key }, textContent: '' }]));
    const facts = { setAttribute() {} };
    const cardVideo = { setAttribute() {} };
    const listeners = {};
    const cta = { dataset: { i18n: 'cta' }, textContent: '', addEventListener(type, handler) { listeners[type] = handler; }, getAttribute() { return '#go2offer#'; } };
    elements.cta = cta;
    const beacons = [];
    const document = {
      cookie: '_fbp=fb.1.123456.789012',
      documentElement: { lang: 'en' },
      querySelectorAll(selector) { return selector === 'video' ? [{ play() { return Promise.resolve(); } }] : Object.values(elements); },
      querySelector(selector) { return selector === '.facts' ? facts : selector === '.media video' ? cardVideo : cta; },
      createElement() { return {}; }, head: { appendChild() {} }
    };
    const location = { hostname: 'afb.nexrivium.com', origin: 'https://afb.nexrivium.com', pathname: '/lp/arknights-endfield/', search: '' };
    const window = {};
    const navigator = { languages: ['en-US'], language: 'en-US', sendBeacon: (url, blob) => { beacons.push({ url, blob }); return true; } };
    const fetch = async () => ({ ok: true, json: async () => ({ geo_country: country }) });
    vm.runInNewContext(script, { document, location, window, navigator, fetch, setTimeout, Date, Object, Promise, URLSearchParams, Blob });
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(document.documentElement.lang, expected, `${page}: ${country}`);
    assert.ok(elements.headline.textContent.length && elements.reward.textContent.length && cta.textContent.length, `${page}: translated text ${country}`);
    assert.ok(listeners.click, `${page}: click listener`);
    listeners.click({ type: 'click', currentTarget: cta, preventDefault() {} });
    const pixelEvent = window.fbq.queue.find(args => args[0] === 'trackSingleCustom' && args[2] === 'go2offer' && args[1] === '1055643533965728');
    assert.ok(pixelEvent, `${page}: pixel event ${country}`);
    assert.equal(beacons.length, 1, `${page}: server event ${country}`);
    const serverEvent = JSON.parse(await beacons[0].blob.text());
    assert.equal(serverEvent.game, 'endfield');
    assert.equal(serverEvent.event_name, 'go2offer');
    assert.equal(serverEvent.event_id, pixelEvent[4].eventID, `${page}: matching event IDs ${country}`);
    listeners.click({ type: 'click', currentTarget: cta, preventDefault() {} });
    assert.equal(beacons.length, 1, `${page}: duplicate click suppressed ${country}`);
  }
}
console.log(`PASS: ${pages.length} pages × ${Object.keys(countries).length} countries; translations and deduplicated browser/server go2offer clicks`);
