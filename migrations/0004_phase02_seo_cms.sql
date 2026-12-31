-- Phase 02 SEO, AEO, GEO & CMS Expansion (additive only).
-- Preserves all existing pages, page_sections, offers, media, enquiries, site_settings and audit_logs.

ALTER TABLE pages ADD COLUMN target_keyword TEXT;
ALTER TABLE pages ADD COLUMN secondary_keywords TEXT;

CREATE TABLE IF NOT EXISTS cms_entries (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('service', 'guide', 'case_study', 'company')),
  parent_pillar TEXT CHECK (parent_pillar IS NULL OR parent_pillar IN ('access-control', 'cloud-solutions', 'it-infrastructure')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  draft_seo TEXT NOT NULL CHECK (json_valid(draft_seo)),
  published_seo TEXT CHECK (published_seo IS NULL OR json_valid(published_seo)),
  draft_data TEXT NOT NULL CHECK (json_valid(draft_data)),
  published_data TEXT CHECK (published_data IS NULL OR json_valid(published_data)),
  target_keyword TEXT,
  secondary_keywords TEXT CHECK (secondary_keywords IS NULL OR json_valid(secondary_keywords)),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  published_revision INTEGER NOT NULL DEFAULT 0 CHECK (published_revision >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  content_modified_at TEXT,
  updated_by TEXT,
  last_mutation_id TEXT,
  UNIQUE(entry_type, slug)
);

CREATE TABLE IF NOT EXISTS seo_redirects (
  id TEXT PRIMARY KEY,
  source_path TEXT NOT NULL UNIQUE,
  target_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302)),
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS indexnow_submissions (
  id TEXT PRIMARY KEY,
  urls_json TEXT NOT NULL CHECK (json_valid(urls_json)),
  trigger_action TEXT NOT NULL,
  http_status INTEGER,
  response_excerpt TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_entries_type_status ON cms_entries(entry_type, status, slug);
CREATE INDEX IF NOT EXISTS idx_seo_redirects_enabled ON seo_redirects(enabled, source_path);
CREATE INDEX IF NOT EXISTS idx_indexnow_created ON indexnow_submissions(created_at DESC);
