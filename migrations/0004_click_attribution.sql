ALTER TABLE click_logs ADD COLUMN gclid TEXT;
ALTER TABLE click_logs ADD COLUMN gbraid TEXT;
ALTER TABLE click_logs ADD COLUMN wbraid TEXT;
ALTER TABLE click_logs ADD COLUMN utm_source TEXT;
ALTER TABLE click_logs ADD COLUMN utm_medium TEXT;
ALTER TABLE click_logs ADD COLUMN utm_campaign TEXT;

CREATE INDEX IF NOT EXISTS idx_click_logs_gclid ON click_logs(gclid);
