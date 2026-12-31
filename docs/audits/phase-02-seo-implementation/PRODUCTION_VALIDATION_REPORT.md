# Production Validation Report — Phase 02

**Audit timestamp (UTC):** `2026-12-31T05:41:05Z` (initial full crawl) · `2026-12-31T07:15Z` (closeout re-verification post-CI deploy)  
**Production URL:** `https://www.entitytechnologiesltd.co.uk/`  
**Deployed Worker Version ID:** `03c391b7-d6f4-4994-bea2-18e72bcb5aa6` (CI-deployed via run `52921797574` on `6270a0f`; supersedes `389b43d0-427a-4c17-afdd-5f5dca099006` and `cae644e6-29c4-40bb-ba4a-218dd00cb5d8`)  
**Git Commits:** `348ccec` (Phase 02 code) · `6270a0f` (`ws`/`minimatch` dependency security remediation, pushed to `origin/main`)  
**GitHub Actions:** `CI` [`52920149734`](https://github.com/elmochilyas/EntityTechnologies_Website/actions/runs/52920149734) (`success`, `12m36s`) · `Deploy Production` [`52921797574`](https://github.com/elmochilyas/EntityTechnologies_Website/actions/runs/52921797574) (`success`, `51s`)  
**D1 Databases Migrated & Synced:** Preview (`5e17f3c9-ba13-43bf-813c-62f2c1c415fc`) & Production (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`) via `migrations/0004_phase02_seo_cms.sql`

---

## 1. Hosted Acceptance Gate (`npm run test:hosted`)

Result: **31 / 31 PASS** (`0` failures)
- Public routes `200`, canonicals, `<h1>`, no unintended `noindex`: PASS
- Security headers (`CSP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`): PASS
- `/robots.txt` `200`, `/sitemap.xml` `200`, `/404` `404`: PASS
- Unauthenticated protection (`/admin`, `/api/admin/offers`, `/api/admin/enquiries`, `/api/admin/media` -> `302` Cloudflare Access): PASS
- DNS/email preservation (`entitytechnologiesltd.co.uk` & `.com` MX, SPF, DMARC, Microsoft verification TXT, Autodiscover, Resend DKIM, MDM CNAMEs): **12 / 12 PASS**

---

## 2. Live Crawl of All 22 Indexable Canonical URLs

**Summary:** `22/22` HTTP `200` · `22/22` exact self-canonical · `22/22` single clean `<h1>` · `22/22` valid JSON-LD with E.164 `+441213141218` & Companies House CRN `17415524` · `22/22` `Cache-Control: public, max-age=60, stale-while-revalidate=600`

| Path | Status | Title Len | Desc Len | H1 Count | Canonical Exact | JSON-LD `@graph` Types |
|---|---:|---:|---:|---:|---|---|
| `/` | 200 | 58 | 142 | 1 | Yes | `Organization`, `WebSite`, `OfferCatalog` |
| `/access-control` | 200 | 56 | 139 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/cloud-solutions` | 200 | 56 | 135 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/it-infrastructure` | 200 | 55 | 139 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/contact` | 200 | 51 | 138 | 1 | Yes | `Organization`, `ContactPage`, `BreadcrumbList` |
| `/privacy-policy` | 200 | 41 | 152 | 1 | Yes | `Organization`, `WebPage`, `BreadcrumbList` |
| `/about` | 200 | 58 | 152 | 1 | Yes | `Organization`, `AboutPage`, `BreadcrumbList`, `FAQPage` |
| `/paxton-access-control` | 200 | 59 | 151 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/door-entry-systems` | 200 | 54 | 148 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/cctv-installation` | 200 | 53 | 136 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/microsoft-365-migration` | 200 | 57 | 144 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/sharepoint-implementation` | 200 | 59 | 140 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/identity-management` | 200 | 56 | 141 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/business-wifi-installation` | 200 | 57 | 144 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/structured-cabling` | 200 | 56 | 145 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/interactive-screens` | 200 | 56 | 140 | 1 | Yes | `Organization`, `Service`, `BreadcrumbList`, `FAQPage` |
| `/insights` | 200 | 54 | 156 | 1 | Yes | `Organization`, `CollectionPage`, `BreadcrumbList` |
| `/insights/commercial-access-control-cost-factors-uk` | 200 | 50 | 152 | 1 | Yes | `Organization`, `TechArticle`, `BreadcrumbList`, `FAQPage` |
| `/insights/paxton-access-control-options-guide` | 200 | 52 | 148 | 1 | Yes | `Organization`, `TechArticle`, `BreadcrumbList`, `FAQPage` |
| `/insights/commercial-cctv-planning-uk-gdpr-guide` | 200 | 44 | 139 | 1 | Yes | `Organization`, `TechArticle`, `BreadcrumbList`, `FAQPage` |
| `/insights/microsoft-365-email-sharepoint-migration-checklist` | 200 | 53 | 146 | 1 | Yes | `Organization`, `TechArticle`, `BreadcrumbList`, `FAQPage` |
| `/insights/office-structured-cabling-and-wifi-planning-guide` | 200 | 51 | 147 | 1 | Yes | `Organization`, `TechArticle`, `BreadcrumbList`, `FAQPage` |

---

## 3. Redirects, Parameterised URLs, 404s & Unpublished Drafts

### Permanent Redirects (`10 / 10` HTTP `301` Single-Hop)
| Request URL | Status | Location Header |
|---|---:|---|
| `https://www.entitytechnologiesltd.co.uk/access-control/` | 301 | `https://www.entitytechnologiesltd.co.uk/access-control` |
| `https://www.entitytechnologiesltd.co.uk/paxton-access-control/` | 301 | `https://www.entitytechnologiesltd.co.uk/paxton-access-control` |
| `https://www.entitytechnologiesltd.co.uk/guides` | 301 | `https://www.entitytechnologiesltd.co.uk/insights` |
| `http://entitytechnologiesltd.co.uk/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `https://entitytechnologiesltd.co.uk/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `http://www.entitytechnologiesltd.co.uk/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `http://entitytechnologiesltd.com/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `https://entitytechnologiesltd.com/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `http://www.entitytechnologiesltd.com/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |
| `https://www.entitytechnologiesltd.com/` | 301 | `https://www.entitytechnologiesltd.co.uk/` |

### Indexing Controls on Edge, Parameterised & Draft Routes
| Path | Status | `X-Robots-Tag` | `Cache-Control` | Meta Robots | Canonical |
|---|---:|---|---|---|---|
| `/contact?type=upgrade` | 200 | `noindex, follow` | `private, no-store` | `noindex, follow` | `https://www.entitytechnologiesltd.co.uk/contact` |
| `/contact?service=access-control&type=new-installation` | 200 | `noindex, follow` | `private, no-store` | `noindex, follow` | `https://www.entitytechnologiesltd.co.uk/contact` |
| `/does-not-exist-phase02` | 404 | `noindex, nofollow` | `private, no-store` | `noindex, nofollow` | `https://www.entitytechnologiesltd.co.uk/404` |
| `/birmingham-west-midlands` (draft) | 404 | `noindex, nofollow` | `private, no-store` | `noindex, nofollow` | `https://www.entitytechnologiesltd.co.uk/404` |
| `/insights/choosing-key-fobs-cards-and-mobile-credentials` (draft) | 404 | `noindex, nofollow` | `private, no-store` | `noindex, nofollow` | `https://www.entitytechnologiesltd.co.uk/404` |
| `/case-studies/template-commercial-access-and-network-installation` (draft) | 404 | `noindex, nofollow` | `private, no-store` | `noindex, nofollow` | `https://www.entitytechnologiesltd.co.uk/404` |

---

## 4. `robots.txt`, `sitemap.xml`, IndexNow & No-JS Images

- **`/robots.txt`:** `200`, `Cache-Control: public, max-age=300, must-revalidate`. Explicit `Allow: /` blocks for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Applebot` and `*`; disallows `/admin`, `/api/admin`, `/admin/preview`; includes `Sitemap: https://www.entitytechnologiesltd.co.uk/sitemap.xml`. AI training crawler disallow flag (`AI_TRAINING_CRAWLERS_DISALLOW`) is currently `"false"` pending optional owner policy preference.
- **`/sitemap.xml`:** `200`, `application/xml; charset=utf-8`, **`22` canonical URLs**, **`0` parameterised URLs**. Note: initial sync updated all 21 content rows simultaneously (`2026-12-31T05:39:28.589Z`); `/privacy-policy` intentionally omits `<lastmod>`. Going forward, `site_settings` edits no longer contaminate page `<lastmod>` and unchanged `cms_entries` re-publishes preserve `content_modified_at`.
- **IndexNow Live Submission:** Key file `https://www.entitytechnologiesltd.co.uk/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` returned `200` with exact key match; live `POST` to `https://api.indexnow.org/IndexNow` with all `22` URLs returned **`HTTP 202 Accepted`**, logged to production D1 `indexnow_submissions` (`id = phase02-initial-deploy`).
- **No-JavaScript Image Integrity:** **0 broken images** across all 5 core routes (`/` `0`, `/access-control` `0`, `/cloud-solutions` `0` [was `5`!], `/it-infrastructure` `0` [was `3`!], `/contact` `0`).
- **11-Crawler Edge Test:** `11/11` (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `Claude-SearchBot`, `ClaudeBot`, `Applebot`, `Google-Extended`, `DuckDuckBot`) returned **`HTTP 200`**, `cf-mitigated: null`.

---

## 5. Performance: Laboratory Core Web Vitals vs Field Data

> **Methodology disclosure:** Real-user **CrUX field data** remains unavailable (`NO_CRUX_DATA` in GSC due to low site traffic). Figures below are **synthetic laboratory runs** via live headless Chromium Playwright (`412×823`, Slow 4G `1.6 Mbps / 150 ms RTT`, `4×` CPU throttling for mobile; `1440×900` unthrottled broadband for desktop). INP requires field data or sustained interactive traces and is therefore marked `UNKNOWN_NO_CRUX_DATA`.

### Mobile (Slow 4G + 4× CPU) — Before (Phase 01) vs After (Phase 02)
| Route | Phase 01 LCP | Phase 02 LCP | Delta | Phase 02 FCP | Phase 02 TTFB | Phase 02 CLS | Transfer (KB) | Target (`<=2.5s`) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 1,356 ms | **1,240 ms** | -116 ms | 1,240 ms | 194 ms | 0.0010 | 284 KB | PASS |
| `/access-control` | 2,144 ms | **1,412 ms** | **-732 ms** | 1,356 ms | 173 ms | 0.0000 | 291 KB | PASS |
| `/cloud-solutions` | 2,384 ms | **2,136 ms** | -248 ms | 1,484 ms | 211 ms | 0.0012 | 350 KB | PASS |
| `/it-infrastructure` | 2,864 ms | **2,472 ms** | **-392 ms** | 1,360 ms | 196 ms | 0.0010 | 380 KB | **PASS** (was NEEDS_IMPROVEMENT) |
| `/contact` | 1,360 ms | **1,208 ms** | -152 ms | 1,208 ms | 191 ms | 0.0000 | 164 KB | PASS |
| `/paxton-access-control` | — | **1,324 ms** | new | 1,256 ms | 164 ms | 0.0000 | 201 KB | PASS |
| `/cctv-installation` | — | **1,952 ms** | new | 1,524 ms | 441 ms | 0.0000 | 229 KB | PASS |
| `/interactive-screens` | — | **1,776 ms** | new | 1,236 ms | 150 ms | 0.0000 | 260 KB | PASS |
| `/about` | — | **1,136 ms** | new | 1,136 ms | 150 ms | 0.0000 | 168 KB | PASS |
| `/insights` | — | **1,088 ms** | new | 1,088 ms | 150 ms | 0.0000 | 167 KB | PASS |

### Desktop (`1440×900`, standard broadband)
| Route | TTFB | FCP | LCP | CLS |
|---|---:|---:|---:|---:|
| `/` | 204 ms | 512 ms | **512 ms** | 0.0017 |
| `/access-control` | 191 ms | 516 ms | **516 ms** | 0.0005 |
| `/cloud-solutions` | 208 ms | 520 ms | **536 ms** | 0.0016 |
| `/it-infrastructure` | 191 ms | 520 ms | **528 ms** | 0.0010 |
| `/contact` | 215 ms | 488 ms | **488 ms** | 0.0007 |

---

## 6. Local CI, Dependency Security & GitHub Actions Results

- **Dependency vulnerability remediation (`6270a0f`, resolving failed CI run `#71` / `52912634779`):**
  - `ws`: `8.23.1` → **`8.23.4`** via `package.json` `"overrides"` (`GHSA-rx28-c24h-x234`, `GHSA-w7p6-25gg-jppr`, `GHSA-8862-65x6-997w`, `GHSA-25qv-j4h4-x525`). Upstream `@cloudflare/vite-plugin` and `miniflare` exact-pin `8.23.1`; override must remain until Cloudflare updates upstream pins.
  - `minimatch`: `11.0.13` → **`11.0.31`** (`GHSA-p9q2-3w37-w9wr`, `GHSA-69rp-mmxg-f33g`, `GHSA-x3pc-7mcg-p4r2`).
  - `@isaacs/nonrecursive-glob-match`: `1.1.0` → **`1.1.14`** (`GHSA-69rp-mmxg-f33g`).
  - `npm audit` / `npm audit --audit-level=high` / `npm audit --omit=dev --audit-level=high`: **`0 vulnerabilities`** (`0 low, 0 moderate, 0 high, 0 critical`).
- Clean `npm ci`: **PASS** (`found 0 vulnerabilities`)
- `npm run env:validate` & `--mode production`: **PASS** (`READY`)
- `npm run cf:typegen`: **PASS**
- `npm run check` (`astro check`): **0 errors, 0 warnings** (15 pre-existing Zod deprecation hints)
- `npm run lint` (`eslint .`): **0 errors, 0 warnings**
- `npm test` (Vitest): **13 / 13 files, 77 / 77 tests PASS** (incl. `tests/phase02-seo-cms.test.ts` & updated `tests/seo.test.ts`)
- `npm run test:e2e -- --workers=4 --timeout=60000` (full 5-viewport Chromium + WebKit): **228 passed, 87 intended skips, 0 failed**
- Local Worker preview smoke test: **7/7 public routes `200`, `/admin` & `/api/admin/offers` `401`**
- GitHub Actions `CI` (`52920149734`, SHA `6270a0f`): **PASS (`success`, `12m36s`)**
- GitHub Actions `Deploy Production` (`52921797574`, SHA `6270a0f`): **PASS (`success`, `51s`, `skip_deploy=false`, Worker `03c391b7-d6f4-4994-bea2-18e72bcb5aa6`)**
- Post-deploy live spot checks on `03c391b7-d6f4-4994-bea2-18e72bcb5aa6`: `test:hosted` **`31/31 PASS`**, `/`, `/access-control`, `/paxton-access-control`, `/cctv-installation`, `/interactive-screens`, `/about`, `/insights`, `/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` all `200`, `/contact?type=upgrade` `200` + `noindex, follow`, `/access-control/` `301`, `/closeout-404-check` `404` + `noindex, nofollow` + `private, no-store`, `/sitemap.xml` `200` (`22` URLs).
