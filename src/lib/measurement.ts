export const MEASUREMENT_VERSION = '2026-10-26';
const categories = new Set(['guides', 'hardware', 'reviews', 'news']);
const languages = new Set([
  'en', 'ar', 'cs', 'da', 'de', 'es', 'fi', 'fr', 'id', 'it', 'ja', 'ko', 'ms',
  'nb', 'nl', 'pl', 'pt', 'ro', 'ru', 'sv', 'th', 'tr', 'uk', 'vi', 'zh-tw',
]);
const games: [RegExp, string][] = [
  [/arena-breakout-infinite/, 'arena-breakout-infinite'],
  [/endfield/, 'arknights-endfield'],
  [/enlisted/, 'enlisted'],
  [/foundation-galactic-frontier/, 'foundation-galactic-frontier'],
  [/genshin/, 'genshin-impact'],
  [/infinity-kingdom/, 'infinity-kingdom'],
  [/mu-dark-epoch/, 'mu-dark-epoch'],
  [/aniimo/, 'aniimo'],
  [/once-human/, 'once-human'],
  [/(?:^|-)nte(?:-|$)|neverness-to-everness/, 'neverness-to-everness'],
  [/nikke/, 'nikke-goddess-of-victory'],
  [/project-entropy/, 'project-entropy'],
  [/ragnarok-online|ragnarok/, 'ragnarok-online'],
  [/(?:^|-)raid(?:-|$)|raid-shadow-legends/, 'raid-shadow-legends'],
  [/rise-of-kingdoms/, 'rise-of-kingdoms'],
  [/soul-land/, 'soul-land-awakening-world'],
  [/star-trek/, 'star-trek-fleet-command'],
  [/three-kingdoms/, 'three-kingdoms-strategy-for-the-world'],
  [/tiles-survive/, 'tiles-survive'],
  [/war-thunder/, 'war-thunder'],
  [/where-winds-meet/, 'where-winds-meet'],
  [/world-of-sea-battle/, 'world-of-sea-battle'],
  [/world-of-tanks/, 'world-of-tanks-heat'],
  [/wuthering-waves/, 'wuthering-waves'],
  [/zenless-zone-zero|zenless/, 'zenless-zone-zero'],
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
