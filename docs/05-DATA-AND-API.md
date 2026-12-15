# D1 data model and server contracts

SQLite-compatible migrations, foreign keys, prepared statements, timestamps UTC ISO-8601, UUIDs generated server-side (stable slugs for routes). No raw SQL from user inputs. `STRICT` tables optional if supported; use CHECK constraints and Zod. JSON stored as TEXT with `json_valid()` where compatible. Never store secrets in settings or audit logs. Schema below is the implementation contract; map names consistently. Verify D1 support in local workerd. Use explicit versioned migrations, not runtime schema changes.

## Tables (8)
| Table | Fields and constraints |
|---|---|
| `pages` | `slug TEXT PK` (home/access-control/cloud-solutions/it-infrastructure/contact); `draft_seo TEXT NOT NULL`, `published_seo TEXT NOT NULL` (JSON); `revision INTEGER NOT NULL DEFAULT 0`; `published_revision INTEGER NOT NULL DEFAULT 0`; `updated_at`, `published_at`, `updated_by` nullable initially. Fixed routes; seed all five. |
| `page_sections` | `page_slug TEXT FK pages`, `section_key TEXT`, `draft_data TEXT NOT NULL`, `published_data TEXT NOT NULL`, `schema_version INTEGER DEFAULT 1`; PK(page_slug, section_key). One row per registry section; code-owned key/order. |
| `offers` | `id TEXT PK`, `slug TEXT UNIQUE NOT NULL`, `draft_data TEXT NOT NULL`, `published_data TEXT NULL`, `published_category TEXT NULL`, `published_featured INTEGER DEFAULT 0`, `published_position INTEGER DEFAULT 0`, `status TEXT CHECK draft/published/archived`, `revision INTEGER DEFAULT 0`, `published_revision INTEGER DEFAULT 0`, `created_at`, `updated_at`, `published_at`. Category enum; duplicate searchable values copied from published JSON only in same atomic update. |
| `media` | `id TEXT PK`, `storage_key TEXT UNIQUE`, `mime_type`, `byte_size INTEGER`, `width INTEGER`, `height INTEGER`, `alt_text TEXT`, `source_note TEXT`, `approval_state TEXT CHECK draft/approved`, `public_at TEXT NULL` (ever publicly released), `archived_at TEXT NULL`, `revision INTEGER`, `last_mutation_id TEXT NULL`, `created_at`, `created_by`. Do not use original file name as key. |
| `enquiries` | `id TEXT PK`, `submission_key TEXT UNIQUE NOT NULL`, `payload_hash TEXT NOT NULL`, `full_name`, `company NULL`, `email`, `phone NULL`, `location NULL`, `services_json`, `enquiry_type NULL`, `offer_id TEXT NULL` (no cascade; snapshot), `offer_name NULL`, `message`, `status TEXT CHECK new/in_progress/resolved/archived`, `email_status TEXT CHECK pending/sending/accepted/failed/unknown`, `email_attempts INTEGER DEFAULT 0`, `email_attempt_key TEXT NULL`, `email_first_attempt_at TEXT NULL`, `email_last_attempt_at TEXT NULL`, `provider_id TEXT NULL`, `email_error_code TEXT NULL` (safe enum, not raw error), `notification_fingerprint TEXT NULL`, `created_at`, `updated_at`. |
| `site_settings` | `key TEXT PK`, `value TEXT NOT NULL` JSON, `revision INTEGER DEFAULT 0`, `updated_at`, `updated_by`; prefer one row `public_company` with typed object for atomic save. |
| `audit_logs` | `id TEXT PK`, `actor TEXT`, `action TEXT`, `entity_type TEXT`, `entity_id TEXT`, `revision INTEGER NULL`, `created_at`; minimal metadata only; no draft text, message, credentials or contact PII. |
| `contact_rate_limits` | `source_hash TEXT PK`, `window_start INTEGER`, `request_count INTEGER`, `updated_at`; HMAC-derived source bucket only, with bounded cleanup; never store the raw address. |

Indexes: offers(status,published_category,published_position), enquiries(status,created_at), enquiries(email_status,created_at), enquiries(updated_at), media(archived_at,created_at), audit_logs(created_at). Partial unique index on `offers(published_featured)` where status='published' and published_featured=1, or enforce within transaction with equivalent guarantee. Use CHECK enums for categories/status/boolean flags and nonnegative counts. D1 JSON media references cannot use direct FK: validate in repository for all draft/publish writes and scan JSON references before archive; avoid hard deleting media during launch. No hard-delete UI except enquiries. If reference index later necessary, add measured migration. No cascaded loss of enquiry history. Migration `0003_task05.sql` is additive and must be applied after `0002`.

## JSON schemas
- SEO `{title, description, shareImageId?: UUID, indexable: boolean}`; public core pages default true; admin/preview always noindex regardless. Canonical generated, no arbitrary canonical editor. Enforce reasonable limits and escape metadata.
- Section schemas registry per page/key: plain text, named arrays and stable IDs, optional `enabled` only for optional sections. `image: {mediaId, altOverride?, decorative?}`. Validate references, maximum lengths/list sizes and allowed enum keys. No editor HTML, iframe, JS, arbitrary SVG, arbitrary URLs or CSS. See page spec. Schema changes require migration or compatible decoding and tests.
- Offer `{name, headline, category, summary, description, inclusions: string[], image: ImageRef, ctaLabel, featured: boolean, position: integer, priceText?: string}`. Slug fixed, validate `^[a-z0-9]+(?:-[a-z0-9]+)*$` and max 80; category exact service IDs. Limit inclusions 12, summary 300, description 1000. Approved price text only; no pricing calculations.
- Company `{displayName, description, publicEmail?, publicPhone?, address?: {...}, serviceAreas?: string[], openingHours?: string[], socialLinks?: {label,url}[]}`; require https approved hosts for social links and sensible email/tel validation; absent means omit. Never include enquiry recipient secret in public object.
- Enquiry: `fullName` 2–100, `company` 0–150, `email` valid <=254, `phone` optional <=40, `location` optional <=150, `services` enum array max 3 or special exclusive `unsure` (UI “Multiple services” opens multiselect, not a fake fourth service); `type` optional enum `new-installation|upgrade|consultation|support|other`, `offerSlug` optional, `message` 10–3000, `submissionKey` UUID client-generated per form attempt, `turnstileToken` required, `website` honeypot empty. Trim, reject unexpected fields or strip explicitly, normalise empty strings to null. Offer valid only if published and matches selected category; invalid submission returns field error; query prefill ignores invalid. No HTML; escape email templates. Never accept client email recipient, status or timestamps.

## Publishing/concurrency implementation
Use page-level revision for draft changes including SEO. Mutations carry expectedRevision. D1 batch is transactional, but `UPDATE ... WHERE revision=?` changing 0 rows is not itself an error. Gate **every subsequent statement** on a unique mutation marker or a verifiable revision guard, or use a first-statement constraint assertion that throws and rolls back when CAS fails. Example add a `last_mutation_id TEXT` column in migration, set it to a fresh UUID with CAS; all subsequent statements select/check that marker, including audit insertion; if first statement changes 0, none change, return 409. Test with concurrent saves. Avoid read-then-write without guard. Publish all sections and metadata in one batch; promote approved referenced media via guarded statement, including offer image/SEO. Media approval must be checked at write time; avoid destructive media operations or races by immutable objects and no hard-delete. Validate all drafts at publish, not only changed field. For stale data or invalid refs, fail closed and keep prior published values. Offers use single guarded update plus audit/media operations; partial unique featured rule may return 409 if another featured offer exists. Settings update uses CAS.

## API contracts (Astro endpoints; forms may wrap same server service)
JSON response `{ok:true,data:...}` or `{ok:false,error:{code,message,fields?}}`; no internal stack. Use consistent status codes (400 malformed, 401 unauthenticated, 403 forbidden/CSRF, 404 unknown, 409 revision/idempotency conflict, 413 too large, 415 unsupported media, 422 validation, 429 rate limit, 503 temporary failure). Prefer same-origin, no permissive CORS. All admin routes/API verify Access and mutation origin. POST contact requires same-origin form submission, Turnstile and rate limit. Use `Cache-Control: no-store` for API and errors containing private data.

| Method/path | Request / response |
|---|---|
| POST `/api/contact` | validated enquiry; response 201 `{reference, notificationPending?}` once durably saved; safe replay 200 same reference; no personal data returned. Live collection is enabled only by the server-side staging/production privacy and provider configuration gate. |
| GET `/media/[id]` | public approved/previously published media only; bytes, verified type, nosniff, immutable cache; 404 otherwise |
| GET `/api/admin/media/[id]/file` | authenticated private preview bytes, no-store |
| GET `/api/admin/pages/[slug]` | draft + published section fields and revision |
| PATCH `/api/admin/pages/[slug]/sections/[key]` | `{expectedRevision,data}` -> new revision |
| PATCH `/api/admin/pages/[slug]/seo` | `{expectedRevision,data}` -> new revision |
| POST `/api/admin/pages/[slug]/publish` | `{expectedRevision}` -> publishedRevision |
| POST `/api/admin/pages/[slug]/discard` | `{expectedRevision}` -> new revision |
| GET/POST `/api/admin/offers` | list / create draft; validated payload |
| PATCH `/api/admin/offers/[id]` | save draft with revision |
| POST `/api/admin/offers/[id]/publish` | CAS validate/promote |
| POST `/api/admin/offers/[id]/unpublish` or `/archive` | CAS remove public offer |
| GET/POST `/api/admin/media` | paginated list / multipart upload; return metadata |
| PATCH `/api/admin/media/[id]` | validate alt/approval; no arbitrary object key |
| POST `/api/admin/media/[id]/archive` | refuse used asset, no hard-delete v1 |
| GET `/api/admin/enquiries` | pagination/status (no public access); minimal list |
| GET/PATCH/DELETE `/api/admin/enquiries/[id]` | detail / status update / authorised deletion with confirmation |
| POST `/api/admin/enquiries/[id]/retry-email` | safe server retry rules; no recipient override |
| GET/PATCH `/api/admin/settings` | approved public company config + revision; no secrets |

Do not implement duplicate API and Astro actions unnecessarily. Endpoint names are stable contract; internal implementation may use services and progressive forms. Reads via server repository when page SSR; no client request required for static text. Limit list page size 50, deterministic ordering. No public CRUD endpoints.

## Seeds and data lifecycle
Use source-approved business copy; latest Stitch headings as draft/approved after owner review. Seed only factual structural counters (3 disciplines, 5 commitments, 4 proposed stages) or hide. Seed three offers as draft unless explicitly approved; fixtures for tests may publish marked sample records locally only. Development fixture seed separate from production baseline; production seeding idempotent and never overwrites edited data. Initial production page rows can hold approved minimal copy; no fake details. Required imagery must be licensed and approved before publish. Preserve historical enquiries when offer removed. Define retention with owner before live contact, purge expired records on documented manual schedule initially. Backup D1 and R2 before migration; no raw production PII in Git/logs. 
