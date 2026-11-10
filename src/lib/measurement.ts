export const MEASUREMENT_VERSION = '2026-10-26';
const categories = new Set(['guides', 'hardware', 'reviews', 'news']);
const languages = new Set(['en', 'fr', 'de', 'it', 'pl', 'ja', 'ko', 'zh-tw']);
const games: [RegExp, string][] = [
  [/once-human/, 'once-human'], [/endfield/, 'arknights-endfield'],
  [/(?:^|-)nte(?:-|$)|neverness-to-everness/, 'neverness-to-everness'],
  [/where-winds-meet/, 'where-winds-meet'], [/mech-arena/, 'mech-arena'],
  [/genshin/, 'genshin-impact'], [/raid-shadow-legends/, 'raid-shadow-legends'],
  [/star-trek/, 'star-trek-fleet-command'], [/mu-dark-epoch/, 'mu-dark-epoch'],
  [/aniimo/, 'aniimo'],
];

/** Bounded report dimensions. No query strings, titles or visitor identifiers. */
export function measurementContext(pathname: string, options: {
  lang?: string; pageType?: string; gameSlug?: string; status?: number;
} = {}) {
  const parts = pathname.toLowerCase().split('/').filter(Boolean);
  const localized = languages.has(parts[0]) || parts.length >= 3 && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(parts[0]) && categories.has(parts[1]);
  const language = options.lang || (localized ? parts[0] : 'en');
  if (localized) parts.shift();
  const category = categories.has(parts[0]) ? parts[0] : 'none';
  let pageType = options.pageType;
  if (!pageType) {
    if (options.status === 404 || parts[0] === '404') pageType = 'not_found';
    else if (!parts.length) pageType = 'home';
    else if (parts[0] === 'lp') pageType = 'landing';
    else if (parts[0] === 'search') pageType = 'search';
    else if (parts[0] === 'authors') pageType = parts.length > 1 ? 'author' : 'author_index';
    else if (category !== 'none' && parts.length === 1) pageType = 'category';
    else if (category === 'guides' && localized) pageType = 'installation_guide';
    else if (category !== 'none') pageType = 'article';
    else pageType = 'editorial';
  }
  const game = options.gameSlug || games.find(([pattern]) => pattern.test(parts.at(-1) || ''))?.[1] || 'none';
  return {
    page_type: pageType, content_category: category, game_slug: game,
    content_language: language, measurement_version: MEASUREMENT_VERSION,
  };
}
