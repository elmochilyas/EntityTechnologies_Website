# Google Search Console & Google Business Profile Audit — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Account inspected:** `elmochilyas@gmail.com` (read-only session)  
**Target website:** `https://www.entitytechnologiesltd.co.uk/`  
**Status:** Verified live inside Google Search Console; zero settings modified.

---

## 1. Properties, Verification & Associations

| Property | Type | Status | Users | Associations | Notes |
|---|---|---|---|---|---|
| `sc-domain:entitytechnologiesltd.co.uk` | Domain property | **Verified owner** (added `2026-12-23`) | `elmochilyas@gmail.com`, `shazad1210@googlemail.com` | **None (`0`)** | TXT record live in Cloudflare DNS (`google-site-verification=YXHAERHoms...`) |
| `sc-domain:entitytechnologiesltd.com` | Domain property | **Verified owner** | `elmochilyas@gmail.com`, `shazad1210@googlemail.com` | **None (`0`)** | Redirect-only domain (`301` → `www.entitytechnologiesltd.co.uk`); no sitemap required |
| `https://www.entitytechnologiesltd.co.uk/` | URL-prefix property | Does not exist | — | — | Not strictly required alongside Domain property, though useful only for legacy tool integrations |

- **AI controls (Search generative AI):** Set to **`Include`**.
- **Crawling settings:** `robots.txt` status = **`All files are valid`**; Crawl stats = **`249` crawl requests** (last 90 days).
- **Finding GSC-01 [P1 High] — GA4 not linked to Search Console:** Associations list shows `0` connected services. Without linking `sc-domain:entitytechnologiesltd.co.uk` to GA4 Property `571461018`, organic query/landing-page acquisition data cannot be analysed alongside engagement and `enquiry_created` conversions inside GA4. **Action:** Link GSC Domain property to GA4 in Phase 02.

---

## 2. Sitemaps

| Sitemap URL | Type | Submitted | Last Read | Status | Discovered Pages | Discovered Videos |
|---|---|---|---|---|---:|---:|
| `https://www.entitytechnologiesltd.co.uk/sitemap.xml` | Sitemap | `2026-12-26` | `2026-12-30` | **Success** | **5** | **0** |

- **Finding GSC-02 [P1 High] — Discovery Sitemap temporary error in URL Inspection:** While the Sitemaps report reads `Success`, individual URL Inspections for `/cloud-solutions`, `/it-infrastructure`, and `/contact` report Discovery Sitemaps: `"Temporary processing error"` despite referring page `https://www.entitytechnologiesltd.co.uk/sitemap.xml`. Likely post-launch processing lag (re-check in 7–14 days) — also fix the `sharedLastMod` overwrite bug in `src/server/seo.ts` so `lastmod` stays trustworthy.

---

## 3. Page Indexing Breakdown (All Known Pages — Last Updated 28 December 2026)

- **Indexed:** **`9` pages**
- **Not indexed:** **`12` pages** (3 reasons, all validation `Not Started`, source `Website`)

### 3.1 Indexed URLs (`9`)

| URL | Last Crawled | Assessment |
|---|---|---|
| `https://www.entitytechnologiesltd.co.uk/` | `2026-12-28` | Expected canonical core page |
| `https://www.entitytechnologiesltd.co.uk/access-control` | `2026-12-27` | Expected canonical service page |
| `https://www.entitytechnologiesltd.co.uk/cloud-solutions` | `2026-12-27` | Expected canonical service page |
| `https://www.entitytechnologiesltd.co.uk/it-infrastructure` | `2026-12-27` | Expected canonical service page |
| `https://www.entitytechnologiesltd.co.uk/contact` | `2026-12-27` | Expected canonical conversion page |
| `https://www.entitytechnologiesltd.co.uk/contact?type=upgrade` | `2026-12-27` | **[P0 Defect]** Duplicate query variant indexed! |
| `https://www.entitytechnologiesltd.co.uk/contact?service=cloud-solutions&type=upgrade` | `2026-12-27` | **[P0 Defect]** Duplicate query variant indexed! |
| `https://www.entitytechnologiesltd.co.uk/contact?service=access-control&capability=entry-panels-and-monitors` | `2026-12-27` | **[P0 Defect]** Duplicate query variant indexed! |
| `https://entitytechnologiesltd.co.uk/` | `2026-12-24` | **[P2 Legacy]** Pre-redirect apex crawl; live `301` now active — will drop naturally |

### 3.2 Not Indexed URLs (`12`)

| Reason | Count | First Detected | URLs / Examples | Assessment |
|---|---:|---|---|---|
| **Alternate page with proper canonical tag** | **9** | `2026-12-29` | `/contact?service=access-control&type=upgrade`, `/contact?service=it-infrastructure&capability=structured-cabling`, `/contact?service=it-infrastructure&type=consultation`, `/contact?service=it-infrastructure&type=new-installation`, `/contact?service=it-infrastructure&capability=networking`, `/contact?service=access-control&capability=cctv`, `/contact?service=access-control&capability=access-cards-and-fobs`, `/contact?service=it-infrastructure&type=upgrade`, `/contact?service=cloud-solutions&capability=identity-management` | **[P0 Symptom]** Service CTA query links generate heavy duplicate crawl noise (12 total variants crawled vs 5 real pages!) |
| **Page with redirect** | **2** | `2026-12-26` | `http://entitytechnologiesltd.co.uk/` (`2026-12-28`), `http://www.entitytechnologiesltd.co.uk/` (`2026-12-27`) | Expected & healthy (`301` → canonical HTTPS `www`) |
| **Excluded by `noindex` tag** | **1** | `2026-12-29` | `https://www.entitytechnologiesltd.co.uk/privacy-policy` (`2026-12-27`) | **[P2 Mismatch]** Was `noindex` during pre-activation crawl; live page now emits `index, follow` while excluded from `sitemap.xml` |

- **Finding GSC-03 [P0 Critical] — Parameterised `/contact?...` crawl & index pollution:** `12` of `21` total URLs known to Google (`57%`) are query-string variations of `/contact`, and `3` of them bypassed the canonical tag to enter Google's index. **Business impact:** wastes crawl budget and steals impressions (`/contact?type=upgrade` drew 2 impressions at position `107.5`). **Action:** Emit `noindex, follow` (both meta tag and `X-Robots-Tag` HTTP header) whenever `searchParams.size > 0` on `/contact`; keep bare `/contact` indexable.

---

## 4. URL Inspection Results (Read-Only, 30 December 2026)

| Inspected URL | Index Status | Last Crawl | User vs Google Canonical | Enhancements / Breadcrumbs | Discovery Sitemap Field |
|---|---|---|---|---|---|
| `https://www.entitytechnologiesltd.co.uk/` | **Indexed** | `2026-12-29 21:59` (Smartphone) | Exact match | HTTPS valid | `sitemap.xml` |
| `https://www.entitytechnologiesltd.co.uk/access-control` | **Indexed** | `2026-12-27` (batch) | Exact match | HTTPS valid; Breadcrumbs `1` valid | `sitemap.xml` |
| `https://www.entitytechnologiesltd.co.uk/cloud-solutions` | **Indexed** | `2026-12-27 05:08` | Exact match | HTTPS valid; Breadcrumbs `1` valid | `"Temporary processing error"` |
| `https://www.entitytechnologiesltd.co.uk/it-infrastructure` | **Indexed** | `2026-12-27 04:45` | Exact match | HTTPS valid; Breadcrumbs `1` valid | `"Temporary processing error"` |
| `https://www.entitytechnologiesltd.co.uk/contact` | **Indexed** | `2026-12-29 08:43` | Exact match | HTTPS valid; Breadcrumbs `1` valid | `"Temporary processing error"` |

*Note:* Google-selected referring pages for `/contact` included three parameterised `/contact?...` variants rather than clean navigation links — further evidence to clean up parameterised `/contact` indexing.

---

## 5. Search Performance (Max Available: 22–28 December 2026)

*Both "Last 3 months" and "Last 16 months" return identical data because the production domain went live in late December 2026.*

- **Total clicks:** **`4`**
- **Total impressions:** **`14`**
- **Average CTR:** **`28.6%`**
- **Average position:** **`47.4`**

### 5.1 Daily Breakdown

| Date | Clicks | Impressions | CTR | Avg Position |
|---|---:|---:|---:|---:|
| `2026-12-22` – `2026-12-25` | `0` | `0` | `0.0%` | — |
| `2026-12-26` | `2` | `2` | `100.0%` | `3.0` |
| `2026-12-27` | `1` | `6` | `16.7%` | `77.7` |
| `2026-12-28` | `1` | `6` | `16.7%` | `32.0` |

### 5.2 Queries (`3` disclosed by Google; remainder anonymised)

| Query | Clicks | Impressions | CTR | Avg Position | Insight |
|---|---:|---:|---:|---:|---|
| `entity technology` | `1` | `3` | `33.3%` | `5.0` | Branded/near-branded (note position `5.0` — not yet `#1` due to entity ambiguity) |
| `paxton door access system` | `0` | `1` | `0.0%` | `68.0` | Early non-branded commercial signal — validates dedicated `/paxton-access-control` opportunity |
| `cctv systems saxton` | `0` | `1` | `0.0%` | `96.0` | Typo/adjacent Paxton query — confirms CCTV/Paxton topical relevance |

### 5.3 Pages

| Page URL | Clicks | Impressions | CTR | Avg Position |
|---|---:|---:|---:|---:|
| `https://www.entitytechnologiesltd.co.uk/` | `2` | `7` | `28.6%` | `2.9` |
| `https://entitytechnologiesltd.co.uk/` *(legacy apex)* | `2` | `3` | `66.7%` | `8.0` |
| `https://www.entitytechnologiesltd.co.uk/contact` | `0` | `4` | `0.0%` | `67.0` |
| `https://www.entitytechnologiesltd.co.uk/access-control` | `0` | `2` | `0.0%` | `82.0` |
| `https://www.entitytechnologiesltd.co.uk/contact?type=upgrade` | `0` | `2` | `0.0%` | `107.5` |
| `https://www.entitytechnologiesltd.co.uk/it-infrastructure` | `0` | `1` | `0.0%` | `7.0` |
| `https://www.entitytechnologiesltd.co.uk/cloud-solutions` | `0` | `1` | `0.0%` | `10.0` |

### 5.4 Countries & Devices

| Dimension | Segment | Clicks | Impressions | CTR | Avg Position |
|---|---|---:|---:|---:|---:|
| Country | United Kingdom | `4` | `10` | `40.0%` | `19.6` |
| Country | India | `0` | `2` | `0.0%` | `228.0` |
| Country | Brazil | `0` | `1` | `0.0%` | `4.0` |
| Country | Israel | `0` | `1` | `0.0%` | `8.0` |
| Device | Mobile | `4` | `8` | `50.0%` | `3.1` |
| Device | Desktop | `0` | `6` | `0.0%` | `106.5` |

- **Search Appearance:** Empty (no rich-result search appearances yet).
- **Generative AI Features Report (Beta):** **`0` clicks, `3` impressions, `0.0%` CTR** (`https://www.entitytechnologiesltd.co.uk/` = `2` impr; legacy apex `https://entitytechnologiesltd.co.uk/` = `1` impr).

---

## 6. Core Web Vitals, Manual Actions, Security & Links

- **Core Web Vitals** (updated `2026-12-29`): **`Not enough usage data in the last 90 days`** for both Mobile and Desktop (`NO_CRUX_DATA`). Monitor monthly once organic traffic scales.
- **HTTPS Report:** `3` HTTPS / `0` Non-HTTPS (lagged batch snapshot).
- **Breadcrumbs Enhancements:** `2` valid / `0` invalid (lagged batch; live URL Inspection confirms valid on all 4 inner pages).
- **Manual Actions:** **No issues detected**.
- **Security Issues:** **No issues detected**.
- **External Links:** **`1`** total — `endole.co.uk` linking to `https://entitytechnologiesltd.co.uk/` (legacy apex) with anchor text `"entitytechnologiesltd co uk"`.
- **Internal Links:** **`0` (`No data`)** — expected lag for a newly launched domain.

---

## 7. Google Business Profile Audit — **[P0 Critical]**

- **Existence & Verification:** **No Google Business Profile exists** for Entity Technologies Ltd. (`entitytechnologiesltd.co.uk`).
  - **Evidence:** Checked `https://business.google.com/locations` (`elmochilyas@gmail.com` manages only 1 unrelated venue, `Peri Peri Grill - Agadir Bay`).
  - **Google Maps checks (`2026-12-30`):**
    - `"Entity Technologies Ltd"` resolves to an unrelated permanently closed Indian company (*Entity Technologies Private Limited*, Hyderabad, `entitytechnologies.com`).
    - `"Entity Technologies Ltd UK"` and `"Entity Technologies Birmingham UK"` return only unrelated businesses (`entityltd.com`, `entityuk.co.uk`, `E2 Technology Solutions`, `Orbit Itech Ltd`, etc.).
  - **Google Search (`"Entity Technologies Ltd" UK`):** No Knowledge Panel or local business card; organic results show Companies House (`17415524`) and `https://www.entitytechnologiesltd.co.uk/`.
- **Business Impact:** Completely absent from the Google Local Pack for Birmingham / West Midlands / UK searches, zero review equity, zero Map directions/call buttons, and severe brand-entity collision risk.
- **Recommended Corrective Action:** See [LOCAL_SEO_AUDIT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/LOCAL_SEO_AUDIT.md) — confirm Service-Area Business vs physical premises policy for `108 Solihull Lane, Birmingham, B28 9LX`, then create and verify GBP immediately under the client's Google account.

---

## 8. Prioritised GSC & GBP Action Table

| ID | Priority | Finding | Action |
|---|---|---|---|
| GSC-A1 | **P0** | 3 parameterised `/contact?...` URLs indexed; 9 more canonicalised | Implement `noindex, follow` on `/contact` when query parameters exist |
| GSC-A2 | **P0** | Google Business Profile does not exist; entity collision | Confirm address policy & create/verify GBP under client ownership |
| GSC-A3 | **P1** | GSC not associated with GA4 (`0` links) | Link `sc-domain:entitytechnologiesltd.co.uk` to GA4 Property `571461018` |
| GSC-A4 | **P1** | Sitemap `sharedLastMod` bug & URL Inspection sitemap lag | Fix per-page `lastmod` in `src/server/seo.ts`; re-check Inspection in 14 days |
| GSC-A5 | **P2** | `/privacy-policy` `noindex` crawl vs live `index, follow` | Align robots directive with `sitemap.xml` inclusion policy |
| GSC-A6 | **P2** | Only 1 external link (`endole.co.uk` → legacy apex) | Begin ethical UK B2B/partner citation & link building (see `BACKLINK_AUDIT.md`) |
