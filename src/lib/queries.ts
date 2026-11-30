// Accès données D1 (requêtes SQL préparées) pour Nexrivium
type DB = D1Database;

export const CATEGORIES = ['guides', 'hardware', 'reviews', 'news'] as const;

const ARTICLE_CARD_COLS =
  "a.id, a.slug, a.route_path, a.language, COALESCE(a.route_path, '/' || c.slug || '/' || a.slug) AS url, a.title, a.dek, a.cover, a.cover_alt, a.reading_time, a.published_at, a.rating, a.tier, a.views, au.name AS author, c.slug AS catSlug, c.name AS catName, g.slug AS gameSlug, g.name AS gameName";

/** null = no GEO gate; empty set = only articles without a game. */
function gameVisibilitySql(available: Set<string> | null | undefined, start: number) {
  if (available == null) return {sql: '', binds: [] as string[]};
  const slugs = [...available];
  if (!slugs.length) return {sql: ' AND g.id IS NULL', binds: [] as string[]};
  const placeholders = slugs.map((_, i) => `?${start + i}`).join(',');
  return {sql: ` AND (g.id IS NULL OR g.slug IN (${placeholders}))`, binds: slugs};
}

export async function getCategory(DB: DB, slug: string) {
  return await DB.prepare('SELECT * FROM categories WHERE slug = ?').bind(slug).first();
}

export async function activeCategoryLanguages(DB: DB, slug: string): Promise<Set<string>> {
  const { results } = await DB.prepare(
    `SELECT DISTINCT LOWER(COALESCE(a.language, 'en')) AS lang
     FROM articles a JOIN categories c ON c.id=a.category_id
     WHERE c.slug=? AND a.draft=0 AND COALESCE(a.noindex,0)=0`
  ).bind(slug).all<{ lang: string }>();
  return new Set(results.map((r) => r.lang).filter(Boolean));
}

export async function listByCategory(DB: DB, slug: string, limit = 24, offset = 0) {
  const { results } = await DB.prepare(
    `SELECT ${ARTICLE_CARD_COLS} FROM articles a 
     JOIN categories c ON c.id=a.category_id
     LEFT JOIN games g ON g.id=a.game_id
     LEFT JOIN authors au ON au.id=a.author_id
     WHERE c.slug=? AND a.draft=0 AND COALESCE(a.noindex,0)=0 ORDER BY a.published_at DESC, a.id DESC LIMIT ? OFFSET ?`
  ).bind(slug, limit, offset).all();
  return results;
}

export async function latest(DB: DB, limit = 8) {
  const { results } = await DB.prepare(
    `SELECT ${ARTICLE_CARD_COLS} FROM articles a 
     JOIN categories c ON c.id=a.category_id
     LEFT JOIN games g ON g.id=a.game_id
     LEFT JOIN authors au ON au.id=a.author_id
     WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 ORDER BY a.published_at DESC, a.id DESC LIMIT ?`
  ).bind(limit).all();
  return results;
}

/** One card per article family, preferring the reader's published language. */
export async function latestLocalizedInCategory(DB: DB, slug: string, language: string, limit = 8, offset = 0, availableGames: Set<string> | null = null) {
  const filter = gameVisibilitySql(availableGames, 5);
  const {results} = await DB.prepare(`WITH choices AS (
    SELECT a.id, ROW_NUMBER() OVER (
      PARTITION BY COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)
      ORDER BY CASE WHEN a.language=?1 THEN 0 WHEN a.language='en' THEN 1 ELSE 2 END,
      a.published_at DESC, a.id DESC
    ) AS preference
    FROM articles a JOIN categories c ON c.id=a.category_id
    LEFT JOIN games g ON g.id=a.game_id
    WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 AND c.slug=?2 AND a.language IN (?1,'en')${filter.sql}
  ) SELECT ${ARTICLE_CARD_COLS} FROM articles a
    JOIN choices choice ON choice.id=a.id AND choice.preference=1
    JOIN categories c ON c.id=a.category_id
    LEFT JOIN games g ON g.id=a.game_id
    LEFT JOIN authors au ON au.id=a.author_id
    ORDER BY CASE WHEN a.language=?1 THEN 0 ELSE 1 END, a.published_at DESC, a.id DESC LIMIT ?3 OFFSET ?4`).bind(language,slug,limit,offset,...filter.binds).all();
  return results;
}

export async function countLocalizedInCategory(DB: DB, slug: string, language: string, availableGames: Set<string> | null = null) {
  const filter = gameVisibilitySql(availableGames, 3);
  const row = await DB.prepare(`SELECT COUNT(DISTINCT COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)) AS n
    FROM articles a JOIN categories c ON c.id=a.category_id
    LEFT JOIN games g ON g.id=a.game_id
    WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 AND c.slug=?1 AND a.language IN (?2,'en')${filter.sql}`).bind(slug,language,...filter.binds).first<{n:number}>();
  return row?.n ?? 0;
}

export async function searchArticles(DB: DB, q: string, limit = 30, availableGames: Set<string> | null = null, language?: string) {
  const escaped = q.trim().replace(/[\\%_]/g, '\\$&');
  const term = `%${escaped}%`;
  const filter = gameVisibilitySql(availableGames, 3);
  const lang = (language || '').trim().toLowerCase();
  const langSlot = 3 + filter.binds.length;
  const prefOrder = lang
    ? `CASE WHEN a.language=?${langSlot} THEN 0 WHEN a.language='en' THEN 1 ELSE 2 END, a.published_at DESC, a.id DESC`
    : `CASE WHEN a.language='en' THEN 0 ELSE 1 END, a.published_at DESC, a.id DESC`;
  const outerOrder = lang
    ? `CASE WHEN a.language=?${langSlot} THEN 0 ELSE 1 END, a.published_at DESC, a.id DESC`
    : 'a.published_at DESC, a.id DESC';
  const { results } = await DB.prepare(
    `WITH choices AS (
       SELECT a.id, ROW_NUMBER() OVER (
         PARTITION BY COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)
         ORDER BY ${prefOrder}
       ) AS preference
       FROM articles a
       LEFT JOIN games g ON g.id=a.game_id
       WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 AND (a.title LIKE ?1 ESCAPE '\\' OR a.dek LIKE ?1 ESCAPE '\\' OR a.body_md LIKE ?1 ESCAPE '\\')${filter.sql}
     )
     SELECT ${ARTICLE_CARD_COLS} FROM articles a 
     JOIN choices choice ON choice.id=a.id AND choice.preference=1
     JOIN categories c ON c.id=a.category_id
     LEFT JOIN games g ON g.id=a.game_id
     LEFT JOIN authors au ON au.id=a.author_id
     ORDER BY ${outerOrder} LIMIT ?2`
  ).bind(term, limit, ...filter.binds, ...(lang ? [lang] : [])).all();
  return results;
}

export async function localizedGameUrls(DB: DB, language: string): Promise<Record<string, string>> {
  const lang = (language || '').trim().toLowerCase();
  if (!lang || lang === 'en') return {};
  const { results } = await DB.prepare(
    `SELECT g.slug AS gameSlug, COALESCE(a.route_path, '/' || c.slug || '/' || a.slug) AS url
     FROM articles a
     JOIN categories c ON c.id=a.category_id
     JOIN games g ON g.id=a.game_id
     WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 AND a.language=?1
     ORDER BY CASE WHEN c.slug='guides' THEN 0 ELSE 1 END, a.published_at DESC, a.id DESC`
  ).bind(lang).all<{ gameSlug: string; url: string }>();
  const map: Record<string, string> = {};
  for (const row of results) {
    if (row.gameSlug && row.url && !(row.gameSlug in map)) map[row.gameSlug] = row.url;
  }
  return map;
}

export async function trending(DB: DB, limit = 4, language?: string, availableGames: Set<string> | null = null) {
  if(language){
    const filter = gameVisibilitySql(availableGames, 3);
    const {results}=await DB.prepare(`WITH choices AS (
      SELECT a.id, MAX(a.views) OVER (PARTITION BY COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)) AS family_views,
        ROW_NUMBER() OVER (PARTITION BY COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)
          ORDER BY CASE WHEN a.language=?1 THEN 0 ELSE 1 END,a.id) AS preference
      FROM articles a LEFT JOIN games g ON g.id=a.game_id
      WHERE a.draft=0 AND COALESCE(a.noindex,0)=0 AND a.language IN (?1,'en')${filter.sql}
    ) SELECT ${ARTICLE_CARD_COLS} FROM articles a JOIN choices choice ON choice.id=a.id AND choice.preference=1
      JOIN categories c ON c.id=a.category_id
      LEFT JOIN games g ON g.id=a.game_id
      LEFT JOIN authors au ON au.id=a.author_id
      ORDER BY CASE WHEN a.language=?1 THEN 0 ELSE 1 END, choice.family_views DESC, a.published_at DESC, a.id DESC LIMIT ?2`).bind(language,limit,...filter.binds).all();
    return results;
  }
  const filter = gameVisibilitySql(availableGames, 2);
  const { results } = await DB.prepare(
    `SELECT ${ARTICLE_CARD_COLS} FROM articles a 
     JOIN categories c ON c.id=a.category_id
     LEFT JOIN games g ON g.id=a.game_id
     LEFT JOIN authors au ON au.id=a.author_id
     WHERE a.draft=0 AND COALESCE(a.noindex,0)=0${filter.sql} ORDER BY a.views DESC, a.published_at DESC, a.id DESC LIMIT ?1`
  ).bind(limit, ...filter.binds).all();
  return results;
}

export async function getArticle(DB: DB, category: string, slug: string) {
  return await DB.prepare(
    `SELECT a.*, c.slug AS catSlug, c.name AS catName,
            g.name AS gameName, g.slug AS gameSlug, g.publisher AS gamePublisher,
            au.name AS authorName, au.slug AS authorSlug, au.role AS authorRole, au.bio AS authorBio, au.avatar AS authorAvatar, au.twitter AS authorTwitter
     FROM articles a
     JOIN categories c ON c.id=a.category_id
     LEFT JOIN games g ON g.id=a.game_id
     LEFT JOIN authors au ON au.id=a.author_id
     WHERE c.slug=? AND a.slug=? AND a.draft=0 LIMIT 1`
  ).bind(category, slug).first();
}

export async function getArticleByRoute(DB: DB, path: string) {
  return DB.prepare(`SELECT a.*, c.slug AS catSlug, c.name AS catName, g.slug AS gameSlug, g.name AS gameName,
    au.name AS authorName, au.slug AS authorSlug, au.role AS authorRole, au.bio AS authorBio, au.avatar AS authorAvatar, au.twitter AS authorTwitter
    FROM articles a JOIN categories c ON c.id=a.category_id LEFT JOIN games g ON g.id=a.game_id
    LEFT JOIN authors au ON au.id=a.author_id
    WHERE a.route_path=? AND a.draft=0 LIMIT 1`).bind(path.replace(/\/$/, '')).first<Record<string, any>>();
}

export async function articleAlternates(DB: DB, group: string) {
  const {results} = await DB.prepare(`SELECT a.language, COALESCE(a.route_path,'/' || c.slug || '/' || a.slug) AS route_path
    FROM articles a JOIN categories c ON c.id=a.category_id
    WHERE COALESCE(NULLIF(a.translation_group, ''), 'article:' || a.id)=? AND a.draft=0 AND COALESCE(a.noindex,0)=0
    ORDER BY a.language`).bind(group).all<{language: string; route_path: string}>();
  return results;
}

/** Same-language “Read next” only — FR stays FR, JA stays JA, KO stays KO, EN stays EN. No cross-locale fill. */
export async function relatedArticles(
  DB: DB,
  articleId: number,
  gameId: number | null,
  limit = 3,
  availableGames: Set<string> | null = null,
  language = 'en',
  categoryId: number | null = null,
) {
  const lang = (language || 'en').toLowerCase();
  const fetchRelated = async (scope: 'game' | 'category' | 'latest') => {
    if (scope === 'game' && gameId == null) return [] as Record<string, unknown>[];
    if (scope === 'category' && categoryId == null) return [] as Record<string, unknown>[];
    const scopeClause = scope === 'game' ? ' AND a.game_id=?2' : scope === 'category' ? ' AND a.category_id=?2' : '';
    const idSlot = scope === 'latest' ? 2 : 3;
    const limitSlot = scope === 'latest' ? 3 : 4;
    const filter = gameVisibilitySql(availableGames, limitSlot + 1);
    const scopeBind = scope === 'game' ? gameId : scope === 'category' ? categoryId : null;
    const gameSlot = limitSlot + 1 + filter.binds.length;
    const orderBy = scope !== 'game' && gameId != null
      ? `CASE WHEN a.game_id=?${gameSlot} THEN 0 ELSE 1 END, a.published_at DESC, a.id DESC`
      : 'a.published_at DESC, a.id DESC';
    const { results } = await DB.prepare(
      `SELECT ${ARTICLE_CARD_COLS} FROM articles a
       JOIN categories c ON c.id=a.category_id
       LEFT JOIN games g ON g.id=a.game_id
       LEFT JOIN authors au ON au.id=a.author_id
       WHERE a.id<>?${idSlot} AND a.draft=0 AND COALESCE(a.noindex,0)=0
         AND COALESCE(a.language,'en')=?1${scopeClause}${filter.sql}
       ORDER BY ${orderBy}
       LIMIT ?${limitSlot}`
    ).bind(
      ...(scope === 'latest'
        ? [lang, articleId, limit, ...filter.binds, ...(gameId != null ? [gameId] : [])]
        : [lang, scopeBind, articleId, limit, ...filter.binds, ...(scope !== 'game' && gameId != null ? [gameId] : [])]),
    ).all();
    return results;
  };
  const sameCategory = await fetchRelated('category');
  // Keep Read next topical: prefer same category (already game-prioritized), then fill from same game if short.
  if (sameCategory.length >= limit) return sameCategory;
  if (gameId != null) {
    const seen = new Set<unknown>(sameCategory.map((r) => r.id));
    const sameGame = await fetchRelated('game');
    for (const item of sameGame) {
      if (!seen.has(item.id)) {
        sameCategory.push(item);
        seen.add(item.id);
        if (sameCategory.length >= limit) break;
      }
    }
  }
  if (sameCategory.length) return sameCategory;
  if (categoryId != null) return [];
  return fetchRelated('latest');
}
