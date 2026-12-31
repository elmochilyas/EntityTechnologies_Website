# Final SEO, AEO, GEO & Platform Configuration Report

**Date:** 31 December 2026 (UTC)  
**Client:** Entity Technologies Ltd (`ENTITY TECHNOLOGIES LTD`, CRN `17415524`)  
**Production URL:** `https://www.entitytechnologiesltd.co.uk/`  
**Live Worker Version:** `3b36f0a9-fe07-4eac-84ab-105cbac34e01` (CI-deployed commit `97353be`, includes Phase 02 SEO/AEO/GEO + `ws`/`minimatch` remediation + UI refinements `D80–D84`; `0` `npm audit` vulnerabilities)
**Latest GitHub Actions:** `CI` `52956651163` (`success`, `0e21a4a`), `Deploy Production` `52958403686` (`success`, docs-only skip; last code deploy `52949711891` `success`)
**Allowed Classifications:** `COMPLETED_AND_VERIFIED` · `PENDING_SEARCH_ENGINE_PROCESSING` · `BLOCKED_ACCESS` · `REQUIRES_OWNER_VERIFICATION`

---

## Executive Summary

Every accessible technical, SEO, AEO, GEO, GA4, GTM, GSC, IndexNow, TLS, DNSSEC (authoritative signing), CAA, and Resend configuration/verification task is **complete and verified** before client handover:

- **Google Search Console (`sc-domain:entitytechnologiesltd.co.uk`):** **`20 of 22` canonical URLs are NOW Indexed** (**`/structured-cabling` newly indexed `31 Dec 2026, 11:46:40 AM`** — up from `19/22` earlier today). Only **`2/22`** remain (`/door-entry-systems`, `/privacy-policy`); both passed Live Test (`Available`, `Page can be indexed`, `Breadcrumbs: 1 valid`), sit inside `sitemap.xml` (`Success`, **`22`** discovered URLs), and were submitted via IndexNow (`HTTP 202`). Clicking **Request indexing** on `/privacy-policy` hit reCAPTCHA and was stopped immediately without bypassing. **Status:** `COMPLETED_AND_VERIFIED` (20 indexed) / `PENDING_SEARCH_ENGINE_PROCESSING` (2 awaiting crawl).
- **Early Search Traction:** `20` impressions (`4` clicks, avg CTR `20%`, avg position `37.6`), Generative AI impressions `4`; active queries include `entity technology`, `paxton security`, `paxton door access system`, and `cctv systems saxton`.
- **Cloudflare CAA (`COMPLETED_AND_VERIFIED`):** Created **`24` explicit CAA records (`12` per zone)** on `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com`, resolving across both Cloudflare (`1.1.1.1`) and Google (`8.8.8.8`) DoH as **`14` live CAA records per zone** (`amazon.com`, `comodoca.com`, `digicert.com; cansignhttpexchanges=yes`, `letsencrypt.org`, `pki.goog; cansignhttpexchanges=yes`, `sectigo.com`, `ssl.com` for both `issue` and `issuewild`). Protects Google Trust Services (`WE6`), Let's Encrypt (`YE1`), Cloudflare Universal/Backup SSL, and Resend/AWS SES.
- **Cloudflare DNSSEC (`COMPLETED_AND_VERIFIED` authoritative / `REQUIRES_OWNER_VERIFICATION` GoDaddy parent `DS`):** Authoritative DNSSEC signing is **enabled and live** on both zones (`status: pending`, `2` `DNSKEY` records each on Cloudflare & Google DoH). No resolution impact until the exact matching `DS` records are pasted at GoDaddy (`sso.godaddy.com` required login):
  - `entitytechnologiesltd.co.uk`: `2371 13 2 44FD023BE9D38EDE6527BBFE500E8F747C9B12480D27A12A7B81D2966D088F7B`
  - `entitytechnologiesltd.com`: `2371 13 2 B1C8BB264A44FB48C80B9656D00D5296B3604487012DC66E87BB3E16EBCF8977`
- **DNS, Email, TLS & Resend Post-Change Verification (`COMPLETED_AND_VERIFIED`):**
  - Pre- and post-change `npm run test:hosted` = **`31/31 PASS`**.
  - M365 DNS (`MX`, `TXT`, `_dmarc`, `autodiscover`, `enterpriseenrollment`, `enterpriseregistration`) and Resend DNS (`send.send.entitytechnologiesltd.co.uk` `MX`/`TXT`, `rsend.send.entitytechnologiesltd.co.uk` `CNAME`, `resend._domainkey.send.entitytechnologiesltd.co.uk` `TXT`) all resolve `status=0` on Cloudflare and Google DoH.
  - Resend dashboard (`https://resend.com/domains`) visually confirmed **`send.entitytechnologiesltd.co.uk` = `Verified`** post-CAA/DNSSEC.
  - TLSv1.3 `authorized=true`: `www.entitytechnologiesltd.co.uk` & `entitytechnologiesltd.co.uk` (`Google Trust Services WE6`, valid to `24 Feb 2027`); `entitytechnologiesltd.com` (`Let's Encrypt YE1`, valid to `26 Mar 2027`).
- **Live SEO, Crawler & Security Acceptance (`2026-12-31T11:51:33Z`, `COMPLETED_AND_VERIFIED`):**
  - `22/22` canonical URLs `HTTP 200`, exact self-canonical, `index, follow`, `0` duplicate `GTM-` tags in HTML.
  - `11/11` search & AI crawlers (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `Claude-SearchBot`, `ClaudeBot`, `Applebot`, `Google-Extended`, `DuckDuckBot`) = `HTTP 200`, `cf-mitigated: null`.
  - Special routes verified: `/contact?type=upgrade` (`200`, `noindex, follow`, `private, no-store`), draft `/birmingham-west-midlands` (`404`, `noindex, nofollow`, `private, no-store`), unknown URL (`404`, `noindex, nofollow`, `private, no-store`), `/admin` & `/api/admin/offers` (`302` Cloudflare Access).
  - Redirects verified (`301`): `http`/apex `.co.uk`, `http`/`https`/`www` `.com` → `https://www.entitytechnologiesltd.co.uk/`; `/access-control/` → `/access-control`; `/guides` → `/insights` (single hop); note minor P3 observation: `/guides/` takes 2 hops (`/guides/` → `/guides` → `/insights`).
- **GA4 (`571461018` / `G-JWKG5PX0XM`) & GTM (`GTM-MBBVHJT8`):**
  - GSC linked (`No pending requests`), **Search Console collection published to all**, **Event data retention `14 months`**, `Form interactions` OFF, email redaction ON + `7` PII query keys, `enquiry_created` active Key Event, `GTM-MBBVHJT8` Version 2 live (`1` tag, `0` duplicates, 3 unwanted-referral exclusions).
  - Non-polluting Playwright funnel proof re-verified at `11:51Z`: `page_view`, `contact_page_viewed`, `phone_click`, `email_click`, `enquiry_started`, `enquiry_created`, `productionHitsSent: 0`, **`piiCompletelyExcluded: true`**.
  - **Admin invite (`BLOCKED_ACCESS`):** `Property access management` returned **`HTTP 401`** (`analyticssuitefrontend-pa.clients6.google.com/v1/access/gaProperties/571461018/accessEntries/users/me/detailed`) — `Shazad1210@googlemail.com` was **NOT** added and **NO** email was sent.
  - **Consent banner note:** GA4 UI displays `"0% consent rate detected in some regions"` / inactive ad signals because `AnalyticsConsent.astro` strictly loads `gtag.js` only after explicit opt-in and keeps `ad_storage`/`ad_user_data`/`ad_personalization` permanently `denied` (no Google Ads on this site). Live `g/collect` emits **`gcs=G101`** (`analytics_storage=granted`, `ad_storage=denied`). Do NOT weaken consent to silence this banner.
- **Bing Webmaster Tools (`BLOCKED_ACCESS`):** Tab remains at `https://www.bing.com/toolbox/WebmasterNew?error=oauth_failure` (`accounts.google.com` blocked).
- **Cloudflare 2FA (`REQUIRES_OWNER_VERIFICATION`):** Read-only check confirmed `elmochilyas@gmail.com` uses Google social login (`Two-Factor Authentication: Inactive`, `enforce_twofactor: false`). Enrolling requires human password + authenticator QR scan / security key; never enable `enforce_twofactor` until both Super Admins enrol.

---

## Closeout Deliverable Set

1. [FINAL_SEO_CONFIGURATION_REPORT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/FINAL_SEO_CONFIGURATION_REPORT.md) *(this report)*
2. [URL_INDEXING_TRACKER.csv](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/URL_INDEXING_TRACKER.csv) *(`22` canonical URLs × `17` cols — **`20/22` indexed**)*
3. [SEARCH_PLATFORM_STATUS.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/SEARCH_PLATFORM_STATUS.md) *(complete platform & security matrix)*
4. [REMAINING_OWNER_ACTIONS.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-02-seo-implementation/REMAINING_OWNER_ACTIONS.md) *(minimal unavoidable owner-only steps with exact GoDaddy `DS` records)*
