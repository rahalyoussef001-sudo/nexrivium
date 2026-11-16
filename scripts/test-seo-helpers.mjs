import assert from 'node:assert/strict';
import { faqPageJsonLd, hreflangAlternates, toIso8601 } from '../src/lib/seo.ts';

assert.equal(toIso8601('2026-11-11 00:03:49'), '2026-11-11T00:03:49Z');
assert.equal(toIso8601('2026-11-16T00:21:28.648Z'), '2026-11-16T00:21:28Z');
assert.equal(toIso8601('2026-10-09'), '2026-10-09');
assert.equal(toIso8601(''), undefined);

const alternates = hreflangAlternates([
  { language: 'en', route_path: '/reviews/game' },
  { language: 'fr', route_path: '/fr/reviews/game' },
  { language: 'en', route_path: '/reviews/game-dup' },
  { language: 'FR', route_path: '/fr/reviews/dup' },
], 'https://nexrivium.com');
assert.deepEqual(alternates.map((a) => a.lang), ['en', 'fr', 'x-default']);
assert.equal(alternates.find((a) => a.lang === 'en').href, 'https://nexrivium.com/reviews/game');
assert.equal(alternates.find((a) => a.lang === 'x-default').href, 'https://nexrivium.com/reviews/game');

const faq = faqPageJsonLd(['Q1?', 'Q2?'], ['A1', 'A2']);
assert.equal(faq['@type'], 'FAQPage');
assert.equal(faq.mainEntity.length, 2);
assert.equal(faqPageJsonLd(['Q'], ['']), null);

console.log('PASS SEO helpers: ISO dates, deduped hreflang, FAQPage');
