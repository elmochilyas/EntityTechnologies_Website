# Final SEO, AEO, GEO & Platform Configuration Report

**Date:** 31 December 2026 (UTC)  
**Client:** Entity Technologies Ltd (`ENTITY TECHNOLOGIES LTD`, CRN `17415524`)  
**Production URL:** `https://www.entitytechnologiesltd.co.uk/`  
**Live Worker Version:** `03c391b7-d6f4-4994-bea2-18e72bcb5aa6` (CI-deployed commit `6270a0f`, `0` vulnerabilities)  
**Allowed Classifications:** `COMPLETED_AND_VERIFIED` · `PENDING_SEARCH_ENGINE_PROCESSING` · `BLOCKED_ACCESS` · `REQUIRES_OWNER_VERIFICATION`

---

## Executive Summary

All accessible SEO, AEO, GEO, GA4, GTM, Google Search Console, IndexNow, TLS and Cloudflare configuration tasks are **complete and verified** before client handover:

- **Google Search Console (`sc-domain:entitytechnologiesltd.co.uk`):** **`19 of 22` canonical URLs are ALREADY Indexed** (`URL is on Google / Page is indexed`, exact self-canonicals, valid `HTTPS` & `Breadcrumbs`). The remaining **`3/22`** (`/door-entry-systems`, `/structured-cabling`, `/privacy-policy`) all passed Live Test (`Available`, `Page can be indexed`, `Breadcrumbs: 1 valid`), sit inside `sitemap.xml` (`Success`, **`22`** discovered URLs), and were pinged via IndexNow (`HTTP 202`). **Status:** `COMPLETED_AND_VERIFIED` (19 indexed) / `PENDING_SEARCH_ENGINE_PROCESSING` (3 awaiting crawl).
- **Early Search Traction:** Search impressions rose `14` → **`20`** (`4` clicks, avg CTR `20%`, avg position improved `47.4` → **`37.6`**); Generative AI features impressions `3` → **`4`**; new non-branded query **`paxton security`** observed.
- **Expected Exclusions:** The **`9`** parameterised `/contact?...` rows (`Alternate page with proper canonical tag`) and `2` redirect rows remain untouched. Live Test confirmed `/contact?type=upgrade` emits **`Excluded by 'noindex' tag`**.
- **GA4 (`571461018` / `G-JWKG5PX0XM`) & GTM (`GTM-MBBVHJT8`):**
  - GSC linked (`No pending requests`) and GA4 **Search Console report collection published to all** (`COMPLETED_AND_VERIFIED`).
  - **Event data retention upgraded `2 months` → `14 months`** (`COMPLETED_AND_VERIFIED`).
  - `Form interactions` OFF; **7** PII query redaction keys + email redaction ON; `close_convert_lead` & `qualify_lead` unmarked; **`enquiry_created`** active Key Event (`COMPLETED_AND_VERIFIED`).
  - Confirmed `GTM-MBBVHJT8` is the Google Tag wrapper serving **`G-JWKG5PX0XM`** (**1 tag total, `0` duplicates**, `0` `GTM-` snippet in HTML); **Version 2 published live** with all 3 unwanted-referral exclusions (`COMPLETED_AND_VERIFIED`).
  - Non-polluting Playwright funnel proof passed (`page_view`, `contact_page_viewed`, `phone_click`, `email_click`, `enquiry_started`, `enquiry_created`, **`piiCompletelyExcluded: true`**, `0` synthetic hits sent to GA4).
  - Live `g/collect` confirmed **`gcs=G101`** (`analytics_storage=granted`, `ad_storage=denied`); historical `0%` consent warning awaits Google batch aggregation (`PENDING_SEARCH_ENGINE_PROCESSING`).
- **IndexNow & Edge/Crawler Accessibility:** `/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` (`200`), `POST 22 URLs → HTTP 202` logged in production D1 (`phase02-initial-deploy`), **`11/11` search & AI crawlers `HTTP 200`** (`cf-mitigated: null`), Cloudflare Bot Management non-blocking (`fight_mode: false`, `ai_bots_protection: disabled`, `is_robots_txt_managed: false`) (`COMPLETED_AND_VERIFIED`).
- **Live TLSv1.3 Verified:** `.co.uk` / `www` issued by **Google Trust Services (`WE6`, valid to `24 Feb 2027`)**; `.com` issued by **Let's Encrypt (`YE1`, valid to `26 Mar 2027`)**.
- **Bing Webmaster Tools:** `BLOCKED_ACCESS` — `https://www.bing.com/toolbox/WebmasterNew?error=oauth_failure` (`accounts.google.com` OAuth blocked for agent actions). Exact 60-second manual step documented in `REMAINING_OWNER_ACTIONS.md`.

---

## 1. Google Search Console Audit Details (`sc-domain:entitytechnologiesltd.co.uk`)

- **Coverage / Page Indexing (`Last update: 12/28/26`, batch lags today's 19/22 live URL inspections):** `9` Indexed, `12` Not indexed (`9` `Alternate page with proper canonical tag`, `2` `Page with redirect`, `1` `Excluded by 'noindex' tag` — stale Dec 27 `/privacy-policy`).
- **Sitemap:** `https://www.entitytechnologiesltd.co.uk/sitemap.xml` — Submitted & last read `31 Dec 2026`, Status **`Success`**, **`22` discovered pages**, `0` videos.
- **HTTPS:** `10` HTTPS URLs, `0` Non-HTTPS URLs (no issues).
- **Breadcrumbs:** `1` valid, `0` invalid in aggregate report; individual live URL inspections confirmed **`Breadcrumbs (1 valid item detected)`** on every service/about/insights/guide/contact/privacy page.
- **Core Web Vitals (Field):** Insufficient 90-day traffic data yet (`PENDING_SEARCH_ENGINE_PROCESSING`).
- **Manual Actions / Security Issues:** `No issues detected` on both.
- **Crawl Stats (90 days):** `249` requests, `1.83 MB`, `200 ms` avg response (`95%` `200`, `4%` `301`, `2%` `404`; `89%` refresh / `11%` discovery; `robots.txt` valid).
- **Settings:** Verified Domain Owner (`elmochilyas@gmail.com`, `shazad1210@googlemail.com`); GA4 association active; Search generative AI set to `Include`.
- **Daily Request Indexing / reCAPTCHA:** `8` priority URLs requested earlier today (`31 Dec 2026`, `6` already indexed!); `/door-entry-systems` triggered reCAPTCHA, which was **not bypassed** per policy. Full per-URL ledger: [URL_INDEXING_TRACKER.csv](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/URL_INDEXING_TRACKER.csv).

---

## 2. GA4 Real Traffic & Diagnostics Snapshot

- **Last 28 days (`Dec 3–30, 2026`):** `15` views, `1` active user, `39` events across `14` event names (including `page_view: 15`, `contact_page_viewed: 5`, `enquiry_created: 1`, `service_cta_click: 1`, `form_start: 1` historical pre-fix).
- **Today (`Dec 31, 2026`):** `10` views, `2` active users, `17` events (`/`: `6` views / `11` events; `/access-control`: `4` views / `6` events).
- **No duplicate tags:** `0` `GTM-` snippets in SSR HTML across all 22 live URLs; `GTM-MBBVHJT8` contains exactly `1` tag (`Google Analytics G-JWKG5PX0XM`).

---

## 3. Cloudflare Security & DNS Readiness (No Risky Live DNS Changes Made)

- **Bot & AI Crawler Access:** `COMPLETED_AND_VERIFIED` — `fight_mode: false`, `ai_bots_protection: disabled`, `crawler_protection: disabled`, `is_robots_txt_managed: false`; `11/11` crawlers `200`.
- **2FA (`REQUIRES_OWNER_VERIFICATION`):** `enforce_twofactor: false`; both Super Admins (`elmochilyas@gmail.com`, `shazad1210@googlemail.com`) have `two_factor_authentication_enabled: false`. Enrol personal 2FA first before enforcing.
- **DNSSEC (`REQUIRES_OWNER_VERIFICATION`):** `disabled` on both `.co.uk` and `.com` (both at GoDaddy.com, LLC). Coordinate Cloudflare enable + GoDaddy `DS` record entry.
- **CAA (`REQUIRES_OWNER_VERIFICATION`):** `0` CAA records currently published. Any future CAA policy MUST include **`pki.goog`**, **`letsencrypt.org`**, **`ssl.com`**, and **`digicert.com`** (`issue` + `issuewild`) because live TLS uses Google Trust Services (`WE6`) on `.co.uk` and Let's Encrypt (`YE1`) on `.com`.

---

## 4. Closeout Deliverable Set

1. [FINAL_SEO_CONFIGURATION_REPORT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/FINAL_SEO_CONFIGURATION_REPORT.md) *(this report)*
2. [URL_INDEXING_TRACKER.csv](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/URL_INDEXING_TRACKER.csv) *(`22` canonical URLs × `17` cols)*
3. [SEARCH_PLATFORM_STATUS.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/SEARCH_PLATFORM_STATUS.md) *(complete platform matrix)*
4. [REMAINING_OWNER_ACTIONS.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/REMAINING_OWNER_ACTIONS.md) *(minimal unavoidable owner-only steps)*
