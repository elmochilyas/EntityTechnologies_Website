# Entity Technologies Ltd. — Phase 01 Search Visibility Audit: Executive Summary

**Audit date:** 30 December 2026 (UTC)  
**Target website:** `https://www.entitytechnologiesltd.co.uk/`  
**Market:** United Kingdom, B2B  
**Legal entity (Companies House):** `ENTITY TECHNOLOGIES LTD` (CRN `17415524`, incorporated `24 August 2026`, Active)  
**Phase status:** **STRICTLY READ-ONLY** — zero modifications made to application code, production site, DNS, or external accounts.

---

## 1. Executive Verdict

Entity Technologies Ltd. has a **technically sound, fast, secure Astro SSR + Cloudflare Workers production platform**, with all seven canonical `301` redirects live, zero broken internal links/assets (`94/94` HTTP `200`), strict security headers, Cloudflare Access protection on `/admin` and preview environments, and all five principal URLs indexed in Google Search Console.

However, as a **newly incorporated UK B2B business (~4 months old)** with **only 5 indexable service/core URLs**, the site is currently **effectively invisible for non-branded commercial searches and AI citations**:

- **Zero non-branded AI citations** across 7 tested UK commercial queries (Google grounded synthesis, 30 December 2026).
- **14 total search impressions / 4 clicks** in Google Search Console (max available period: 22–28 December 2026), almost entirely driven by branded/near-branded queries and mobile homepage hits.
- **No Google Business Profile (GBP)**, **no LinkedIn company page verified**, **1 external referring domain** in GSC (`endole.co.uk`), and **0 reviews**.
- **Active technical & measurement defects** requiring immediate P0/P1 remediation before scaling content: parameterised `/contact?...` URLs indexed in Google, 3× duplicated homepage `<h1>` text in raw SSR HTML, a **GA4 Urgent 0% consent rate warning**, trailing-slash `200` duplicate URLs, Astro streaming SSR dropping `Cache-Control`/`X-Robots-Tag` headers on `/privacy-policy` and `404`, and `/it-infrastructure` mobile 4G LCP at **`2,864ms`** (above the `2,500ms` Core Web Vitals threshold).

---

## 2. Search Visibility Readiness Scorecard

| Audit Dimension | Score / Maturity | Status | Summary Assessment |
|---|---:|---|---|
| **Technical Infrastructure & Security** | **82 / 100** | Good | Clean Astro `7.5.1` SSR, single Worker, 7/7 `301` redirects, 0/94 broken assets, 11/11 crawlers HTTP `200`, strict CSP/HSTS, Access-protected admin & preview. Penalised by trailing-slash `200` duplicates, dropped streaming headers, no SSR edge cache rule, unsigned DNSSEC. |
| **Indexing & Crawl Hygiene** | **58 / 100** | Needs Work | All 5 principal URLs indexed with matching canonicals, sitemap `Success`. Penalised by 12 crawled `/contact?...` parameterised URLs (**3 indexed**), sitemap `lastmod` overwrite bug, `/privacy-policy` indexability mismatch. |
| **On-Page SEO & Semantics** | **48 / 100** | Weak | Clean `en-GB`, valid alt text on loaded images, fast JS. Penalised by 3× duplicated homepage `<h1>` in DOM, duplicated H2/H3 nodes across `ServiceCards`, `CloudEcosystem`, `InfrastructureFloorplan`, footer/banner H2 misuse, truncated titles on 2 pages, generic keyword-free H1s, broken `<img>` tags without JS on 2 service pages. |
| **Performance & Core Web Vitals** | **78 / 100** | Good (1 gap) | Minimal JS (`1–5 KB`), CLS `0.000–0.001` everywhere, 4/5 pages under `2.5s` throttled mobile 4G LCP. Penalised by `/it-infrastructure` LCP `2,864ms` (`photo-infra-hero.webp` = `324.3 KB`) and missing hero preload on `/access-control`. Field CrUX = `NO_CRUX_DATA`. |
| **Analytics & Conversion Measurement** | **42 / 100** | Critical Gap | GA4 (`G-JWKG5PX0XM`) receives live events and excludes `/admin` with zero PII. Penalised by **Urgent 0% consent rate warning**, 0 product links (GSC/GBP/Ads unlinked), duplicate `form_start` vs `enquiry_started`, 3 unused template Key Events, inactive query-param redaction, blocked client admin invite (`Shazad1210@googlemail.com`). |
| **Keyword Coverage & Architecture** | **30 / 100** | Critical Gap | 13+ distinct commercial intents compressed into 3 broad service hubs; CCTV cannibalised across `/access-control` and `/it-infrastructure`; no dedicated Paxton, door entry, CCTV, SharePoint, Entra ID, Wi-Fi, structured cabling, or interactive screen landing pages. |
| **Content Quality, E-E-A-T & AEO/GEO** | **28 / 100** | Critical Gap | 19 live FAQs use hedged generic answers unsuitable for AI extraction; 0 case studies, 0 real installation proofs, 0 manufacturer/accreditation badges, 0 comparison tables, 0 technical guides, 0 non-branded AI citations. |
| **Local SEO & Off-Page Authority** | **15 / 100** | Critical Gap | No Google Business Profile (Maps collides with unrelated closed Hyderabad firm & `entityuk.co.uk`); `108 Solihull Lane, Birmingham, B28 9LX` absent from site/schema pending policy decision; 1 referring domain (`endole.co.uk`); 0 verified UK directories/social profiles/reviews. |

---

## 3. Verified Baseline KPI Snapshot (30 December 2026)

| Metric | Verified Value | Source & Period |
|---|---|---|
| Indexed URLs (GSC) | **9** (5 canonical + 3 `/contact?...` + 1 legacy apex) | GSC `sc-domain:entitytechnologiesltd.co.uk` (updated `2026-12-28`) |
| Non-Indexed URLs (GSC) | **12** (9 canonicalised `/contact?...`, 2 redirects, 1 `noindex`) | GSC `sc-domain:entitytechnologiesltd.co.uk` (updated `2026-12-28`) |
| Sitemap Discovered URLs | **5** (Status: `Success`) | GSC Sitemaps (`last read 2026-12-30`) |
| GSC Search Clicks / Impressions | **4 clicks / 14 impressions** (`28.6%` CTR, avg pos `47.4`) | GSC Web Search (max available: `2026-12-22` to `2026-12-28`) |
| GSC Generative AI Beta | **0 clicks / 3 impressions** (`0%` CTR) | GSC Generative AI Report (`2026-12-22` to `2026-12-28`) |
| GSC Crawl Requests (90d) | **249 requests** | GSC Crawl Stats (`2026-12-30`) |
| GSC External Referring Domains | **1** (`endole.co.uk` → legacy apex) | GSC Links (`2026-12-30`) |
| GA4 Traffic (2–29 Dec 2026) | **0 users / 0 sessions / 0 key events** | GA4 Property `571461018` (`G-JWKG5PX0XM`) |
| GA4 Traffic (30 Dec 2026 partial) | **1 active user / 2 sessions (Direct) / 11 views / 28 events / 0 key events** | GA4 Property `571461018` (`G-JWKG5PX0XM`) |
| GA4 Consent Rate Warning | **0% consent rate** (`100%` denied signals — Urgent) | GA4 Stream `16612719112` Diagnostics |
| Field Core Web Vitals (CrUX) | **NO_CRUX_DATA** (insufficient 90-day traffic) | GSC CWV (`updated 2026-12-29`) |
| Lab Mobile 4G+4×CPU LCP Range | **`1,356ms – 2,864ms`** (worst: `/it-infrastructure`) | Live Playwright CDP (`2026-12-30`) |
| Broken Internal Links / Assets | **0 / 94** (`100%` HTTP `200`) | Live HEAD Crawl (`2026-12-30`) |
| AI Search Bot Access (Cloudflare) | **11 / 11 HTTP `200`** (no WAF blocks) | Live UA Probe (`2026-12-30`) |
| Google Business Profile | **Does not exist** | GBP Manager & Google Maps (`2026-12-30`) |
| Non-Branded AI Citations | **0 / 7** UK commercial queries | Grounded Search Synthesis (`2026-12-30`) |
| Bing Webmaster Tools / Places | **BLOCKED / NOT_VERIFIED** | Unauthenticated login redirect (`2026-12-30`) |

---

## 4. Top 10 Critical & High-Priority Findings

| # | Priority | Finding | Evidence | Business Impact | Recommended Action |
|---|---|---|---|---|---|
| 1 | **P0** | Parameterised `/contact?...` URLs indexed in Google | 3 indexed + 9 canonicalised in GSC; `/contact?type=upgrade` had 2 impr at pos `107.5` | Dilutes crawl budget & splits ranking signals on the main conversion route | Emit `noindex, follow` on `/contact` whenever query parameters exist (keep clean `/contact` indexable) & review internal CTA linking |
| 2 | **P0** | Homepage `<h1>` duplicates text 3× & truncates mid-word | Live DOM `<h1>` = 197 chars repeating phrase 3× (`HomeHero.astro`); visible `innerText` captured `"protect every"` | Corrupts primary semantic relevance signal, screen-reader experience & AI extraction | Refactor `HomeHero.astro` keeping identical visual hero design: move decorative typing sizers outside `<h1>` with `aria-hidden="true"` |
| 3 | **P0** | GA4 Urgent 0% consent rate & missing GSC link | GA4 flags 0% consent rate / all signals inactive; 0 product links configured | Blind organic attribution & lost conversion/lead optimisation data | Implement Consent Mode v2 default/update pattern (UK PECR compliant, pending legal sign-off), link GSC to GA4, remove unused template Key Events |
| 4 | **P0** | Missing Google Business Profile & entity collision | GBP Manager has 0 Entity profiles; Maps resolves `"Entity Technologies Ltd"` to closed Hyderabad firm | Invisible in Google Local Pack / Birmingham searches & brand confusion for B2B buyers | Confirm public vs Service-Area Business address policy for `B28 9LX`, create & verify GBP with `01213141218` and exact legal name |
| 5 | **P1** | Severe commercial page gap & CCTV cannibalisation | 13+ intents crammed onto 3 hubs; CCTV split across `/access-control` and `/it-infrastructure` | Cannot compete against specialists with 16–508 URLs for high-intent B2B keywords | Extend CMS/routing to launch dedicated service pages (`/cctv-installation`, `/paxton-access-control`, `/interactive-screens`, etc.) |
| 6 | **P1** | Trailing-slash URLs return `200 OK` | `/access-control/`, `/cloud-solutions/`, `/it-infrastructure/`, `/contact/`, `/privacy-policy/` return `200` | Duplicate URL surface contrary to declared canonical policy | Add Cloudflare Single Redirect or Astro `trailingSlash: 'never'` `301` redirect to strip trailing slashes (except `/`) |
| 7 | **P1** | `/it-infrastructure` mobile 4G LCP is `2,864ms` | `photo-infra-hero.webp` = `324.3 KB` (`960w` = `179.1 KB`); CDP Slow 4G+4×CPU LCP `2,864ms` | Fails Good CWV (`<=2.5s`) on mobile; risks poorer UX & future CrUX failure | Re-encode hero WebP variants to <= `90 KB` (`1280w`) / `45 KB` (`960w`), audit `cctv-outdoor-perimeter.webp` (`211.6 KB`), add hero preload on `/access-control` |
| 8 | **P1** | Dropped HTTP headers & `lastmod` overwrite | `/privacy-policy` & `404` omit `Cache-Control` / `X-Robots-Tag`; `sitemap.xml` gives all 5 URLs identical `lastmod` | Weaker crawl efficiency, missing `noindex` header on 404, unreliable sitemap freshness signal | Set headers in `middleware.ts`/frontmatter before DB `await`; separate per-page `lastmod` from `sharedLastMod` or track meaningful edits only |
| 9 | **P1** | Duplicate headings, broken no-JS images & vague FAQs | `CloudEcosystem` (14 H3s), `InfrastructureFloorplan` (8 H3s), 5+3 broken no-JS `<img>`, 19 hedged FAQs | Weak AEO/GEO citability, poor no-JS degradation, missed `FAQPage` & `Organization.legalName` schema | Deduplicate SSR headings, provide real fallback `src` or lazy CSS loading, rewrite FAQs with verified specs, add `FAQPage` + `legalName` + `sameAs` |
| 10 | **P1** | Zero off-page authority, reviews & Bing Webmaster setup | Only 1 GSC referring domain (`endole.co.uk`); 0 reviews; Bing WMT `BLOCKED`; no IndexNow | Insufficient E-E-A-T/trust signals for commercial B2B buyers and AI answer engines | Verify Bing Webmaster Tools + IndexNow, launch LinkedIn company page, claim verified partner/UK directories, collect inaugural client reviews |

---

## 5. Proposed 30-, 60-, and 90-Day Growth Roadmap

### Days 1–30: Foundation, Hygiene & Entity Establishment (P0/P1)
- **Technical fixes:** Resolve `/contact?...` indexing (`noindex, follow`), clean `HomeHero.astro` `<h1>` semantics without redesigning the hero, fix trailing-slash `301` redirects, fix streaming SSR headers on `/privacy-policy` & `404`, fix `sitemap.xml` per-page `lastmod`, optimise `photo-infra-hero.webp` (< `90 KB`), deduplicate SSR headings & fix no-JS deferred images, update titles/descriptions/E.164 phone/`legalName`.
- **Measurement:** Link GSC → GA4, fix Consent Mode v2 configuration (per legal sign-off), disable duplicate Enhanced Measurement `form_start`, enable query-param redaction, prune 3 unused Key Events, invite `Shazad1210@googlemail.com` as GA4 Admin.
- **Entity & Local:** Confirm address/service-area policy (`B28 9LX`), create & verify **Google Business Profile** + **Bing Places** + **LinkedIn Company Page**, verify **Bing Webmaster Tools** + submit sitemap + enable **IndexNow**.
- **Client Fact Pack:** Collect verified Paxton tier, accreditations, hardware brands, real photos, and inaugural project notes.

### Days 31–60: Commercial Architecture Expansion & AEO Content (P1)
- **Extend CMS & Launch Tier 1 Dedicated Service Pages** (single-Worker Astro + D1 pattern preserved):
  1. `/cctv-installation` *(resolves cannibalisation immediately)*
  2. `/paxton-access-control` *(highest UK commercial brand intent)*
  3. `/door-entry-systems`
  4. `/interactive-screens`
  5. `/business-wifi-installation`
  6. `/structured-cabling`
  7. `/sharepoint-consultancy` & `/microsoft-entra-identity-management`
- **Upgrade Existing Hubs & FAQs:** Rewrite all 19 FAQs with concrete, answer-first technical substance + add `FAQPage` JSON-LD, specification comparison tables (e.g., Net2 vs Paxton10, Cat6 vs Cat6A), and contextual internal hub-and-spoke linking.
- **Trust Pages:** Launch `/about` (verified CRN `17415524`, team/director context, verified accreditations) and initial `/case-studies/` hub (once client supplies project proof).
- **Cloudflare SSR Edge Cache:** Deploy targeted Cache Rule for anonymous public HTML to cut TTFB from `~200–385ms` to edge speeds (`<50ms`).

### Days 61–90: Authority, Guides, Regional Proof & AI Citation Growth (P2/P3)
- **Publish 5–6 High-Intent AEO Technical Guides** under `/guides/` targeting informational-to-commercial B2B buyers (Paxton Net2 vs Paxton10, Commercial CCTV UK GDPR Checklist, Cat6 vs Cat6A Cabling Guide, File Server to SharePoint Migration Guide, Meeting Room Interactive Screen Sizing Guide).
- **Regional & Sector Pages (Evidence-Led Only):** Launch `/locations/birmingham-west-midlands` (backed by `0121` + `B28` presence) and up to 3–4 client-confirmed sector pages (`/sectors/offices`, `/sectors/education-schools`, `/sectors/warehouses-industrial`, `/sectors/commercial-property`). Zero doorway pages.
- **Off-Page & Reviews:** Submit to verified manufacturer directories (Paxton Installer Finder, Microsoft Partner Directory if eligible), UK B2B directories (Yell, Clutch, Bark, Trustpilot, Birmingham Chamber of Commerce), secure initial Google Reviews from real clients, and publish optional `/llms.txt`.
- **Re-Audit & AI Tracking:** Run Day-90 benchmark across GSC, GA4 conversions, Bing AI Performance, and repeatable 10-query AI citation matrix across Google AI Mode, ChatGPT Search, Perplexity, Gemini, and Copilot.

---

## 6. Blocked / Not Verified Summary & Phase 02 Gate

The following items could not be verified autonomously in Phase 01 and require owner/account access or confirmation before Phase 02 begins (full register in [BLOCKERS_AND_CLIENT_DECISIONS.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/BLOCKERS_AND_CLIENT_DECISIONS.md)):

- **`BLOCKED`:** Bing Webmaster Tools & Bing AI Performance (unauthenticated redirect), Google Ads / Keyword Planner (no linked account → volumes/KD/CPC marked `UNKNOWN`), GA4 Admin invite (`Shazad1210@googlemail.com` HTTP `401` in embedded browser), M365 mailbox confirmation, third-party backlink indexes (Ahrefs/Semrush/Majestic).
- **`NOT_VERIFIED`:** PageSpeed Insights public API (daily anonymous quota exceeded; mitigated via live Playwright Chromium + Slow 4G/4×CPU CDP), Bing Places listing, direct logged-in UI citation checks in ChatGPT Search, Perplexity, Gemini web app, and Microsoft Copilot.
- **Client Decisions Required:** Public vs Service-Area Business address policy for `108 Solihull Lane, B28 9LX`; verified accreditations/partner tiers (Paxton, NSI/SSAIB, ISO, Cyber Essentials, Microsoft); installed hardware brands; AI training crawler policy (`GPTBot`/`ClaudeBot`/`Google-Extended`); Consent Mode v2 legal stance & formal Privacy Policy sign-off; rights-cleared real photography & case studies.

---

## 7. Complete Phase 01 Deliverable Index

1. `EXECUTIVE_SUMMARY.md` *(this document)*
2. `TECHNICAL_SEO_AUDIT.md`
3. `URL_INVENTORY.csv`
4. `GOOGLE_SEARCH_CONSOLE_AUDIT.md`
5. `ANALYTICS_AND_CONVERSION_AUDIT.md`
6. `KEYWORD_MASTER.csv`
7. `KEYWORD_TO_URL_MAPPING.csv`
8. `COMPETITOR_ANALYSIS.md`
9. `CONTENT_GAP_ANALYSIS.md`
10. `LOCAL_SEO_AUDIT.md`
11. `BACKLINK_AUDIT.md`
12. `AEO_GEO_AUDIT.md`
13. `PROPOSED_SITE_ARCHITECTURE.md`
14. `PRIORITISED_IMPLEMENTATION_BACKLOG.md`
15. `SEO_BASELINE_METRICS.json`
16. `BLOCKERS_AND_CLIENT_DECISIONS.md`

**No implementation work has been started. Phase 01 is submitted for review and explicit authorisation of Phase 02.**
