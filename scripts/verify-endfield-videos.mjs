import { writeFileSync } from 'node:fs';
const root = 'https://nexrivium.com';
const results = [];
for (const name of ['preview-20261006.mp4', 'site-film.mp4']) {
  const url = `${root}/media/official/endfield/2026-10-07/${name}`;
  for (const options of [{ method: 'HEAD' }, { headers: { Range: 'bytes=0-1023' } }]) {
    const response = await fetch(url, options);
    const bytes = (await response.arrayBuffer()).byteLength;
    const expected = options.method ? 200 : 206;
    if (response.status !== expected || (!options.method && bytes !== 1024)) throw new Error(`${name}: ${response.status} / ${bytes}`);
    results.push({ url, method: options.method || 'GET', status: response.status, bytes, contentType: response.headers.get('content-type'), contentRange: response.headers.get('content-range') });
  }
}
for (const name of ['preview-20261006.jpg', 'site-film.jpg']) {
  const response = await fetch(`${root}/media/official/endfield/2026-10-07/${name}`, { method: 'HEAD' });
  if (response.status !== 200) throw new Error(`${name}: ${response.status}`);
  results.push({ name, status: response.status });
}
const page = await fetch(`${root}/ja/guides/endfield-pc-installation`);
const html = await page.text();
if (page.status !== 200 || !html.includes('公式サイトの映像') || (html.match(/<video /g) || []).length !== 2) throw new Error('Article markup or Japanese heading missing');
results.push({ article: page.status, videos: 2, japaneseHeading: true });
writeFileSync('audits/nexrivium/media/2026-10-07/live-video-checks.json', JSON.stringify(results, null, 2));
console.log('Article, two videos, posters and HTTP range playback checks passed.');
