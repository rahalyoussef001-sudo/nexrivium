import manifest from '../data/editorial-media.json';
import {parseDocument} from 'htmlparser2';
import {findAll} from 'domutils';
import render from 'dom-serializer';

export interface EditorialImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  type: string;
  credit?: string;
}

type ImageRecord = Omit<EditorialImage, 'alt'> & {alt?: string};
const metadata: Record<string, ImageRecord> = manifest.metadata;
const replacements: Record<string, string> = manifest.replacements;
const games: Record<string, ImageRecord> = manifest.games;

/** Only our own media URLs are eligible for an exact-path rendition mapping. */
function localMediaPath(src?: string | null): string | undefined {
  if (!src) return undefined;
  try {
    const url = new URL(src, 'https://nexrivium.com');
    if (!['nexrivium.com', 'www.nexrivium.com', 'media.nexrivium.com'].includes(url.hostname)
      || !['https:', 'http:'].includes(url.protocol) || url.username || url.password
      || url.search || url.hash || (url.port && !['80', '443'].includes(url.port))) return undefined;
    return url.hostname === 'media.nexrivium.com' ? `/media${url.pathname}` : url.pathname;
  } catch { return undefined; }
}

/** Dimensions are measured, never inferred from a filename or made up for unknown URLs.
 * Exact known assets can return a newly published optimized rendition in `src`.
 */
export function editorialImageMetadata(src?: string | null, alt?: string | null): EditorialImage | undefined {
  const path = localMediaPath(src);
  if (!path) return undefined;
  const target = replacements[path] || path;
  const image = metadata[target];
  if (!image) return undefined;
  return {...image, alt: alt?.trim() || image.alt || 'Nexrivium editorial illustration'};
}

interface ArticleMediaContext {
  cover?: string | null;
  cover_alt?: string | null;
  gameSlug?: string | null;
  slug?: string | null;
  route_path?: string | null;
  title?: string | null;
}

function contextGame(article: ArticleMediaContext, fallbackGame?: string): string | undefined {
  const explicit = article.gameSlug || fallbackGame;
  if (explicit && games[explicit]) return explicit;
  const route = `${article.route_path || ''}/${article.slug || ''}`.toLowerCase();
  const routeNames: Record<string, RegExp> = {
    'arknights-endfield': /(?:^|\/)(?:arknights-endfield|endfield-pc-installation)(?:\/|$)/,
    'enlisted': /(?:^|\/)enlisted(?:\/|$)/,
    'war-thunder': /(?:^|\/)war-thunder(?:\/|$)/,
    'where-winds-meet': /(?:^|\/)(?:where-winds-meet|where-winds-meet-windows-installation)(?:\/|$)/,
    'raid-shadow-legends': /(?:^|\/)(?:raid-shadow-legends|raid-shadow-legends-pc)(?:\/|$)/,
    'genshin-impact': /(?:^|\/)(?:genshin-impact|genshin-impact-windows-installation)(?:\/|$)/,
    'mech-arena': /(?:^|\/)(?:mech-arena|mech-arena-desktop-installation)(?:\/|$)/,
  };
  return Object.keys(routeNames).find(game => routeNames[game].test(route));
}

/** Replace only missing/generic covers and the two audited low-resolution covers.
 * A valid contextual editorial photo is preserved; this is not a game-wide override.
 */
export function resolveEditorialMedia(article: ArticleMediaContext, fallbackGame?: string): EditorialImage | undefined {
  const path = localMediaPath(article.cover);
  const game = contextGame(article, fallbackGame);
  const generic = !article.cover || /^\/assets\/(?:logo(?:-square)?\.(?:png|svg)|og-default\.png)$/.test(path || '');
  const tooSmall = (game === 'enlisted' && /^\/(?:media\/)?(?:wp-content\/uploads\/2026\/09\/26\/enlisted-cover\.jpg|seo\/2026-11-07\/cards\/enlisted\.webp)$/.test(path || ''))
    || (game === 'war-thunder' && /^\/(?:media\/)?(?:wp-content\/uploads\/2026\/09\/26\/war-thunder-cover\.png|seo\/2026-11-07\/cards\/war-thunder\.webp)$/.test(path || ''));
  if (game && games[game] && (generic || tooSmall)) {
    const image = games[game];
    // Do not reuse a stale cover alt that described the replaced logo/tiny image.
    return {...image, alt: image.alt || article.title || 'Official game artwork'};
  }
  return editorialImageMetadata(article.cover, article.cover_alt || article.title);
}

/** Stored hero markup can carry its own stale poster, independently of a.cover. */
export function resolveEditorialHeroHtml(html: string, article: ArticleMediaContext, fallbackGame?: string): string {
  if (!html || !/<video\b/i.test(html)) return html;
  const document = parseDocument(html);
  let changed = false;
  for (const video of findAll(node => node.type === 'tag' && node.name === 'video', document.children)) {
    if (video.type !== 'tag') continue;
    const poster = resolveEditorialMedia({...article, cover: video.attribs.poster || undefined}, fallbackGame);
    if (poster && poster.src !== video.attribs.poster) {
      video.attribs.poster = poster.src;
      changed = true;
    }
  }
  return changed ? render(document, {encodeEntities: 'utf8'}) : html;
}
