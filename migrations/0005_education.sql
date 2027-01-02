-- Additive migration for Education sector page and enquiry sector attribution.
-- Preserves all existing pages, page_sections, enquiries and foreign keys cleanly
-- in both transactional D1 migrations and standalone SQLite test runners.

CREATE TABLE pages_new (
  slug TEXT PRIMARY KEY CHECK (slug IN ('home', 'access-control', 'cloud-solutions', 'it-infrastructure', 'education', 'contact')),
  draft_seo TEXT NOT NULL CHECK (json_valid(draft_seo)),
  published_seo TEXT NOT NULL CHECK (json_valid(published_seo)),
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  published_revision INTEGER NOT NULL DEFAULT 0 CHECK (published_revision >= 0),
  updated_at TEXT,
  published_at TEXT,
  updated_by TEXT,
  last_mutation_id TEXT,
  target_keyword TEXT,
  secondary_keywords TEXT
);

INSERT INTO pages_new (
  slug, draft_seo, published_seo, revision, published_revision,
  updated_at, published_at, updated_by, last_mutation_id,
  target_keyword, secondary_keywords
)
SELECT
  slug, draft_seo, published_seo, revision, published_revision,
  updated_at, published_at, updated_by, last_mutation_id,
  target_keyword, secondary_keywords
FROM pages;

CREATE TABLE page_sections_new (
  page_slug TEXT NOT NULL REFERENCES pages_new(slug) ON UPDATE CASCADE ON DELETE RESTRICT,
  section_key TEXT NOT NULL,
  draft_data TEXT NOT NULL CHECK (json_valid(draft_data)),
  published_data TEXT NOT NULL CHECK (json_valid(published_data)),
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK (schema_version > 0),
  PRIMARY KEY (page_slug, section_key)
);

INSERT INTO page_sections_new (page_slug, section_key, draft_data, published_data, schema_version)
SELECT page_slug, section_key, draft_data, published_data, schema_version
FROM page_sections;

DROP TABLE page_sections;
DROP TABLE pages;

ALTER TABLE pages_new RENAME TO pages;
ALTER TABLE page_sections_new RENAME TO page_sections;

ALTER TABLE enquiries ADD COLUMN sector TEXT;
ALTER TABLE enquiries ADD COLUMN organisation_type TEXT;

CREATE INDEX IF NOT EXISTS idx_enquiries_sector_created ON enquiries(sector, created_at);
