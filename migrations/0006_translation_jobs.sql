CREATE TABLE IF NOT EXISTS article_translation_jobs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 source_article_id INTEGER NOT NULL REFERENCES articles(id),
 translation_group TEXT NOT NULL,
 target_language TEXT NOT NULL,
 countries TEXT NOT NULL,
 source_checksum TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_progress','draft','completed','stale','failed')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(translation_group,target_language)
);
CREATE TRIGGER IF NOT EXISTS stale_article_translations AFTER UPDATE OF body_html ON articles
WHEN NEW.body_html IS NOT OLD.body_html
BEGIN
 UPDATE article_translation_jobs SET status='stale', updated_at=CURRENT_TIMESTAMP WHERE source_article_id=NEW.id;
END;
