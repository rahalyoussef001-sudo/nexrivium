/** One validated rating for both the visible review and its structured data. */
export function reviewRating(article: {
  catSlug?: string;
  slug?: string;
  gameName?: string;
  rating?: unknown;
}): number | undefined {
  if (article.catSlug !== 'reviews' || !article.gameName?.trim() || article.slug === 'review') return undefined;
  const value = article.rating;
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+(?:\.\d+)?$/.test(value.trim()))) return undefined;
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 1 && rating <= 10 ? rating : undefined;
}
