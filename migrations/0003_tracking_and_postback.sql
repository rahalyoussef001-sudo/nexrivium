CREATE TABLE IF NOT EXISTS tracking_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  game_id INTEGER REFERENCES games(id),
  destination_url TEXT NOT NULL,
  title TEXT NOT NULL,
  active INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tracking_links_slug ON tracking_links(slug);

CREATE TABLE IF NOT EXISTS click_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  click_id TEXT NOT NULL UNIQUE,
  link_slug TEXT NOT NULL,
  source_page TEXT,
  placement TEXT,
  country TEXT,
  user_agent TEXT,
  ip_hash TEXT,
  converted INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_click_logs_click_id ON click_logs(click_id);
CREATE INDEX IF NOT EXISTS idx_click_logs_slug ON click_logs(link_slug);
CREATE INDEX IF NOT EXISTS idx_click_logs_created_at ON click_logs(created_at);

CREATE TABLE IF NOT EXISTS conversions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  click_id TEXT NOT NULL,
  offer_id TEXT,
  transaction_id TEXT UNIQUE,
  payout TEXT DEFAULT '0.00',
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'approved',
  country TEXT,
  raw_payload TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_conversions_click_id ON conversions(click_id);
CREATE INDEX IF NOT EXISTS idx_conversions_created_at ON conversions(created_at);

-- Seed initial top game tracking links
INSERT OR IGNORE INTO tracking_links (slug, destination_url, title, active, created_at) VALUES
  ('nte', 'https://afb.nexirivium.com/5J0D/2J2B7/', 'Neverness to Everness (Official Client)', 1, '2026-09-06T12:00:00Z'),
  ('once-human', 'https://afb.nexirivium.com/5J0D/2J1A2/', 'Once Human (Steam / PC)', 1, '2026-09-06T12:00:00Z'),
  ('arknights-endfield', 'https://afb.nexirivium.com/5J0D/2J1A6/', 'Arknights: Endfield (Hypergryph PC)', 1, '2026-09-06T12:00:00Z'),
  ('where-winds-meet', 'https://afb.nexirivium.com/5J0D/2J1J9/', 'Where Winds Meet (Everstone PC)', 1, '2026-09-06T12:00:00Z'),
  ('war-thunder', 'https://afb.nexirivium.com/5J0D/2J2E9/', 'War Thunder (Gaijin Official Client)', 1, '2026-09-06T12:00:00Z'),
  ('world-of-tanks-heat', 'https://afb.nexirivium.com/5J0D/2J2F0/', 'World of Tanks HEAT', 1, '2026-09-06T12:00:00Z'),
  ('raid-shadow-legends', 'https://afb.nexirivium.com/5J0D/2J2D3/', 'Raid: Shadow Legends (Plarium Play PC)', 1, '2026-09-06T12:00:00Z'),
  ('star-trek-fleet-command', 'https://afb.nexirivium.com/5J0D/2J2C7/', 'Star Trek Fleet Command (PC / Mac)', 1, '2026-09-06T12:00:00Z'),
  ('rise-of-kingdoms', 'https://afb.nexirivium.com/5J0D/2J2C5/', 'Rise of Kingdoms (PC Client)', 1, '2026-09-06T12:00:00Z');
