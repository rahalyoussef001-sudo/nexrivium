import { sqliteTable, integer, text, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
});

export const games = sqliteTable('games', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  publisher: text('publisher'),
  releaseDate: text('release_date'),
  platforms: text('platforms'), // JSON array
  cover: text('cover'),
});

export const authors = sqliteTable('authors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  bio: text('bio'),
  avatar: text('avatar'),
  role: text('role'),
  twitter: text('twitter'),
});

export const articles = sqliteTable(
  'articles',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    dek: text('dek'),
    bodyMd: text('body_md'),
    bodyHtml: text('body_html'),
    categoryId: integer('category_id').notNull().references(() => categories.id),
    gameId: integer('game_id').references(() => games.id),
    authorId: integer('author_id').references(() => authors.id),
    cover: text('cover'),
    coverAlt: text('cover_alt'),
    coverSource: text('cover_source'),
    readingTime: integer('reading_time'),
    rating: text('rating'),        // stocké en texte pour préserver "8.2"
    verdict: text('verdict'),
    pros: text('pros'),            // JSON array
    cons: text('cons'),            // JSON array
    tier: text('tier'),
    publishedAt: text('published_at'),
    updatedAt: text('updated_at'),
    views: integer('views').default(0),
    featured: integer('featured', { mode: 'boolean' }).default(false),
    // SEO
    metaDescription: text('meta_description'),
    ogImage: text('og_image'),
    canonical: text('canonical'),
    noindex: integer('noindex', { mode: 'boolean' }).default(false),
    draft: integer('draft', { mode: 'boolean' }).default(false),
    language: text('language').notNull().default('en'),
    routePath: text('route_path'),
    translationGroup: text('translation_group'),
    offerId: text('offer_id'),
    articleTemplate: text('article_template').notNull().default('article'),
  },
  (t) => [
    uniqueIndex('idx_articles_cat_slug').on(t.categoryId, t.slug),
    index('idx_articles_category').on(t.categoryId),
    index('idx_articles_published').on(t.publishedAt),
    uniqueIndex('idx_articles_route_path').on(t.routePath),
    index('idx_articles_translations').on(t.translationGroup, t.language),
  ]
);

export const tags = sqliteTable('tags', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
});

export const articleTags = sqliteTable(
  'article_tags',
  {
    articleId: integer('article_id').notNull().references(() => articles.id),
    tagId: integer('tag_id').notNull().references(() => tags.id),
  },
  (t) => [
    uniqueIndex('idx_article_tags_pk').on(t.articleId, t.tagId),
  ]
);

export const mcpApiKeys = sqliteTable(
  'mcp_api_keys',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    key: text('key').notNull().unique(),
    permissions: text('permissions').notNull().default('all'),
    createdAt: text('created_at').notNull(),
    lastUsedAt: text('last_used_at'),
    status: text('status').notNull().default('active'),
  },
  (t) => [
    index('idx_mcp_api_keys_key').on(t.key),
  ]
);

export const siteSettings = sqliteTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const trackingLinks = sqliteTable('tracking_links', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  gameId: integer('game_id').references(() => games.id),
  destinationUrl: text('destination_url').notNull(),
  title: text('title').notNull(),
  active: integer('active', { mode: 'boolean' }).default(true),
  createdAt: text('created_at').notNull(),
});

export const clickLogs = sqliteTable('click_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  clickId: text('click_id').notNull().unique(),
  linkSlug: text('link_slug').notNull(),
  sourcePage: text('source_page'),
  placement: text('placement'),
  country: text('country'),
  userAgent: text('user_agent'),
  ipHash: text('ip_hash'),
  gclid: text('gclid'),
  gbraid: text('gbraid'),
  wbraid: text('wbraid'),
  utmSource: text('utm_source'),
  utmMedium: text('utm_medium'),
  utmCampaign: text('utm_campaign'),
  converted: integer('converted', { mode: 'boolean' }).default(false),
  isBot: integer('is_bot').default(0),
  gaClientId: text('ga_client_id'),
  gaSessionId: text('ga_session_id'),
  consentGranted: integer('consent_granted'),
  createdAt: text('created_at').notNull(),
}, (t) => [
  uniqueIndex('idx_click_logs_click_id').on(t.clickId),
  index('idx_click_logs_slug').on(t.linkSlug),
  index('idx_click_logs_created_at').on(t.createdAt),
  index('idx_click_logs_gclid').on(t.gclid),
  index('idx_click_logs_ip_slug_id').on(t.ipHash, t.linkSlug, t.id),
]);

export const adminLoginLimits = sqliteTable('admin_login_limits', {
  ipHash: text('ip_hash').primaryKey(),
  failures: integer('failures').notNull().default(0),
  expiresAt: integer('expires_at').notNull(),
});

export const articleTranslationJobs = sqliteTable(
  'article_translation_jobs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    sourceArticleId: integer('source_article_id').notNull().references(() => articles.id),
    translationGroup: text('translation_group').notNull(),
    targetLanguage: text('target_language').notNull(),
    countries: text('countries').notNull(),
    sourceChecksum: text('source_checksum').notNull(),
    status: text('status').notNull().default('pending'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (t) => [
    uniqueIndex('idx_translation_jobs_group_lang').on(t.translationGroup, t.targetLanguage),
  ],
);

export const conversions = sqliteTable('conversions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  clickId: text('click_id').notNull(),
  offerId: text('offer_id'),
  transactionId: text('transaction_id').unique(),
  payout: text('payout').default('0.00'),
  currency: text('currency').default('USD'),
  status: text('status').default('approved'),
  country: text('country'),
  rawPayload: text('raw_payload'),
  createdAt: text('created_at').notNull(),
}, (t) => [
  index('idx_conversions_click_id').on(t.clickId),
  index('idx_conversions_created_at').on(t.createdAt),
]);

