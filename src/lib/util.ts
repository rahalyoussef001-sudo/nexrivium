import { offerGameSlug } from './offer-geo';
import sanitizeHtml from 'sanitize-html';

export function badgeClass(catSlug: string): string {
  switch (catSlug) {
    case 'news': return 'badge success';
    case 'reviews': return 'badge info';
    case 'setup': return 'badge warning';
    default: return 'badge';
  }
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export function fmtDate(iso?: string | null): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const [, y, mo, d] = m;
  return `${MONTHS[parseInt(mo, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

export function slugifyHeading(s: string): string {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[^;]+;/g, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-$/g, '');
}

/** Parse HTML before validating URLs, including entity-encoded protocols. */
export function sanitizeEditorialHtml(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'video', 'source', 'details', 'summary'],
    allowedAttributes: {
      '*': ['id', 'class', 'style', 'title', 'lang', 'dir', 'aria-label', 'aria-hidden', 'translate', 'data-astro-cid-*'],
      a: ['href', 'target', 'rel', 'hreflang', 'aria-current', 'data-offer-id', 'data-tracking-slug', 'data-placement', 'data-game-name'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding', 'fetchpriority'],
      video: ['src', 'poster', 'controls', 'muted', 'loop', 'playsinline', 'preload', 'width', 'height'],
      source: ['src', 'type'],
      td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan', 'scope'],
      ol: ['start'], time: ['datetime'], details: ['open'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'], video: ['http', 'https'], source: ['http', 'https'] },
    allowProtocolRelative: false,
    // Preserve editorial presentation without permitting CSS URLs or expressions.
    allowedStyles: { '*': {
      color: [/^(?:#[\da-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\)|var\(--[a-z-]+(?:,\s*#[\da-f]+)?\))$/i],
      'background-color': [/^(?:#[\da-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i],
      'text-align': [/^(?:left|right|center|justify)$/],
      'font-weight': [/^(?:normal|bold|[1-9]00)$/],
      'font-size': [/^\d+(?:\.\d+)?(?:px|rem|em|%)$/],
      'text-decoration': [/^(?:none|underline|line-through)$/],
      'margin': [/^[\d\s.pxrem%auto-]+$/], 'padding': [/^[\d\s.pxrem%-]+$/],
    } },
  });
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

/**
 * Normalise le contenu HTML stocké en base :
 * 1. Supprime les collisions de classes de layout (.article-body, .article-layout, .container)
 * 2. Enveloppe tous les <table> dans un <div class="table-responsive">
 * 3. Élimine les doublons d'encarts de disclosure bruts au début du texte
 * 4. Répare les balises <div> non fermées
 */
export function normalizeArticleHtml(html: string): string {
  if (!html) return '';

  let normalized = sanitizeEditorialHtml(html);

  // The page template owns the only H1. Imported article headings are demoted.
  normalized = normalized.replace(/<h1(\b[^>]*)>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>');

  // Repair legacy category links still present in stored editorial HTML.
  const canonicalCategories: Record<string, string> = {
    'nte-guide-debutant': 'guides',
    'mechanical-keyboard-guide-2026': 'hardware',
    'endfield-logistique': 'guides',
    'once-human-stardust': 'guides',
    'best-pc-rpgs-2026': 'guides',
    'windows-11-fps-optimization-guide': 'hardware',
    'nte-tier-list': 'guides',
    'rtx-5080-5090-best-settings': 'hardware',
    'best-gaming-mice-2026': 'guides',
    'best-pc-gaming-gear-2026': 'hardware',
    'gaming-industry-trends-2026': 'news',
    'dlss-4-vs-fsr-4-frame-generation-showdown': 'hardware',
    'where-winds-meet-fps-guide': 'guides',
    'unreal-engine-5-future': 'news',
    'oled-gaming-monitors-2026': 'hardware',
  };
  normalized = normalized.replace(/href=(["'])\/(?:reviews|hardware|guides|news)\/([a-z0-9-]+)\1/gi, (match, quote, slug) => {
    const category = canonicalCategories[slug];
    return category ? `href=${quote}/${category}/${slug}${quote}` : match;
  });

  // Route known AFBooster links through the first-party click tracker.
  const offerCodes: Record<string, string> = {
    '2J2B7': 'nte', '2J1A2': 'once-human', '2J1A6': 'arknights-endfield',
    '2J1J9': 'where-winds-meet', '2J2E9': 'war-thunder',
    '2J2F0': 'world-of-tanks-heat', '2J2D3': 'raid-shadow-legends',
    '2J2C7': 'star-trek-fleet-command', '2J2C5': 'rise-of-kingdoms',
  };
  normalized = normalized.replace(/href=(["'])(https?:\/\/afb\.nexi?rivium\.com\/[^"']+)\1/gi, (match, quote, url) => {
    const code = Object.keys(offerCodes).find((candidate) => url.includes(`/${candidate}/`) || url.endsWith(`/${candidate}`));
    return code ? `href=${quote}/${offerCodes[code]}/play?placement=article_content${quote}` : match;
  });
  normalized = normalized.replace(/href=(["'])(?:https?:\/\/nexrivium\.com)?\/go\/([a-z0-9-]+)\/?([^"']*)\1/gi,
    (_, quote, slug, suffix) => `href=${quote}/${slug}/play${suffix}${quote}`);
  // Imported partner links for any catalogue game may identify their offer by data attributes.
  normalized = normalized.replace(/<a\b[^>]*>/gi, (tag) => {
    const href = tag.match(/href=(["'])(https?:\/\/afb\.nexi?rivium\.com\/[^"']+)\1/i);
    if (!href) return tag;
    const tracking = tag.match(/data-tracking-slug=(["'])([a-z0-9-]+)\1/i)?.[2];
    const offerId = tag.match(/data-offer-id=(["'])([0-9]+)\1/i)?.[2];
    const slug = tracking || (offerId ? offerGameSlug({ offerId }) || offerId : '');
    return slug ? tag.replace(href[0], `href=${href[1]}/${slug}/play?placement=article_content${href[1]}`) : tag;
  });

  // Détection et réparation de contenu accidentellement enfermé dans <pre><code> (erreur markdown CommonMark 4-espaces)
  if (normalized.includes('<pre><code>') && (normalized.includes('**Editorial') || normalized.includes('&lt;p') || normalized.includes('&lt;div') || normalized.includes('It&#39;s not often') || normalized.includes('## '))) {
    normalized = normalized.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/gi, (_, inner) => {
      return inner
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&');
    });
  }

  // Remplacer toute disclosure brute résiduelle avec astérisques markdown par un bloc HTML propre
  normalized = normalized.replace(/(?:<p>)?ℹ️\s*(?:\*\*)?Editorial &amp; Advertising Disclosure:?(?:\*\*)?[\s\S]*?(?:Read Disclosure Policy<\/a>\.?(?:<\/div>)?|compensation from the publisher[^\n<]*)/gi, () => {
    return `<div class="article-disclosure-box">
  <span style="font-size: 18px; line-height: 1;">ℹ️</span>
  <div>
    <strong style="color: #fff;">Editorial &amp; Advertising Disclosure:</strong> Nexrivium is an independent gaming news &amp; review portal. This article contains partner links. If you click a link and download a game, we may receive compensation from the publisher at no additional cost to you. <a href="/legal-notice#affiliate" style="color: var(--accent, #f69a4a); text-decoration: underline;">Read Disclosure Policy</a>.
  </div>
</div>`;
  });

  // Supprimer les doubles encarts de disclosure codés en dur au début de l'article
  normalized = normalized.replace(/<!--\s*Google Ads Compliant[\s\S]*?<\/div>\s*<\/div>/i, '');
  normalized = normalized.replace(/<!--\s*Google Ads Compliant[\s\S]*?<\/div>/i, '');

  // Remplacer les classes de layout qui entrent en collision avec la grille de page
  normalized = normalized.replace(/\bclass=["']([^"']*\b)article-body(\b[^"']*)["']/g, 'class="$1article-content-body$2"');
  normalized = normalized.replace(/\bclass=["']([^"']*\b)article-layout(\b[^"']*)["']/g, 'class="$1article-content-layout$2"');
  normalized = normalized.replace(/\bclass=["']([^"']*\b)article-main(\b[^"']*)["']/g, 'class="$1article-content-main$2"');
  normalized = normalized.replace(/\bclass=["']([^"']*\b)container(\b[^"']*)["']/g, 'class="$1inner-content-container$2"');

  // Envelopper les balises <table> dans un conteneur responsive scrollable
  normalized = normalized.replace(/<table(\b[^>]*)>([\s\S]*?)<\/table>/gi, (match) => {
    return `<div class="table-responsive">${match}</div>`;
  });

  // Équilibrage des balises <div> orphelines
  const openDivs = (normalized.match(/<div\b/gi) || []).length;
  const closeDivs = (normalized.match(/<\/div>/gi) || []).length;
  if (openDivs > closeDivs) {
    normalized += '</div>'.repeat(openDivs - closeDivs);
  }

  return sanitizeEditorialHtml(normalized);
}

/** Injecte des id sur les <h2>/<h3> et renvoie le sommaire (h2) avec un encart publicitaire in-content après le 2ème H2. */
export function withHeadingIds(rawInput: string): { html: string; toc: { id: string; text: string }[] } {
  const html = normalizeArticleHtml(rawInput);
  const toc: { id: string; text: string }[] = [];
  let h2Count = 0;
  const inArticleAd = `
<div class="in-article-ad-slot" style="margin: 32px 0;">
  <div class="ad-slot ad-inline">
    <a href="#" rel="sponsored nofollow" aria-label="Advertisement">
      <div class="ad-inner">Advertisement · In-Content Editorial Placement</div>
    </a>
  </div>
</div>`;

  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, lvl, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    const id = slugifyHeading(text) || 't' + toc.length;
    if (lvl === '2') {
      toc.push({ id, text });
      h2Count++;
      if (h2Count === 2) {
        return `${inArticleAd}<h${lvl} id="${id}">${inner}</h${lvl}>`;
      }
    }
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });
  return { html: out, toc };
}

export function parseJsonArray(v?: string | null): string[] {
  if (!v) return [];
  try { const a = JSON.parse(v); return Array.isArray(a) ? a.map(String) : []; } catch { return []; }
}

export function readTime(v?: number | null): string {
  return v ? `${v} MIN` : '';
}

const CJK_CHAR_RE =
  /[\u1100-\u11FF\u3040-\u30FF\u3130-\u318F\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/g;
const THAI_CHAR_RE = /[\u0E00-\u0E7F]/g;

/** Estimate reading time from rendered editorial copy instead of stale CMS metadata. */
export function estimateReadingMinutes(html?: string | null, wordsPerMinute = 225): number {
  if (!html) return 1;
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|#39|lt|gt);/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 1;
  const cjkChars = text.match(CJK_CHAR_RE)?.length ?? 0;
  const thaiChars = text.match(THAI_CHAR_RE)?.length ?? 0;
  const spaceWords = text.replace(CJK_CHAR_RE, ' ').replace(THAI_CHAR_RE, ' ').trim().split(/\s+/).filter(Boolean).length;
  const totalWords = spaceWords + Math.round(cjkChars / 2) + Math.round(thaiChars / 6);
  return Math.max(1, Math.ceil(totalWords / wordsPerMinute));
}

/** Keep search snippets useful without cutting through a word. */
export function truncateSeoText(value?: string | null, maxLength = 160): string {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  const candidate = text.slice(0, maxLength - 1);
  const lastSpace = candidate.lastIndexOf(' ');
  return `${candidate.slice(0, lastSpace > 100 ? lastSpace : maxLength - 1).trimEnd()}…`;
}
