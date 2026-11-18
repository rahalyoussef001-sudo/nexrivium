import { parseDocument } from 'htmlparser2';
import { findAll, textContent, removeElement } from 'domutils';
import render from 'dom-serializer';
import { cloneNode, hasChildren, isTag, type AnyNode } from 'domhandler';
import { normalizeArticleHtml, slugifyHeading } from './util';

/** Keep stored editorial content, while leaving page layout to the shared shell. */
export function articlePresentation(input: string, title: string, dek = '') {
  // Normalization demotes H1 to H2, so remove the captured page title first.
  const document = parseDocument(normalizeArticleHtml(input.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, '')));
  const tags = () => findAll(node => node.type === 'tag', document.children);
  const obsolete = /(?:^|\s)(?:endfield-banner|nte-guide-banner|nte-guide-sidebar|endfield-sidebar|guide-sidebar|desktop-guide-sidebar|star-trek-banner|mech-banner|wwm-banner|in-article-ad-slot|ad-slot|breadcrumbs?|contents|toc|guide-eyebrow|eyebrow)(?:\s|$)/;
  for (const node of tags()) {
    const isBreadcrumbNav = node.name === 'nav' && /(?:breadcrumb|brotkrumen|fil d'ariane|パンくず)/i.test(node.attribs['aria-label'] || '');
    if (obsolete.test(node.attribs.class || '') || node.name === 'h1' || isBreadcrumbNav) removeElement(node);
  }
  const toc: {id: string; text: string}[] = [];
  const used = new Set<string>();
  for (const node of tags()) {
    // Imported styles include fixed widths, nested grids and old theme tokens.
    // Semantic HTML, media, accessibility and commercial link attributes survive.
    delete node.attribs.style;
    const classes = (node.attribs.class || '').split(/\s+/);
    const tableWrapper = classes.includes('table-responsive');
    const disclosureBox = classes.includes('article-disclosure-box');
    const isOfferCta = node.name === 'a' && (Boolean(node.attribs['data-offer-id']) || Boolean(node.attribs['data-tracking-slug']));
    delete node.attribs.class;
    if (tableWrapper) node.attribs.class = 'table-wrap';
    else if (disclosureBox) node.attribs.class = 'article-disclosure-box';
    else if (isOfferCta) node.attribs.class = 'game-button';
    if (node.name === 'h2' || node.name === 'h3') {
      const text = textContent(node).trim();
      let id = node.attribs.id || slugifyHeading(text) || `section-${toc.length + 1}`;
      const root = id; let suffix = 2;
      while (used.has(id)) id = `${root}-${suffix++}`;
      used.add(id); node.attribs.id = id;
      if (node.name === 'h2') toc.push({id, text});
    }
  }
  // Campaign captures contain their own title/dek; use the canonical D1 values once.
  for (const node of tags()) {
    const text = textContent(node).replace(/\s+/g, ' ').trim();
    if (node.name === 'p' && (text === title || (dek && text === dek.trim()))) removeElement(node);
  }
  const video = tags().find(node => node.name === 'video');
  const heroHtml = video ? render(video, {encodeEntities: 'utf8'}) : '';
  if (video) removeElement(video);
  return {html: render(document, {encodeEntities: 'utf8'}), toc, heroHtml};
}

/** Split only between complete sections; each fragment has balanced wrappers. */
export function splitArticleForBanner(html: string) {
  const document = parseDocument(html);
  const headings = findAll(node => node.type === 'tag' && node.name === 'h2', document.children);
  if (headings.length < 2) return {before: html, after: '', hasSecondSection: false};
  if (headings.length === 2) return {before: html, after: '', hasSecondSection: true};
  let boundary: AnyNode = headings[2];
  // Keep the entire third section together, including content preceding its H2.
  for (let parent = boundary.parent; parent && parent !== document; parent = parent.parent) {
    if (isTag(parent) && parent.name === 'section' && findAll(node => isTag(node) && node.name === 'h2', [parent]).length === 1) {
      boundary = parent; break;
    }
  }
  let reached = false;
  function partition(node: AnyNode): [AnyNode | null, AnyNode | null] {
    if (node === boundary) reached = true;
    if (reached) return [null, cloneNode(node, true)];
    if (!hasChildren(node)) return [cloneNode(node, true), null];
    const left: AnyNode[] = [], right: AnyNode[] = [];
    for (const child of node.children) {
      const [before, after] = partition(child);
      if (before) left.push(before);
      if (after) right.push(after);
    }
    const before = left.length ? cloneNode(node, false) : null;
    const after = right.length ? cloneNode(node, false) : null;
    if (before && hasChildren(before)) before.children = left;
    if (after && hasChildren(after)) {
      after.children = right;
      if (before && isTag(after)) delete after.attribs.id;
    }
    return [before, after];
  }
  const [before, after] = partition(document);
  return {before: before ? render(before, {encodeEntities: 'utf8'}) : '', after: after ? render(after, {encodeEntities: 'utf8'}) : '', hasSecondSection: true};
}
