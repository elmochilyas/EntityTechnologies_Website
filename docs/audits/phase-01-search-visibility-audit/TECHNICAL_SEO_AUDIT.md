# Technical SEO Audit — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Production URL:** `https://www.entitytechnologiesltd.co.uk/`  
**Live Worker version:** `cae644e6-29c4-40bb-ba4a-218dd00cb5d8` (commit `28be776`)  
**Status:** Strictly read-only inspection (zero codebase or production changes)

---

## 1. Architecture & Infrastructure Overview

| Component | Verified Implementation | Source / Evidence |
|---|---|---|
| Framework | Astro `7.5.1` (`output: 'server'`, `session: false`, `assetsInlineLimit: 0`) | `package.json`, `astro.config.mjs` |
| Adapter & Styling | `@astrojs/cloudflare` `15.0.0`, Tailwind CSS `4.3.5`, Zod `4.6.7` | `package.json`, `astro.config.mjs` |
| Compute Runtime | Single Cloudflare Worker (`entity-technologies-website`, `workersDev: false`, `previewUrls: false`) | `cloudflare.config.ts` |
| Database & Media | Cloudflare D1 (`entity-technologies-production-db`, 5 pages / 51 sections / 0 offers / 0 media); private R2 (`entity-technologies-production-media`, `r2.dev` disabled) | `docs/INFRASTRUCTURE.md`, `cloudflare.config.ts` |
| Auth & Security | Cloudflare Zero Trust Access (`proud-pond-c695.cloudflareaccess.com`) + server-side JWT verification (`src/middleware.ts`), Turnstile, strict CSP, HSTS | `src/middleware.ts`, live HTTP headers |
| Outbound Email | Resend (`send.entitytechnologiesltd.co.uk`, `eu-west-1`) | `cloudflare.config.ts`, `docs/INFRASTRUCTURE.md` |
| Analytics | GA4 (`G-JWKG5PX0XM`) opt-in client script (`AnalyticsConsent.astro`); Cloudflare edge RUM disabled (`disable_rum: true`) | `cloudflare.config.ts`, `src/components/website/AnalyticsConsent.astro` |
| DNS Zones | `.co.uk` (`harvey`/`natasha.ns.cloudflare.com`), `.com` (`gail`/`max.ns.cloudflare.com`), M365 DNS-only preserved | Live Cloudflare DoH query (`2026-12-30`) |
| CMS Page Registry | Hardcoded 5-slug enum (`home`, `access-control`, `cloud-solutions`, `it-infrastructure`, `contact`) | `src/content/schemas/contracts.ts`, `src/server/seo.ts` |

**Architectural constraint note:** Expanding beyond 5 indexable pages (dedicated service pages, guides, case studies, sectors, regional hub) requires extending `pageSlugSchema` and `canonicalRoutes` — or adding typed D1 tables (`service_pages`, `guides`, `case_studies`) — within the existing single-Worker Astro + D1 architecture. No parallel backend or rebuild is required.

---

## 2. HTTP Status Codes, Redirects, HTTPS & Domain Behaviour

### 2.1 Canonical Redirect Matrix (PASS — 7/7 single-hop `301`)

All 7 alternate domain/protocol variants tested on 30 December 2026 with `?a=1` on `/access-control` preserve both path and query string in a single `301` hop:

| Tested Source URL | Status | `Location` Header | Latency | Result |
|---|---:|---|---:|---|
| `http://www.entitytechnologiesltd.co.uk/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `114ms` | PASS |
| `http://entitytechnologiesltd.co.uk/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `210ms` | PASS |
| `https://entitytechnologiesltd.co.uk/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `153ms` | PASS |
| `http://entitytechnologiesltd.com/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `231ms` | PASS |
| `https://entitytechnologiesltd.com/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `215ms` | PASS |
| `http://www.entitytechnologiesltd.com/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `247ms` | PASS |
| `https://www.entitytechnologiesltd.com/access-control?a=1` | `301` | `https://www.entitytechnologiesltd.co.uk/access-control?a=1` | `237ms` | PASS |

- **HTTPS / HSTS:** Production HTML routes emit `Strict-Transport-Security: max-age=31536000; includeSubDomains`. Note: `preload` directive is not set (intentional caution until confirmed across all subdomains).
- **HTTP/3:** Enabled (`alt-svc: h3=":443"; ma=86400`), Brotli compression (`content-encoding: br`).

### 2.2 Trailing-Slash Duplication — **[P1 High]**

- **Evidence:** Probed on `2026-12-30` — `/access-control/` (`200`, `104,122 B`), `/cloud-solutions/` (`200`, `126,192 B`), `/it-infrastructure/` (`200`, `118,603 B`), `/contact/` (`200`, `40,254 B`), and `/privacy-policy/` (`200`, `16,337 B`) all return identical `200 OK` responses instead of `301` redirecting to their non-trailing-slash canonicals. `astro.config.mjs` does not set `trailingSlash: 'never'`, and no Cloudflare redirect strips trailing slashes.
- **Business Impact:** Contradicts the documented no-trailing-slash policy (`docs/07-SEO-GEO-PERFORMANCE.md`), creates duplicate crawlable URLs for every page, and can fragment future inbound links.
- **Recommended Corrective Action:** Add a Cloudflare Single Redirect rule (or middleware `301` redirect) to strip trailing slashes on non-root HTML paths (`pathname !== '/' && pathname.endsWith('/')`) while preserving query strings.

### 2.3 Parameterised URL Duplication & Indexing — **[P0 Critical]**

- **Evidence:** Live service pages contain internal CTA links such as `/contact?service=access-control&capability=entry-panels-and-monitors`, `/contact?service=cloud-solutions&type=upgrade`, and `/contact?type=upgrade`. Live probe returns `200 OK` with `<meta name="robots" content="index, follow">` and canonical `https://www.entitytechnologiesltd.co.uk/contact`. **Google Search Console (`2026-12-28`) confirms `3` parameterised `/contact?...` URLs are currently Indexed** and **`9` more** are reported under `Alternate page with proper canonical tag` (`12` total crawled variants). `/contact?type=upgrade` has already earned `2` impressions at position `107.5`.
- **Business Impact:** Google ignored the canonical tag on 3 query variants, diluting crawl budget and competing with canonical `/contact` on a tiny 5-page site.
- **Recommended Corrective Action:** On `src/pages/contact.astro`, detect `Astro.url.searchParams.size > 0` and emit `<meta name="robots" content="noindex, follow">` plus `X-Robots-Tag: noindex, follow` (while keeping clean `/contact` `index, follow` and canonical). Optionally keep `canonical` pointing to `/contact` (or use client-side hash/session state for prefill links to stop generating crawlable query URLs altogether).

### 2.4 Soft 404, Broken Links & Orphan Pages

- **Soft 404 check:** `https://www.entitytechnologiesltd.co.uk/non-existent-seo-audit-404-check` returns true HTTP `404` (`15,015 B`), `<meta name="robots" content="noindex, nofollow">`, and `<link rel="canonical" href="https://www.entitytechnologiesltd.co.uk/404">`. However, it drops HTTP `X-Robots-Tag` and `Cache-Control` headers (see Section 3.3).
- **Broken internal links & assets:** `94` unique live internal routes and referenced image/brand assets (including `/brand/entity-og-default.png` and `/icon-512.png`) probed via `HEAD` — **`0` broken** (`100%` HTTP `200`).
- **GET `/api/contact` & `/media/nonexistent`:** Both return HTTP `404` (`/media/nonexistent` includes `Cache-Control: no-store`).
- **Orphan pages:** `0` orphan pages among the 6 public routes (every public page including `/privacy-policy` is linked in the shared header/footer). Note: `/privacy-policy` is intentionally omitted from `sitemap.xml` (see Section 3.2).

---

## 3. Robots.txt, Sitemap.xml, Canonicals & HTTP Headers

### 3.1 `robots.txt` Audit

Live response (`200`, `147 B`, `Cache-Control: public, max-age=300, must-revalidate`):
```text
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin
Disallow: /admin/preview
Sitemap: https://www.entitytechnologiesltd.co.uk/sitemap.xml
```
- **GSC validation:** `All files are valid`.
- **Gap [P2]:** No explicit directives distinguishing **AI search/retrieval crawlers** (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) from **AI training crawlers** (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`). Requires an explicit client policy decision (see [AEO_GEO_AUDIT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/AEO_GEO_AUDIT.md)).
- **Utility files checked (`2026-12-30`):** `/site.webmanifest` (`200`, `392 B`), `/.well-known/security.txt` (`200`, `189 B`, expires `2027-12-27`), `/llms.txt` (`404`), `/llms-full.txt` (`404`), `/BingSiteAuth.xml` (`404`), `/humans.txt` (`404`), `/ads.txt` (`404`).

### 3.2 `sitemap.xml` & `lastmod` Overwrite Bug — **[P1 High]**

Live response (`200`, `703 B`, `Cache-Control: public, max-age=300, must-revalidate`): all 5 URLs (`/`, `/access-control`, `/cloud-solutions`, `/it-infrastructure`, `/contact`) carry the **exact same timestamp**: `<lastmod>2026-12-30T20:27:30.279Z</lastmod>`.

- **Evidence:** In `src/server/seo.ts` (`getSitemapRecords`), lines 129–149 compute `sharedLastMod` as the max of the latest published offer timestamp and `site_settings.updated_at`, then apply `sharedLastMod` across **every** sitemap URL.
- **Business Impact:** Editing a single phone number or publishing one offer resets `lastmod` on every page simultaneously. Google explicitly de-prioritises `lastmod` signals that appear inflated or inaccurate.
- **Recommended Corrective Action:** Use each page's own `published_at` timestamp (and only bump pages whose rendered body genuinely changed, e.g. offers section pages when an offer changes).

**Secondary mismatch — `/privacy-policy` indexability:**
- **Evidence:** In production (`CONTACT_SUBMISSIONS_ENABLED=true`), `src/pages/privacy-policy.astro` sets `indexable={submissionsEnabled}` → live HTML emits `<meta name="robots" content="index, follow">`. Yet `sitemap.xml` excludes `/privacy-policy`, it has `0` JSON-LD, and GSC still holds its Dec 27 crawl as `Excluded by 'noindex' tag`.
- **Recommended Corrective Action:** Decide whether `/privacy-policy` should be `index, follow` (if so, add to `sitemap.xml`, expand title/description, add `WebPage` schema) or `noindex, follow` (explicitly keep out of sitemap and remove ambiguity).

### 3.3 Astro 7 Streaming SSR Drops Headers on `/privacy-policy` & `404` — **[P1 High]**

- **Evidence:** Live response headers inspected `2026-12-30`:
  - `/`, `/access-control`, `/cloud-solutions`, `/it-infrastructure`, `/contact` emit `Cache-Control: public, max-age=60, stale-while-revalidate=600`.
  - **`/privacy-policy` (`200`)** emits **NO `Cache-Control`** and **NO `X-Robots-Tag`**.
  - **`/non-existent-seo-audit-404-check` (`404`)** emits **NO `Cache-Control`** and **NO `X-Robots-Tag`**.
- **Root cause:** Neither `src/pages/privacy-policy.astro` nor `src/pages/404.astro` passes the `company` prop into `PublicLayout.astro`. When `company === undefined`, `PublicLayout.astro` performs `await getPublishedCompanySettings(appEnv.DB)` *before* setting `Astro.response.headers.set('X-Robots-Tag', ...)` and `Cache-Control`. In Astro streaming SSR, headers set after an async boundary are ignored if omitted before rendering starts.
- **Business Impact:** `404` responses lack `X-Robots-Tag: noindex, nofollow` and `private, no-store` HTTP headers; `/privacy-policy` lacks defined cache headers.
- **Recommended Corrective Action:** Move `Cache-Control` and `X-Robots-Tag` enforcement into `src/middleware.ts` or fetch `company` inside the page frontmatter before rendering `PublicLayout.astro`.

---

## 4. SSR HTML, JavaScript Rendering & Semantic Defects

### 4.1 No-JS Rendering Check (`javaScriptEnabled: false`)

| Route | Visible Text (chars) | `<details>` FAQs | Broken `<img>` (`naturalWidth === 0`) | Result |
|---|---:|---:|---:|---|
| `/` | `3,863` | `0` | `0` | PASS |
| `/access-control` | `6,190` | `7` | `0` | PASS |
| `/cloud-solutions` | `7,088` | `6` | **`5`** | **FAIL [P1]** |
| `/it-infrastructure` | `7,741` | `6` | **`3`** | **FAIL [P1]** |
| `/contact` | `1,096` | `0` | `0` | PASS (`action="/api/contact"`) |

- **Evidence [P1]:** `CloudCapabilities.astro` (`5` deferred panels) and `InfrastructureFloorplan.astro` (`3` inactive layers) omit `src` in initial HTML (using `data-deferred-src`) until JS hydrates. Crawlers or users without JS execution see broken image tags.
- **Recommended Corrective Action:** Render real `src` with native `loading="lazy"` and `decoding="async"` (keeping `.stable-stack` layout stability intact) or wrap JS-only swapped visuals cleanly inside `<noscript>` fallbacks / progressive `<picture>` markup.

### 4.2 Homepage `<h1>` 3× Duplication & Rotating Truncation — **[P0 Critical]**

- **Evidence:** Raw live HTML `<h1>` on `/` (`src/components/website/HomeHero.astro`):
  > `One partner to protect every entrance. modernise your cloud. strengthen your network. One partner to protect every entrance. modernise your cloud. strengthen your network. protect every entrance.`
  - Causes: combines `.sr-only` (`accessibleHeadline`), `.hero-title__prefix`, **3× `.hero-title__sizer` spans**, and `.hero-title__live`.
  - Additionally, Playwright rendered `innerText` during typing animation captured: `"One partner to protect every entrance. modernise your cloud. strengthen your network.\nOne partner to\nprotect every"` (mid-word truncation!).
- **Design constraint:** Visual appearance and animation of the existing homepage hero **must be preserved**.
- **Recommended Corrective Action:** Keep `<h1 class="font-heading hero-title" id="home-title">` containing **one clean semantic sentence** (e.g., `"One partner to protect every entrance, modernise your cloud and strengthen your network."`), visually styled as sr-only or static clean line, while placing the animated typing stage and sizers inside a sibling `<div class="hero-title__visual" aria-hidden="true">` with matching layout/typography — **or** move `.hero-title__sizer` spans out of `<h1>` using `data-text` CSS pseudo-elements (`::before { content: attr(data-text); }`). This keeps the hero pixel-identical while giving Google, AI crawlers, and screen readers a single, clean, non-truncated `<h1>`.

### 4.3 Additional Duplicate Headings & Misused `<h2>` Tags — **[P1 High]**

| Page / Component | Defect Observed (Live HTML, `2026-12-30`) | Fix |
|---|---|---|
| `/` (`ServiceCards.astro`) | `<h2>`: `"Give your business the technology it needs to thrive. Technology for your workplace."` (desktop & mobile copy concatenated in DOM) | Single responsive heading copy or CSS-only `data-label`, never two text spans inside one `<h2>` |
| `/cloud-solutions` (`CloudEcosystem.astro`) | 7 node `<h3>` headings duplicated verbatim → **14 `<h3>` tags** (`Users`, `Devices`, `Microsoft 365`, `Business email`, `SharePoint`, `Identity management`, `Cloud environment` ×2) | Keep semantic `<h3>` only in the primary list/panel; render duplicate diagram node labels as `<p>`/`<span>` |
| `/it-infrastructure` (`InfrastructureFloorplan.astro`) | 4 layer `<h3>` headings duplicated (`Networking — ...` + bare heading → **8 `<h3>` tags**) | Keep one `<h3>` per layer; render secondary tab caption as `<span>`/`<strong>` |
| All pages (`Footer.astro`) | `<h2>Services</h2>`, `<h2>Company</h2>`, `<h2>Get in touch</h2>` pollute heading hierarchy on every page | Replace footer column titles with `<p class="footer-col-title">` |
| All pages (`AnalyticsConsent.astro`) | `<h2>Help us improve this website</h2>` rendered in DOM on every page | Replace with `<p id="analytics-consent-heading">` |

---

## 5. Titles, Meta Descriptions, Social Tags, Images & Structured Data

### 5.1 Metadata Audit (All Public Routes)

| Path | Title (Decoded Length) | Meta Description Length | Robots | OG/Twitter | Defect / Action |
|---|---|---:|---|---|---|
| `/` | `Entity Technologies Ltd. \| Access Control, CCTV, Cloud & IT` (`59`) | `151` | `index, follow` | Complete | Good length; generic `og:image:alt` |
| `/access-control` | `Paxton Access Control & CCTV Installation \| Entity Technologies Ltd.` (`68`) | `135` | `index, follow` | Complete | **[P1]** Near/over ~60-char pixel limit; H1 lacks keywords |
| `/cloud-solutions` | `Microsoft 365 & Cloud Solutions \| Entity Technologies Ltd.` (`58`) | `141` | `index, follow` | Complete | Good title; H1 lacks keywords |
| `/it-infrastructure` | `Business Wi-Fi, Cabling & Interactive Screens \| Entity Technologies Ltd.` (`72`) | `143` | `index, follow` | Complete | **[P1]** Truncates in SERPs; H1 lacks keywords |
| `/contact` | `Contact & Request a Quotation \| Entity Technologies Ltd.` (`56`) | `156` | `index, follow` | Complete | Good title; **add `noindex, follow` when query params present** |
| `/privacy-policy` | `Privacy policy \| Entity Technologies Ltd.` (`41`) | `92` | `index, follow` | Complete | **[P2]** Short description; decide indexability vs sitemap |
| `/404` | `Page not found \| Entity Technologies Ltd.` (`41`) | `58` | `noindex, nofollow` | No `og:image` | **[P1]** Missing HTTP `X-Robots-Tag` & `Cache-Control` |

- **Hardcoded `og:image:alt` [P2]:** `PublicLayout.astro` sets `og:image:alt="Entity Technologies Ltd. — UK Access Control, CCTV, Cloud Solutions and IT Infrastructure"` on every page regardless of route or custom CMS share image. Add page-specific `og:image:alt` and distinct social cards per service page in Phase 02.

### 5.2 Image Alt Text & Weight Audit

- **Alt attributes:** Across all 6 live pages, `0` loaded images lacked an `alt` attribute and `0` non-decorative images had empty `alt=""`. Decorative footer logo correctly uses `alt=""` + `aria-hidden="true"`.
- **Heavy image files (`public/images/` — top 6 largest):**

| File | Size | Impact |
|---|---:|---|
| `it-infrastructure/photo-infra-hero.webp` | **`324.3 KB`** | **LCP bottleneck** on `/it-infrastructure` (`2,864ms` on mobile 4G!) |
| `access-control/cctv-outdoor-perimeter.webp` | `211.6 KB` | Excessive transfer weight (>2× target) |
| `it-infrastructure/photo-infra-hero-960w.webp` | **`179.1 KB`** | Still >150 KB at `960w`; penalises mobile/tablet viewports |
| `home/photo-modern-premises.webp` | `149.1 KB` | Above ideal ~80–100 KB hero/feature cap |
| `it-infrastructure/photo-infra-final-cta.webp` | `142.1 KB` | Below-fold feature; compressible to ~60–80 KB |
| `cloud-solutions/photo-cap-microsoft-365.webp` | `132.6 KB` | Compressible to ~50–70 KB |

### 5.3 Structured Data (JSON-LD) Audit

Currently emitted (`src/server/seo.ts`):
- `/` → `Organization`, `WebSite` (`alternateName: ["Entity Technologies", "Entity Technologies Ltd"]`)
- `/access-control`, `/cloud-solutions`, `/it-infrastructure` → `Organization`, `Service`, `BreadcrumbList`
- `/contact` → `Organization`, `ContactPage`, `BreadcrumbList`
- `/privacy-policy` → None (`[]`)

**Specific Schema Gaps:**
1. **[P1] `Organization.name` vs `legalName`:** Outputs `"name": "Entity Technologies"`, omitting `"legalName": "Entity Technologies Ltd"` and Companies House identifier (`identifier` / `PropertyValue` CRN `17415524`).
2. **[P1] Missing `sameAs`:** Empty because LinkedIn, GBP, Companies House URL, and verified directories are not linked in `/admin/settings`.
3. **[P1] Phone format:** Emits `"telephone": "01213141218"` instead of E.164 international format `"+441213141218"` (display can remain `0121 314 1218`).
4. **[P1] Missing `FAQPage` JSON-LD:** `19` visible FAQs (`7` Access Control, `6` Cloud, `6` IT Infrastructure) lack `FAQPage` markup — useful for machine parsing / AI retrieval engines (note: Google restricts FAQ rich results for commercial sites, so do not promise SERP accordions).
5. **[P2] Missing `LocalBusiness` / `PostalAddress`:** Intentionally omitted until client confirms public display vs Service-Area Business policy for `108 Solihull Lane, Birmingham, B28 9LX` and opening hours.
6. **[P2] Missing `WebPage` / `hasOfferCatalog`:** Linking `Organization` → `OfferCatalog` → individual `Service` pages improves semantic clarity for AI engines once dedicated service URLs launch.

---

## 6. Multilingual / Hreflang, Cloudflare WAF, Caching & DNS

- **Multilingual / Hreflang:** Site is single-locale UK (`<html lang="en-GB">`, `og:locale="en_GB"`, `0` `hreflang` tags). **Appropriate — no hreflang changes needed** unless Entity later expands to Ireland/international markets.
- **Cloudflare Bot / WAF Accessibility (PASS — 11/11 HTTP `200`):** Probed `https://www.entitytechnologiesltd.co.uk/` and `/robots.txt` on `2026-12-30` with `Googlebot`, `Googlebot-Mobile`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Applebot`, and `Google-Extended`. Every agent received HTTP `200`, `76,505 B` HTML (`177–203ms`), and `200` on `/robots.txt`. Zero WAF challenges observed.
- **Cloudflare SSR Edge Caching Gap — **[P2 Medium]**:** Public pages emit `Cache-Control: public, max-age=60, stale-while-revalidate=600`, yet `cf-cache-status` is `null` (Cloudflare does not edge-cache HTML by default without an explicit Cache Rule). Every visitor and crawler invokes the Worker + D1 (`TTFB 197–385ms`). Note: `/site.webmanifest` and `/.well-known/security.txt` show `cf-cache-status: HIT`.
- **DNS Hygiene — **[P2 Medium]**:** Live Cloudflare DoH (`2026-12-30`) confirms:
  - Both zones active; Google verification TXT, M365 MX/SPF/DMARC/MS=3968417 intact.
  - `entitytechnologiesltd.co.uk` `DS` record: `[]` (**DNSSEC unsigned**).
  - `entitytechnologiesltd.co.uk` `CAA` record: `[]` (no CA restriction).

---

## 7. Performance & Core Web Vitals Baseline

*Note on PageSpeed Insights API:* Anonymous calls to `pagespeedonline.googleapis.com/v5/runPagespeed` on `2026-12-30` returned `Quota exceeded` for the shared public project (`NOT_VERIFIED` via PSI API). Real live measurements were therefore captured via **Playwright Chromium** (unthrottled desktop `1440×900`, mobile `390×844`, and **Slow 4G `1.6 Mbps` / `150ms` RTT / `4×` CPU throttling CDP**), alongside the historic local Lighthouse `13.0.1` reference in `docs/audits/task-06/performance-report.md` (local Perf `99`, A11y `100`, BP `100`, local SEO `69` due to local `Disallow: /`).

### 7.1 Live Playwright Throttled Mobile (390×844, Slow 4G + 4× CPU)

| Route | TTFB | FCP | LCP | LCP Element | CLS | CWV Status |
|---|---:|---:|---:|---|---:|---|
| `/` | `208ms` | `1,356ms` | `1,356ms` | `SPAN.hero-title__live` | `0.0010` | **GOOD** |
| `/access-control` | `202ms` | `1,396ms` | `2,144ms` | `IMG` (missing preload!) | `0.0010` | **GOOD** (improvable) |
| `/cloud-solutions` | `197ms` | `1,536ms` | `2,384ms` | `IMG` | `0.0008` | **GOOD** (borderline) |
| `/it-infrastructure` | `199ms` | `1,428ms` | **`2,864ms`** | `IMG` (`324.3 KB`!) | `0.0000` | **NEEDS IMPROVEMENT [P1]** |
| `/contact` | `249ms` | `1,360ms` | `1,360ms` | `H1.font-heading` | `0.0000` | **GOOD** |

### 7.2 Live Playwright Unthrottled Transfer & Error Summary

| Route | Desktop Transfer | Mobile Transfer | JS KB | CSS KB | Img KB | Font KB | Failed Reqs | Console Errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | `448 KB` | `332 KB` | `5` | `30` | `288` | `113` | `0` | `0` |
| `/access-control` | `216 KB` | `137 KB` | `2` | `10` | `187` | `2` | `0` | `0` |
| `/cloud-solutions` | `256 KB` | `129 KB` | `3` | `9` | `155` | `2` | `0` | `0` |
| `/it-infrastructure` | `413 KB` | `169 KB` | `1` | `7` | `207` | `2` | `0` | `0` |
| `/contact` | `21 KB` | `21 KB` | `5` | `6` | `1` | `1` | `0` | `0` |
| `/privacy-policy` | `7 KB` | `7 KB` | `0` | `1` | `1` | `1` | `0` | `0` |

*Note:* Desktop `/` initial cold load measured `lcp: 7888ms` once due to cold connection/DNS; immediate warm re-test returned `ttfb: 266ms`, `fcp: 612ms`, `lcp: 612ms`, `cls: 0.0017`. Zero console errors, zero CSP violations, and zero GA4 requests before consent across all 6 pages.

---

## 8. Protected Admin, Preview & Staging Non-Indexability (PASS)

| Host / Route | Live HTTP Status | Protection / Headers | Indexable? |
|---|---:|---|---|
| `/admin` | `302` | Cloudflare Access login (`proud-pond-c695...`); `private, no-store` | **NO (Safe)** |
| `/admin/preview/home` | `302` | Cloudflare Access login; `private, no-store` + middleware `X-Robots-Tag: noindex, nofollow` | **NO (Safe)** |
| `/api/admin/pages/home` | `302` | Cloudflare Access login; `private, no-store` + server-side JWT `401` | **NO (Safe)** |
| `entity-technologies-preview.entity-technologies.workers.dev/` | `302` | Whole-host Cloudflare Access + `ENVIRONMENT=staging` (`noindex`, `Disallow: /`, sitemap `404`) | **NO (Safe)** |
| `entity-technologies-staging.elmochilyas.workers.dev/` | `404` | Not deployed | **NO (Safe)** |
| `entity-technologies-website.entity-technologies.workers.dev/` | `404` | `workersDev: false`, `previewUrls: false` | **NO (Safe)** |

---

## 9. Summary of Technical Findings by Priority

| ID | Priority | Issue | Target File(s) |
|---|---|---|---|
| TECH-01 | **P0** | Parameterised `/contact?...` URLs indexed (`3` indexed, `9` canonicalised) | `src/pages/contact.astro`, CTA components |
| TECH-02 | **P0** | Homepage `<h1>` duplicates text 3× & truncates during animation | `src/components/website/HomeHero.astro` |
| TECH-03 | **P1** | Trailing-slash URLs return `200 OK` instead of `301` | Cloudflare Redirect Rule / `astro.config.mjs` / `src/middleware.ts` |
| TECH-04 | **P1** | Streaming SSR drops `Cache-Control` & `X-Robots-Tag` on `/privacy-policy` and `404` | `src/middleware.ts`, `src/pages/privacy-policy.astro`, `src/pages/404.astro` |
| TECH-05 | **P1** | `/it-infrastructure` mobile 4G LCP `2,864ms` (`photo-infra-hero.webp` `324.3 KB`) & missing preload on `/access-control` | `public/images/it-infrastructure/`, `src/pages/access-control.astro` |
| TECH-06 | **P1** | `sitemap.xml` `sharedLastMod` overwrites all 5 URLs simultaneously | `src/server/seo.ts` |
| TECH-07 | **P1** | No-JS broken `<img>` elements (`5` on `/cloud-solutions`, `3` on `/it-infrastructure`) | `CloudCapabilities.astro`, `InfrastructureFloorplan.astro` |
| TECH-08 | **P1** | Duplicate SSR headings (`ServiceCards`, `CloudEcosystem`, `InfrastructureFloorplan`) & footer/banner `<h2>` misuse | Respective Astro components |
| TECH-09 | **P1** | Truncated titles (`/access-control` 68, `/it-infrastructure` 72) & schema gaps (`legalName`, E.164 phone, `sameAs`, `FAQPage`) | D1 SEO metadata, `src/server/seo.ts` |
| TECH-10 | **P2** | Resolve `/privacy-policy` indexability vs sitemap exclusion | `src/pages/privacy-policy.astro`, `src/pages/sitemap.xml.ts` |
| TECH-11 | **P2** | Hardcoded generic `og:image:alt` across all routes | `src/layouts/PublicLayout.astro` |
| TECH-12 | **P2** | Enable Cloudflare SSR Cache Rule for anonymous public HTML (`cf-cache-status: null`) | Cloudflare Zone Rules |
| TECH-13 | **P2** | Enable DNSSEC (`DS`) & add `CAA` records on `.co.uk` and `.com` zones | Cloudflare DNS |
| TECH-14 | **P2** | Define explicit AI search vs training crawler policy in `robots.txt` | `src/pages/robots.txt.ts` |
| TECH-15 | **P3** | Add `/llms.txt` after Phase 02 architecture expansion | `src/pages/llms.txt.ts` (new) |
