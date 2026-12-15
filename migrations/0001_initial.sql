PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS pages (
  slug TEXT PRIMARY KEY CHECK (slug IN ('home', 'access-control', 'cloud-solutions', 'it-infrastructure', 'contact')),
  draft_seo TEXT NOT NULL CHECK (json_valid(draft_seo)),
  published_seo TEXT NOT NULL CHECK (json_valid(published_seo)),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  published_revision INTEGER NOT NULL DEFAULT 0 CHECK (published_revision >= 0),
  updated_at TEXT,
  published_at TEXT,
  updated_by TEXT,
  last_mutation_id TEXT
);

CREATE TABLE IF NOT EXISTS page_sections (
  page_slug TEXT NOT NULL REFERENCES pages(slug) ON UPDATE CASCADE ON DELETE RESTRICT,
  section_key TEXT NOT NULL,
  draft_data TEXT NOT NULL CHECK (json_valid(draft_data)),
  published_data TEXT NOT NULL CHECK (json_valid(published_data)),
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK (schema_version > 0),
  PRIMARY KEY (page_slug, section_key)
);

CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  draft_data TEXT NOT NULL CHECK (json_valid(draft_data)),
  published_data TEXT CHECK (published_data IS NULL OR json_valid(published_data)),
  published_category TEXT CHECK (published_category IS NULL OR published_category IN ('access-control', 'cloud-solutions', 'it-infrastructure')),
  published_featured INTEGER NOT NULL DEFAULT 0 CHECK (published_featured IN (0, 1)),
  published_position INTEGER NOT NULL DEFAULT 0 CHECK (published_position >= 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  published_revision INTEGER NOT NULL DEFAULT 0 CHECK (published_revision >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  storage_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size >= 0),
  width INTEGER NOT NULL CHECK (width > 0),
  height INTEGER NOT NULL CHECK (height > 0),
  alt_text TEXT NOT NULL,
  source_note TEXT,
  approval_state TEXT NOT NULL DEFAULT 'draft' CHECK (approval_state IN ('draft', 'approved')),
  public_at TEXT,
  archived_at TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  submission_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  services_json TEXT NOT NULL CHECK (json_valid(services_json)),
  enquiry_type TEXT,
  offer_id TEXT,
  offer_name TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'archived')),
  email_status TEXT NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sending', 'accepted', 'failed', 'unknown')),
  email_attempts INTEGER NOT NULL DEFAULT 0 CHECK (email_attempts >= 0),
  email_attempt_key TEXT,
  email_first_attempt_at TEXT,
  email_last_attempt_at TEXT,
  provider_id TEXT,
  email_error_code TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL CHECK (json_valid(value)),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  updated_at TEXT NOT NULL,
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  revision INTEGER,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_offers_published_category_position ON offers(status, published_category, published_position);
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON enquiries(status, created_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_email_status_created ON enquiries(email_status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_featured_published_offer ON offers(published_featured) WHERE status = 'published' AND published_featured = 1;
