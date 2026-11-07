/** Only site-owned, stable article paths may be persisted as public routes. */
export function editorialRoute(language: string, category: string, slug: string, requested?: string | null) {
  const lang=language.toLowerCase();
  if(!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(lang)) throw new Error('Invalid article language');
  if(!['guides','reviews','hardware','news'].includes(category)||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid article route');
  const expected=`/${lang}/${category}/${slug}`;
  if(requested&&requested!==expected) throw new Error('Article route must match its language, category and public slug');
  return expected;
}
