# Search Engine & Local Platform Configuration Report — Phase 02

**Date:** 31 December 2026  
**Canonical property:** `https://www.entitytechnologiesltd.co.uk/`  
**Secondary redirect-only property:** `https://entitytechnologiesltd.com/`

---

## 1. Google Search Console (`sc-domain:entitytechnologiesltd.co.uk`)

- **Property verification:** Preserved (`Verified owner`, Domain property).
- **Manual actions:** `No issues detected`.
- **Security issues:** `No issues detected`.
- **Sitemap resubmission:**
  - Sitemap URL: `https://www.entitytechnologiesltd.co.uk/sitemap.xml`
  - Before (Phase 01): Submitted `26 Dec 2026`, last read `30 Dec 2026`, status `Success`, discovered pages **`5`**.
  - After (Phase 02): Resubmitted `31 Dec 2026`, last read `31 Dec 2026`, status **`Success`**, discovered pages **`22`** (`0` videos).

### URL Inspection, Live Tests & Indexing Requests
| URL | Indexed Status (Pre-Reindex) | Live Test Result (`31 Dec 2026`) | Enhancements | Request Indexing |
|---|---|---|---|---|
| `/` | `URL is on Google` (crawled `29 Dec 2026`) | `URL is available to Google` (`200`, canonical self) | HTTPS | Hit error/reCAPTCHA dialog (already indexed; retry manually if desired) |
| `/access-control` | `URL is on Google` (crawled `27 Dec 2026`) | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** (added to priority queue) |
| `/it-infrastructure` | `URL is on Google` (crawled `27 Dec 2026`) | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/paxton-access-control` | Unknown to Google | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/cctv-installation` | Discovered — not indexed | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/microsoft-365-migration` | Unknown to Google | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/interactive-screens` | Discovered — not indexed | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/about` | Discovered — not indexed | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/insights` | Discovered — not indexed | `URL is available to Google` (`200`, canonical self) | Breadcrumbs (1 valid item) | **Requested** |
| `/contact?type=upgrade` | Alternate page w/ proper canonical | **`Excluded by 'noindex' tag`** (`Indexing allowed: No`, canonical `/contact`) | — | Intentionally **NOT requested** |

> **Note:** Google's Indexing API is intentionally NOT used (it is restricted to `JobPosting` and `BroadcastEvent` pages).

---

## 2. IndexNow Integration (Bing, Yandex, Seznam, Naver, DuckDuckGo Ecosystem)

- **Key file URL:** `https://www.entitytechnologiesltd.co.uk/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` — live **`HTTP 200`**, exact key match verified.
- **CMS lifecycle integration:** Wired automatically into:
  - `POST /api/admin/pages/[slug]/publish` (`page.publish`)
  - `POST /api/admin/offers/[id]/{publish,unpublish,archive}` (`offer.*`)
  - `POST /api/admin/entries/[id]/{publish,status}` (`cms_entry.*`)
  - `POST /api/admin/seo/indexnow` (one-click manual submission from `/admin/seo`)
- **Initial live production submission (`31 Dec 2026`):** `POST https://api.indexnow.org/IndexNow` with all **`22`** canonical URLs → **`HTTP 202 Accepted`**, recorded in production D1 `indexnow_submissions` (`id = phase02-initial-deploy`).

---

## 3. Bing Webmaster Tools & Crawler Governance

- **Bing Webmaster Tools:** **`BLOCKED_ACCESS`** — attempting 1-click Google OAuth from `https://www.bing.com/webmasters/about` triggered navigation to `https://accounts.google.com`, which is blocked for automated agent actions. **Owner action (~60s):** sign in via Google directly in your browser and select **Import from Google Search Console** for `entitytechnologiesltd.co.uk`.
- **`robots.txt` search vs AI training crawler policy (`https://www.entitytechnologiesltd.co.uk/robots.txt`):**
  - Explicit `Allow: /` blocks (with `/admin`, `/api/admin`, `/admin/preview` disallowed) for search & retrieval crawlers: `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Applebot`, and `*`.
  - AI training crawler policy controlled cleanly via environment variable `AI_TRAINING_CRAWLERS_DISALLOW` (currently `"false"` pending optional owner policy decision; toggling `"true"` disallows `GPTBot`, `ClaudeBot`, and `Google-Extended` without blocking search citation crawlers).
  - Live Cloudflare edge test confirmed **`11/11`** crawlers receive **`HTTP 200 OK`** (`cf-mitigated: null`).

---

## 4. Local Platforms & Registered-Office Compliance

**Verified statutory entity (Companies House):**
- Legal name: `ENTITY TECHNOLOGIES LTD`
- Company number: **`17415524`** (Active, incorporated `24 August 2026`, Director: `Mohammed Shahzad`)
- SIC codes: `62090`, `80200`
- Registered office: `108 Solihull Lane, Birmingham, England, B28 9LX` (**registered office ONLY — NOT a walk-in showroom; NEVER expose as a public `LocalBusiness` street address or storefront GBP pin**)

| Platform | Status | Next Action |
|---|---|---|
| **Google Business Profile** | `BLOCKED_CLIENT_DECISION` | Owner creates a **Service-Area Business** profile (hide street address `B28 9LX`), telephone `0121 314 1218`, website `https://www.entitytechnologiesltd.co.uk/`, categories (Security System Installation Service + Computer Support & Services / Telecommunications Contractor as eligible), and completes video/SMS verification. |
| **Bing Places for Business** | `BLOCKED_CLIENT_DECISION` | Import automatically once GBP is verified. |
| **Apple Business Connect** | `BLOCKED_CLIENT_DECISION` | Verify service-area business eligibility once GBP & real project photography exist. |
| **Companies House (`17415524`)** | `IMPLEMENTED_AND_VERIFIED` | Linked in `Organization.sameAs` & `identifier` JSON-LD on all 22 pages and `/about`. |
