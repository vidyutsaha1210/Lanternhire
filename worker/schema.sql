CREATE TABLE IF NOT EXISTS subs (
  email TEXT PRIMARY KEY,
  titles TEXT NOT NULL,      -- JSON list
  countries TEXT NOT NULL,   -- JSON list
  boards TEXT NOT NULL,      -- JSON list of {kind, slug}
  news INTEGER NOT NULL DEFAULT 0, -- 1 = also send visa rule news
  secret TEXT NOT NULL,      -- random key in the email links
  confirmed INTEGER NOT NULL DEFAULT 0,
  asked_at INTEGER NOT NULL, -- last confirmation email
  expires_at INTEGER NOT NULL,
  sent_at INTEGER NOT NULL DEFAULT 0,
  warned INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sent (day TEXT PRIMARY KEY, n INTEGER NOT NULL);
