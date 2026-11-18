import { parseDocument } from 'htmlparser2';
import { findAll, textContent } from 'domutils';
import render from 'dom-serializer';
import type { Element } from 'domhandler';
import { articlePresentation } from './article-presentation';

const ARTICLE_PATH = /^\/(?:([a-z]{2,3}(?:-[a-z0-9]{2,8})*)\/)?(guides|reviews|hardware|news)\/[^/?#]+\/?$/i;
const SKIP_CONTAINER = /(?:^|\s)(?:[^\s]*(?:banner|popup|sidebar)|guide-offer|ad-slot|toc|breadcrumb)(?:\s|$)/i;
// Explicit destination-language labels are intentional references, not a reason
// to silently replace the linked edition. Editors may localize those manually.
const NAMED_LANGUAGE = /\b(?:english|anglais|englisch|inglese|ingl[eê]s|angielski|angielsku)\b|영어|英語|英文/i;

function articlePath(pathname: string): {path: string; language: string} | undefined {
  const match = ARTICLE_PATH.exec(pathname);
  if (!match || /%(?:2f|5c)|\\/i.test(pathname)) return undefined;
  return {path: pathname.replace(/\/$/, ''), language: (match[1] || 'en').toLowerCase()};
}

function isEditorialAnchor(anchor: Element, language: string): boolean {
  if (anchor.attribs['data-offer-id'] || anchor.attribs['data-tracking-slug']
      || /\b(?:sponsored|nofollow)\b/i.test(anchor.attribs.rel || '')) return false;
  const statedLanguage = anchor.attribs.hreflang || anchor.attribs.lang;
  if (statedLanguage && statedLanguage.toLowerCase() !== language) return false;
  if (NAMED_LANGUAGE.test(textContent(anchor))) return false;
  for (let parent = anchor.parent; parent; parent = parent.parent) {
    if (parent.type !== 'tag') continue;
    if (['nav', 'header', 'footer', 'aside'].includes(parent.name)
        || SKIP_CONTAINER.test(parent.attribs.class || '')) return false;
  }
  return true;
}

/**
 * Localize only editorial article references with an unambiguous, published,
 * indexable counterpart in the same D1 translation family. Never infer a
 * translation by prefixing a URL, mutate stored prose, or touch offer links.
 */
export async function localizeEditorialLinks(
  db: D1Database | undefined,
  html: string,
  language: string,
  currentPath: string,
  site: string | URL = 'https://nexrivium.com',
): Promise<string> {
  if (!db || !html) return html;
  language = String(language || 'en').toLowerCase();
  const origin = new URL(site).origin;
  const pageUrl = new URL(currentPath, origin);
  const document = parseDocument(html);
  const anchors = findAll(node => node.type === 'tag' && node.name === 'a', document.children) as Element[];
  const candidates: {anchor: Element; url: URL; source: string; absolute: boolean}[] = [];
  for (const anchor of anchors) {
    const href = anchor.attribs.href || '';
    if (!href || href.startsWith('#') || !isEditorialAnchor(anchor, language)) continue;
    let url: URL;
    try { url = new URL(href, pageUrl); } catch { continue; }
    if (url.origin !== origin || url.username || url.password) continue;
    const article = articlePath(url.pathname);
    if (!article || article.language === language) continue;
    candidates.push({anchor, url, source: article.path, absolute: /^(?:https?:)?\/\//i.test(href)});
  }
  if (!candidates.length) return html;

  const sourcePaths = [...new Set(candidates.map(candidate => candidate.source))];
  const destinations = new Map<string, Set<string>>();
  const fragmentTargets = new Map<string, Set<string>>();
  const needsFragments = candidates.some(candidate => !!candidate.url.hash);
  try {
    // D1 has a 100-bound-parameter limit. One query per 80 unique references,
    // rather than one lookup per anchor, also keeps repeated links inexpensive.
    for (let offset = 0; offset < sourcePaths.length; offset += 80) {
      const paths = sourcePaths.slice(offset, offset + 80);
      const {results} = await db.prepare(`SELECT DISTINCT
          COALESCE(a.route_path,'/' || ac.slug || '/' || a.slug) AS source_route,
          COALESCE(b.route_path,'/' || bc.slug || '/' || b.slug) AS target_route
          ${needsFragments ? ', b.body_html AS target_html, b.title AS target_title, b.dek AS target_dek' : ''}
        FROM articles a JOIN categories ac ON ac.id=a.category_id
        JOIN articles b ON COALESCE(NULLIF(a.translation_group,''),'article:' || a.id)
          = COALESCE(NULLIF(b.translation_group,''),'article:' || b.id)
        JOIN categories bc ON bc.id=b.category_id
        WHERE a.draft=0 AND b.draft=0 AND b.noindex=0 AND b.id<>a.id
          AND lower(b.language)=? AND bc.slug=ac.slug
          AND COALESCE(a.route_path,'/' || ac.slug || '/' || a.slug) IN (${paths.map(() => '?').join(',')})
        ORDER BY source_route,target_route`).bind(language, ...paths).all<{source_route: string; target_route: string; target_html?: string; target_title?: string; target_dek?: string}>();
      for (const row of results || []) {
        const target = articlePath(row.target_route);
        if (!target || target.language !== language || !paths.includes(row.source_route)) continue;
        if (!destinations.has(row.source_route)) destinations.set(row.source_route, new Set());
        destinations.get(row.source_route)!.add(target.path);
        if (needsFragments && !fragmentTargets.has(target.path)) {
          // Match the DOM the target actually renders, not captured legacy
          // markup: presentation removes H1/title/obsolete blocks and may
          // assign heading IDs. Extracted hero video remains part of the page.
          const targetPresentation = articlePresentation(row.target_html || '', row.target_title || '', row.target_dek || '');
          const targetDocument = parseDocument(targetPresentation.html + targetPresentation.heroHtml);
          const ids = findAll(node => node.type === 'tag' && !!node.attribs.id, targetDocument.children) as Element[];
          fragmentTargets.set(target.path, new Set(ids.map(node => node.attribs.id)));
        }
      }
    }
  } catch {
    // An optional localization lookup must never prevent reading the article.
    return html;
  }

  let changed = false;
  for (const candidate of candidates) {
    const targets = destinations.get(candidate.source);
    if (targets?.size !== 1) continue;
    const target = [...targets][0];
    if (candidate.url.hash) {
      let fragment: string;
      try { fragment = decodeURIComponent(candidate.url.hash.slice(1)); } catch { continue; }
      // A translated heading can have a different ID. Keep the original link
      // unless its exact fragment survives in the localized rendered content.
      if (!fragmentTargets.get(target)?.has(fragment)) continue;
    }
    const destination = target + candidate.url.search + candidate.url.hash;
    candidate.anchor.attribs.href = candidate.absolute ? origin + destination : destination;
    changed = true;
  }
  return changed ? render(document, {encodeEntities: 'utf8'}) : html;
}
