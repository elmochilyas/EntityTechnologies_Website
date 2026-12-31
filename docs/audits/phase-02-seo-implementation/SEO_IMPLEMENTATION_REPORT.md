# Phase 02 SEO, AEO, GEO & Organic Growth Implementation Report

**Client:** Entity Technologies Ltd (`ENTITY TECHNOLOGIES LTD`, Company No. `17415524`)  
**Production URL:** `https://www.entitytechnologiesltd.co.uk/`  
**Deployment Date:** 31 December 2026  
**Deployed Worker Version:** `03c391b7-d6f4-4994-bea2-18e72bcb5aa6` (CI-deployed on `6270a0f`; supersedes Phase 02 initial deploy `389b43d0-427a-4c17-afdd-5f5dca099006` and Phase 01 baseline `cae644e6-29c4-40bb-ba4a-218dd00cb5d8`)  
**Commits:** `348ccec` (Phase 02 code/migration/images/tests) · `1af56b6` (Phase 01/02 deliverables) · `6270a0f` (`ws`/`minimatch` dependency security remediation)  
**GitHub Actions:** `CI` run [`52920149734`](https://github.com/elmochilyas/EntityTechnologies_Website/actions/runs/52920149734) (**`success`**, `12m36s`) · `Deploy Production` run [`52921797574`](https://github.com/elmochilyas/EntityTechnologies_Website/actions/runs/52921797574) (**`success`**, `51s`)

---

## Executive Summary

Phase 02 transitioned Entity Technologies Ltd from a 5-URL brochure site with critical indexing, heading, no-JS image, consent, and LCP bottlenecks into a **22-URL, D1-backed, search-engine-ready commercial B2B platform** — while preserving the approved visual identity, homepage hero animation, security boundary, and zero fabricated claims.

### Headline Outcomes (Verified Against Phase 01 Baseline)
- **Indexable canonical URLs:** **`5` → `22`** (`+17`: 9 dedicated service spokes, `/about`, `/insights`, 5 technical guides, plus `/privacy-policy` aligned in prod).
- **Trailing-slash `200` duplicates:** **`5` → `0`** (`301` enforced in `src/middleware.ts`).
- **Parameterised `/contact?...` indexing:** **`noindex, follow`** live on HTTP `X-Robots-Tag` & HTML meta — **confirmed live by GSC Live URL Test** (`Excluded by 'noindex' tag`), while preselection & UTM attribution continue working.
- **Homepage `<h1>` duplication:** **Eliminated** (`1` clean `sr-only` semantic `<h1>`; typing animation preserved identically).
- **No-JavaScript broken images:** **`8` → `0`** (`5` on `/cloud-solutions`, `3` on `/it-infrastructure` fixed).
- **Mobile Slow 4G + 4× CPU LCP (lab):** **ALL 10 tested routes `<= 2.5s`** — `/it-infrastructure` dropped **`2,864 ms → 2,472 ms`**, `/access-control` **`2,144 ms → 1,412 ms`**. CLS `0.0000–0.0012`.
- **Google Search Console:** Sitemap resubmitted → **`Success`**, discovered pages **`5` → `22`**, **`8`** priority URLs requested for indexing, **`0`** Manual Actions / Security Issues.
- **IndexNow:** Live key `200` + **`POST 22 URLs → HTTP 202 Accepted`** + automatic CMS publish hooks.
- **GA4 (`G-JWKG5PX0XM`) & Consent Mode v2:** `0` pre-consent requests/cookies, exact `default -> update` ordering, live **`gcs=G101`** (`analytics_storage=granted`, `ad_storage=denied`), single `page_view`, PII stripping (`7` query keys + client-side stripping), GSC ↔ GA4 linked, `Form interactions` disabled, unused Key Events removed, unwanted referrals published live via **GTM Version 2**.
- **Keyword master expanded:** **`138` → `229`** unique UK B2B keywords (`0` fabricated metrics).

---

## Architecture & Key Files Modified / Created

- **D1 Migration (`migrations/0004_phase02_seo_cms.sql`):** Applied to Preview (`5e17f3c9-...`) and Production (`94c97ca3-...`). Adds `target_keyword`/`secondary_keywords` to `pages`; creates `cms_entries`, `seo_redirects`, and `indexnow_submissions`.
- **CMS & SEO Core:** `src/content/schemas/cms-entries.ts`, `src/server/cms/{entries-repository,redirects-repository}.ts`, `src/server/seo/{indexnow,health}.ts`, `src/server/seo.ts`, `src/server/config.ts`, `src/server/db/types.ts`, `src/server/content/repository.ts`, `src/server/admin/repository.ts`, `src/server/http.ts`.
- **Routing, Middleware & Headers:** `src/middleware.ts`, `src/layouts/PublicLayout.astro`, `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`, `src/pages/e7a4c91f2b8d406ea3519c8d72f6b04a.txt.ts`, `src/pages/{404,about,contact,privacy-policy,access-control,cloud-solutions,it-infrastructure,[slug]}.astro`, `src/pages/{insights,case-studies}/*`, `src/components/cms/ServiceSpokePage.astro`.
- **Semantics, No-JS & Consent:** `src/components/website/{HomeHero,AnalyticsConsent,Footer}.astro`, `src/components/cloud/{CloudCapabilities,CloudEcosystem}.astro`, `src/components/infrastructure/InfrastructureFloorplan.astro`, `src/components/shared/Icon.astro`.
- **Admin CMS & APIs:** `src/layouts/AdminLayout.astro`, `src/pages/admin/{seo,entries,redirects}.astro`, `src/pages/admin/entries/{new,[id]}.astro`, `src/pages/admin/preview/entry/[id].astro`, `src/pages/api/admin/{pages/[slug]/{publish,seo},offers/[id]/{publish,unpublish,archive},seo/indexnow,entries*,redirects*}.ts`.
- **Verified Content & Sync:** `src/content/{phase02-content,phase02-services,phase02-editorial}.ts`, `scripts/sync-phase02-content.ts`, `scripts/seed-local.ts`.
- **Asset Optimisation:** 16 WebP hero/capability images compressed in-place with `sharp` preserving exact pixel dimensions.
- **Tests:** Updated `tests/seo.test.ts`, `tests/task09-integrations.test.ts`, `tests/helpers/sqlite-d1.ts`; added `tests/phase02-seo-cms.test.ts` and `tests/e2e/seo-regressions.spec.ts`.

---

## Verification Gate Summary

- `npm ci` (clean install): **PASS** (`found 0 vulnerabilities`)
- `npm audit` / `npm audit --audit-level=high` / `npm audit --omit=dev --audit-level=high`: **PASS** (`0` vulnerabilities — remediated `ws@8.23.1 → 8.23.4`, `minimatch@11.0.13 → 11.0.31`, `@isaacs/nonrecursive-glob-match@1.1.0 → 1.1.14` after CI run `#71` / `52912634779` flagged 6 high + 2 moderate transitive advisories)
- `npm run env:validate` & `--mode production`: **PASS** (`READY` across all 4 environments)
- `npm run cf:typegen`: **PASS**
- `npm run check`: **0 errors, 0 warnings** (15 pre-existing hints)
- `npm run lint`: **0 errors, 0 warnings**
- `npm test` (Vitest): **13/13 files, 77/77 tests PASS**
- `npm run test:e2e -- --workers=4 --timeout=60000` (all 5 viewports, Chromium + WebKit): **228 passed, 87 intended skips, 0 failed**
- Local Worker preview smoke test: **7/7 public routes `200`, `/admin` & `/api/admin/offers` `401`**
- GitHub Actions `CI` (`52920149734`): **PASS (`success`, `12m36s`)**
- GitHub Actions `Deploy Production` (`52921797574`): **PASS (`success`, `51s`, Worker `03c391b7-d6f4-4994-bea2-18e72bcb5aa6`)**
- `npm run test:hosted` (production post-deploy): **`31/31 PASS`** (incl. all 12 M365/Resend/MDM DNS records) + Phase 02 endpoint/redirect/404/sitemap spot checks **PASS**
- Live crawl + redirects + 11 bots + no-JS + Slow 4G CWV (`389b43d0` baseline, zero app code change in `6270a0f`): **`22/22` `200`, `10/10` `301`, `11/11` crawlers `200`, `0` broken no-JS images, `10/10` mobile Slow 4G LCP `<= 2.5s`**
- Live GA4 Consent Mode v2 proof: **100% PASS** across pre-consent, reject, accept, withdraw.

## Remaining Security & Configuration Limitations

1. **Transitive `ws` override maintenance:** Upstream `@cloudflare/vite-plugin` and `miniflare` (dev/build simulator dependencies, not bundled into production Worker runtime) exact-pin `ws@8.23.1`; `package.json` `"overrides"` pins `"ws": "^8.23.4"` until Cloudflare releases updated upstream pins.
2. **Cloudflare Super Admin 2FA (`two_factor_authentication_enabled: false`):** Must be enabled by the account owner in Cloudflare profile settings (`D78`).
3. **DNSSEC & CAA records (`B-27`):** Deferred to an owner-approved DNS maintenance window on `.co.uk` and `.com`.
4. **Worker-side EXIF stripping (`D34`):** R2 uploads require pre-upload EXIF sanitisation and admin approval (`approval_state = 'approved'`).
5. **External/owner-gated items:** Bing Webmaster Tools Google sign-in & GSC import (`BLOCKED_ACCESS` at `accounts.google.com`), Service-Area Google Business Profile creation/verification hiding registered office `108 Solihull Lane, B28 9LX` (`BLOCKED_CLIENT_DECISION`), GA4 Admin invite for `Shazad1210@googlemail.com` in desktop Chrome, GA4 historical `0%` consent banner clearing window (24–72h after live `gcs=G101` signals), formal legal sign-off on Privacy Policy / 365-day retention (`D78`), and optional `AI_TRAINING_CRAWLERS_DISALLOW` policy toggle.

---

## Complete Deliverable Index (`docs/audits/phase-02-seo-implementation/`)

1. `SEO_IMPLEMENTATION_REPORT.md` (this file)
2. `UPDATED_KEYWORD_MASTER.csv` (`229` UK B2B keywords, `15` cols, zero invented metrics)
3. `FINAL_KEYWORD_URL_MAPPING.csv` (`22` live + `4` draft URLs)
4. `IMPLEMENTATION_BACKLOG_STATUS.md` (`B-01`..`B-32` exact status register)
5. `PRODUCTION_VALIDATION_REPORT.md` (full crawl, redirects, headers, schema, CWV lab vs field)
6. `SEARCH_ENGINE_CONFIGURATION_REPORT.md` (GSC, IndexNow `202`, `robots.txt`, Bing WMT `BLOCKED_ACCESS`, local readiness)
7. `ANALYTICS_VALIDATION_REPORT.md` (GA4 Consent Mode v2 proof, GTM v2, redaction, key events)
8. `CONTENT_AND_BACKLINK_ROADMAP.md` (published content, 90-day calendar, asset checklist, outreach drafts)
9. `BEFORE_AFTER_METRICS.json` (machine-readable Phase 01 vs Phase 02 comparison & targets)
10. `REMAINING_CLIENT_ACTIONS.md` (prioritised owner checklist for Mohammed Shahzad)
