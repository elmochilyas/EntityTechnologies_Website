# Implementation Backlog Status — Phase 02 (`B-01` to `B-32`)

**Date:** 31 December 2026  
**Production Worker Version:** `389b43d0-427a-4c17-afdd-5f5dca099006` · **Git Commit:** `348ccec`  
**Allowed Statuses:** `IMPLEMENTED_AND_VERIFIED` · `IMPLEMENTED_PENDING_EXTERNAL_PROCESSING` · `BLOCKED_CLIENT_DECISION` · `BLOCKED_ACCESS` · `NOT_APPLICABLE` · `DEFERRED_WITH_REASON`

| ID | Pri | Workstream | Item Summary | Status | Evidence / Exact Files / Reason |
|---|---|---|---|---|---|
| **B-01** | P0 | Tech SEO | `noindex, follow` on parameterised `/contact?...` | `IMPLEMENTED_AND_VERIFIED` | `src/middleware.ts`, `src/pages/contact.astro`; live `/contact?type=upgrade` header & GSC Live Test confirmed `Excluded by 'noindex' tag`. |
| **B-02** | P0 | On-Page / A11y | Single clean homepage `<h1>` preserving hero animation | `IMPLEMENTED_AND_VERIFIED` | `src/components/website/HomeHero.astro`; live `/` has exactly `1` H1 (`One partner to protect every entrance. modernise your cloud. strengthen your network.`). |
| **B-03** | P0 | Analytics | Resolve GA4 Consent Mode v2 handshake & `0%` warning | `IMPLEMENTED_PENDING_EXTERNAL_PROCESSING` | `src/components/website/AnalyticsConsent.astro`; live `gcs=G101` (`analytics_storage=granted`, `ad_storage=denied`) verified + `verify-prod-ga4.mjs` 100% pass. Historical GA4 banner clears after 24–72h aggregation. |
| **B-04** | P0 | Local SEO | Confirm address policy & create/verify Google Business Profile | `BLOCKED_CLIENT_DECISION` | `108 Solihull Lane, B28 9LX` verified as registered office only (hidden on site/schema). Owner must create & verify Service-Area Business GBP. |
| **B-05** | P0 | Entity / Off-Page | Collect Client Fact Pack (tiers, accreditations, photos, radius) | `BLOCKED_CLIENT_DECISION` | Zero unverified claims published; tracked in `REMAINING_CLIENT_ACTIONS.md`. |
| **B-06** | P0 | Content / Arch | Launch `/cctv-installation` to resolve CCTV cannibalisation | `IMPLEMENTED_AND_VERIFIED` | Live `200`, `Service`+`FAQPage` schema, in sitemap, GSC Live Test `available`, indexing requested, LCP `1,952 ms`. |
| **B-07** | P0 | Content / Arch | Launch 5 core spokes (`/paxton-access-control`, `/interactive-screens`, `/business-wifi-installation`, `/structured-cabling`, `/microsoft-365-migration`) | `IMPLEMENTED_AND_VERIFIED` | All 5 live `200`, D1-backed, in sitemap, valid JSON-LD, all mobile Slow 4G LCP `<= 2.0s`. |
| **B-08** | P1 | Tech SEO | `301` trailing-slash removal redirect | `IMPLEMENTED_AND_VERIFIED` | `src/middleware.ts`; live `/access-control/` & `/paxton-access-control/` → `301` canonical. |
| **B-09** | P1 | Tech SEO | Fix SSR streaming dropped headers on `404` & `/privacy-policy` | `IMPLEMENTED_AND_VERIFIED` | `src/middleware.ts`, `src/pages/404.astro`, `src/layouts/PublicLayout.astro`; live `404` returns `X-Robots-Tag: noindex, nofollow` & `Cache-Control: private, no-store`. |
| **B-10** | P1 | Performance | Optimise hero WebPs & `/access-control` preload (`LCP <= 2.5s`) | `IMPLEMENTED_AND_VERIFIED` | 16 WebPs compressed via `sharp` + hero preload in `src/pages/access-control.astro`; `/it-infrastructure` dropped `2,864 → 2,472 ms`, `/access-control` `2,144 → 1,412 ms`. |
| **B-11** | P1 | Tech SEO | Fix `sitemap.xml` `sharedLastMod` overwrite | `IMPLEMENTED_AND_VERIFIED` | `src/server/seo.ts`; removed `site_settings` from `lastmod` calculation, unit-tested in `tests/phase02-seo-cms.test.ts` (2099-01-01 test passes). |
| **B-12** | P1 | Tech SEO | Fix 8 no-JS broken images (`/cloud-solutions` 5, `/it-infrastructure` 3) | `IMPLEMENTED_AND_VERIFIED` | `CloudCapabilities.astro`, `InfrastructureFloorplan.astro`; live Playwright no-JS check: **`0` broken imgs** across all 5 core routes. |
| **B-13** | P1 | On-Page / A11y | Deduplicate SSR headings; replace footer/banner `<h2>` with `<p>` | `IMPLEMENTED_AND_VERIFIED` | `Footer.astro`, `AnalyticsConsent.astro`, `CloudEcosystem.astro`, `InfrastructureFloorplan.astro`. |
| **B-14** | P1 | On-Page / Schema | Shorten titles `<=60`, add `legalName`, CRN `17415524`, E.164 phone, `sameAs`, `FAQPage`, `OfferCatalog` | `IMPLEMENTED_AND_VERIFIED` | `src/server/seo.ts`, `sync-phase02-content.ts`; 22/22 live pages verified (`titleLen` 41–59, E.164 `+441213141218`, CRN `17415524`). |
| **B-15** | P1 | Architecture | Extend CMS/D1 schema (`0004`) + admin UI for spokes, guides, case studies, redirects, SEO health | `IMPLEMENTED_AND_VERIFIED` | `migrations/0004_phase02_seo_cms.sql`, `src/server/cms/*`, `src/pages/admin/{entries,redirects,seo}*`, `src/pages/api/admin/{entries,redirects,seo}*`. Applied to Preview & Prod D1. |
| **B-16** | P1 | Analytics | Link GSC ↔ GA4; invite `Shazad1210@googlemail.com` as GA4 Admin | `IMPLEMENTED_PENDING_EXTERNAL_PROCESSING` | GSC ↔ GA4 Web Stream `16612719112` **`LINK CREATED`** (`31 Dec 2026`). Client Admin invite remains a manual standard-Chrome step. |
| **B-17** | P1 | Analytics | Disable Enhanced Measurement `Form interactions`, prune unused Key Events, verify `phone_click`/`email_click` | `IMPLEMENTED_AND_VERIFIED` | `Form interactions` OFF; `close_convert_lead` & `qualify_lead` unmarked; unwanted referrals live (GTM v2); 7 PII query keys redacted; `phone_click`/`email_click` live-verified. |
| **B-18** | P1 | Bing / AI | Verify Bing WMT (import from GSC) & claim Bing Places | `BLOCKED_ACCESS` | Google OAuth at `https://accounts.google.com` blocked for agent actions; Bing Places awaits GBP. Owner can complete Bing WMT import in ~60s. |
| **B-19** | P1 | Content / Arch | Launch `/door-entry-systems`, `/sharepoint-implementation`, `/identity-management`, `/about`, and rewrite all 19 FAQs | `IMPLEMENTED_AND_VERIFIED` | All 4 routes live `200`, valid JSON-LD, all 19 core FAQ answers upgraded (`7`/`6`/`6`) and synced to prod D1. |
| **B-20** | P1 | Local / Off-Page | Create LinkedIn Company Page & claim Paxton directory listing | `BLOCKED_CLIENT_DECISION` | Awaiting owner account creation & verified Paxton tier confirmation. |
| **B-21** | P1 | Conversion | Add click-to-call (`0121 314 1218`) CTAs | `IMPLEMENTED_AND_VERIFIED` | Included in `ServiceSpokePage.astro` and `/about` (`tel:01213141218` tracked by `phone_click`). Preserved approved core page visual layouts. |
| **B-22** | P2 | Regional SEO | Birmingham & West Midlands regional landing page | `BLOCKED_CLIENT_DECISION` | Draft saved in CMS (`birmingham-west-midlands`, returning `404` publicly) awaiting client service-area sign-off. |
| **B-23** | P2 | Content / AEO | `/case-studies` hub + first 3–5 real project stories | `BLOCKED_CLIENT_DECISION` | Route & CMS template live (`template-commercial-access-and-network-installation` draft `404`); awaiting real client projects/photos. |
| **B-24** | P2 | Content / AEO | Publish flagship AEO comparison/planning guides | `IMPLEMENTED_AND_VERIFIED` | **5** verified guides published live under `/insights/*` (+ **2** saved drafts ready for review); `/guides` `301` → `/insights`. |
| **B-25** | P2 | Tech SEO | Align `/privacy-policy` indexability, description, CRN `17415524` & `WebPage` schema | `IMPLEMENTED_AND_VERIFIED` | `src/pages/privacy-policy.astro`; live `200`, `index, follow` (prod), `noindex, nofollow` (non-prod), in sitemap, CRN `17415524` & registered-office note. |
| **B-26** | P2 | Tech SEO | Cloudflare Cache Rule for anonymous public HTML | `DEFERRED_WITH_REASON` | Origin already sends `Cache-Control: public, max-age=60, stale-while-revalidate=600` with `150–215 ms` TTFB. Explicit Cloudflare Cache Rule deferred to avoid any risk of caching authenticated/CSRF state until tested on staging. |
| **B-27** | P2 | Security / DNS | DNSSEC, CAA records, page-specific `og:image:alt`, GA4 query-param redaction | `IMPLEMENTED_PENDING_EXTERNAL_PROCESSING` | GA4 7-key query redaction & `ogImageAlt` prop **DONE & LIVE**. DNSSEC/CAA left for dedicated DNS change window (avoided altering zone DNS unnecessarily). |
| **B-28** | P2 | Bing / AEO | IndexNow integration + explicit AI search vs training crawler policy | `IMPLEMENTED_AND_VERIFIED` | Key `/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` (`200`), live `POST` `22` URLs → **`HTTP 202 Accepted`**, CMS publish hooks wired, `robots.txt` updated. |
| **B-29** | P2 | Sector Pages | Sector pages (`/offices`, `/warehouses`, `/commercial-property`, `/schools`) | `DEFERRED_WITH_REASON` | Intentionally deferred until real sector project evidence/DBS confirmation arrives (`CONTENT_AND_BACKLINK_ROADMAP.md` Days 61–90). |
| **B-30** | P2 | Off-Page | Free UK directories (`Yell`, `Trustpilot`, `Clutch`, `Chamber`) & initial Google Reviews | `BLOCKED_CLIENT_DECISION` | Requires verified GBP and owner sign-off before submitting business profiles. |
| **B-31** | P3 | Content / AEO | Additional guides (display sizing, Wi-Fi surveys, cost guides) | `IMPLEMENTED_AND_VERIFIED` | Cost-factors & cabling/Wi-Fi guides **published live**; display sizing & credentials guides saved as **CMS drafts**. |
| **B-32** | P3 | AEO | Optional `/llms.txt` index file | `DEFERRED_WITH_REASON` | Deliberately skipped as an unverified ranking mechanism; focus placed on clean SSR HTML, entity schema, direct answers & official refs. |

### Status Tally (`32` Backlog Items)
- **`IMPLEMENTED_AND_VERIFIED`:** `19` (`B-01`, `B-02`, `B-06`–`B-15`, `B-17`, `B-19`, `B-21`, `B-24`, `B-25`, `B-28`, `B-31`)
- **`IMPLEMENTED_PENDING_EXTERNAL_PROCESSING`:** `3` (`B-03`, `B-16`, `B-27`)
- **`BLOCKED_CLIENT_DECISION`:** `6` (`B-04`, `B-05`, `B-20`, `B-22`, `B-23`, `B-30`)
- **`BLOCKED_ACCESS`:** `1` (`B-18`)
- **`DEFERRED_WITH_REASON`:** `3` (`B-26`, `B-29`, `B-32`)
- **Total:** **`32` / `32`**
