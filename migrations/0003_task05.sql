-- Additive Day 5 fields. Existing content and enquiries remain intact.
ALTER TABLE media ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
ALTER TABLE media ADD COLUMN last_mutation_id TEXT;
ALTER TABLE enquiries ADD COLUMN notification_fingerprint TEXT;

CREATE TABLE IF NOT EXISTS contact_rate_limits (
  source_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL CHECK (request_count >= 0),
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_active_created ON media(archived_at, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_updated ON enquiries(updated_at DESC);
