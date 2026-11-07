import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:4322';
const checks = [];
for (const [path, type] of [
  ['/', 'home'], ['/guides', 'category'], ['/hardware', 'category'], ['/reviews', 'category'], ['/news', 'category'],
  ['/hardware/rtx-5080-5090-best-settings', 'article'], ['/guides/once-human-stardust', 'article'],
  ['/ja/guides/endfield-pc-installation', 'installation_guide'], ['/fr/guides/nte-steam-windows', 'installation_guide'],
  ['/about', 'editorial'], ['/authors', 'author_index'], ['/search?q=measurement-test', 'search'], ['/404', 'not_found'],
]) {
  const response = await fetch(base + path);
  const html = await response.text();
  assert.equal(response.status, type === 'not_found' ? 404 : 200, `${path}: status`);
  assert.ok(new RegExp('"page_type"\\s*:\\s*"' + type + '"').test(html), `${path}: context`);
  assert.equal((html.match(/src="\/analytics\/site.js"/g) || []).length, 1, `${path}: shared layer once`);
  assert.ok(html.includes('measurement_version'), `${path}: version`);
  assert.ok(!html.includes('data-campaign-revision\"]') || !html.includes('WeakSet'), `${path}: legacy observer not mounted`);
  checks.push({ path, status: response.status, pageType: type, context: true, sharedLayer: true });
}
for (const path of ['/analytics/site.js', '/analytics/landing.js']) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', /javascript/);
}
for (const path of ['/lp/mech-arena/', '/lp/nte-reward/', '/lp/arknights-endfield/', '/lp/arknights-endfield/v2/']) {
  const response = await fetch(base + path);
  const html = await response.text();
  assert.equal(response.status, 200, path);
  assert.equal((html.match(/src="\/analytics\/landing.js"/g) || []).length, 1, `${path}: landing bootstrap once`);
  checks.push({ path, status: response.status, pageType: 'landing', bootstrap: true });
}
const scope = new URL(base).hostname === 'nexrivium.com' ? 'live' : 'local';
writeFileSync(`scratch/measurement-pages-${scope}-20261026.json`, JSON.stringify({ base, checkedAt: new Date().toISOString(), checks }, null, 2));
console.log(`PASS: ${checks.length} model/landing pages and both scripts. HTML checks only; no Google or partner events sent.`);
