/** Shared SEO helpers: ISO dates, hreflang dedupe, FAQ JSON-LD. */
import { isIndexableLocale } from './locales';

/** Normalize DB timestamps to ISO 8601 (UTC when time is present). */
export function toIso8601(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const spaced = trimmed.includes(' ') && !trimmed.includes('T') ? trimmed.replace(' ', 'T') : trimmed;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(spaced)) {
    if (/(?:Z|[+-]\d{2}:\d{2})$/.test(spaced)) return spaced.replace(/\.\d+(?=Z|[+-])/, '');
    return `${spaced.replace(/\.\d+$/, '')}Z`;
  }
  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) return new Date(parsed).toISOString().replace(/\.\d{3}Z$/, 'Z');
  return undefined;
}

/** Deduplicated hreflang list (indexable locales only); English (or first) is also x-default. */
export function hreflangAlternates(
  variants: { language: string; route_path: string }[],
  site: string | URL = 'https://nexrivium.com',
): { lang: string; href: string }[] {
  const byLang = new Map<string, string>();
  for (const variant of variants) {
    const lang = String(variant.language || '').toLowerCase();
    if (!lang || !variant.route_path || !isIndexableLocale(lang) || byLang.has(lang)) continue;
    byLang.set(lang, new URL(variant.route_path, site).href);
  }
  const alternates = [...byLang.entries()].map(([lang, href]) => ({ lang, href }));
  const defaultHref = byLang.get('en') || alternates[0]?.href;
  if (defaultHref) alternates.push({ lang: 'x-default', href: defaultHref });
  return alternates;
}

const TRAILING_TITLE_STOPWORDS = /(?:\s+(?:&|and|or|for|with|of|in|on|to|the|a|an)|[\s,:;—–\/-]+)+$/i;

/** Format an HTML <title> within maxLength chars, preferring clean clause boundaries over mid-word ellipsis. */
export function formatSeoTitle(title?: string | null, brand = 'Nexrivium', maxLength = 60): string {
  const clean = String(title || '').replace(/\s+/g, ' ').trim();
  if (!clean) return brand;
  const branded = `${clean} — ${brand}`;
  if (branded.length <= maxLength) return branded;
  if (clean.length <= maxLength) return clean;

  // Prefer trimming at a natural clause boundary so SERP titles never end with dangling words like "and Frame…".
  let bestClause = '';
  for (const sep of [' — ', ' | ', ': ', ', ', ' & ', ' and ']) {
    let idx = clean.indexOf(sep);
    while (idx !== -1) {
      const part = clean.slice(0, idx).replace(TRAILING_TITLE_STOPWORDS, '').trim();
      if (part.length >= 28 && part.length <= maxLength && part.length > bestClause.length) {
        bestClause = part;
      }
      idx = clean.indexOf(sep, idx + sep.length);
    }
  }
  if (bestClause) {
    const brandedClause = `${bestClause} — ${brand}`;
    return brandedClause.length <= maxLength ? brandedClause : bestClause;
  }

  const candidate = clean.slice(0, maxLength - 1);
  const lastSpace = candidate.lastIndexOf(' ');
  const trimmed = candidate
    .slice(0, lastSpace > 24 ? lastSpace : maxLength - 1)
    .replace(TRAILING_TITLE_STOPWORDS, '')
    .trimEnd();
  return `${trimmed || candidate.trimEnd()}…`;
}

/** FAQPage JSON-LD from parallel question/answer arrays. */
export function faqPageJsonLd(questions: string[], answers: string[]) {
  const mainEntity = questions
    .map((question, index) => {
      const answer = answers[index];
      if (!question?.trim() || !answer?.trim()) return null;
      return {
        '@type': 'Question',
        name: question.trim(),
        acceptedAnswer: { '@type': 'Answer', text: answer.trim() },
      };
    })
    .filter(Boolean);
  if (!mainEntity.length) return null;
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity };
}
