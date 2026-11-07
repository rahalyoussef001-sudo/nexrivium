ALTER TABLE articles ADD COLUMN language TEXT NOT NULL DEFAULT 'en';
ALTER TABLE articles ADD COLUMN route_path TEXT;
ALTER TABLE articles ADD COLUMN translation_group TEXT;
ALTER TABLE articles ADD COLUMN offer_id TEXT;
ALTER TABLE articles ADD COLUMN article_template TEXT NOT NULL DEFAULT 'article';
CREATE UNIQUE INDEX idx_articles_route_path ON articles(route_path) WHERE route_path IS NOT NULL;
CREATE INDEX idx_articles_translations ON articles(translation_group, language);
