-- Speed up anti-double-click lookup on /play and provide atomic admin login rate limiting.
CREATE INDEX IF NOT EXISTS idx_click_logs_ip_slug_id ON click_logs(ip_hash, link_slug, id DESC);

CREATE TABLE IF NOT EXISTS admin_login_limits (
  ip_hash TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL
);
