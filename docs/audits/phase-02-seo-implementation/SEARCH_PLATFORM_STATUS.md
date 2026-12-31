# Search Platform & Infrastructure Configuration Status

**Date:** 31 December 2026 (UTC)  
**Canonical website:** `https://www.entitytechnologiesltd.co.uk/`  
**Worker Version:** `03c391b7-d6f4-4994-bea2-18e72bcb5aa6` (CI-deployed commit `6270a0f`)  
**Allowed Classifications:** `COMPLETED_AND_VERIFIED` · `PENDING_SEARCH_ENGINE_PROCESSING` · `BLOCKED_ACCESS` · `REQUIRES_OWNER_VERIFICATION`

| Platform / Area | Feature / Setting | Status | Observed Evidence |
|---|---|---|---|
| **Google Search Console** | Verified domain property (`sc-domain:entitytechnologiesltd.co.uk`) | `COMPLETED_AND_VERIFIED` | Ownership verified via Domain name provider; Owners: `elmochilyas@gmail.com`, `shazad1210@googlemail.com`. |
| **Google Search Console** | Sitemap (`https://www.entitytechnologiesltd.co.uk/sitemap.xml`) | `COMPLETED_AND_VERIFIED` | Resubmitted & read `31 Dec 2026`, Status **`Success`**, **`22`** discovered pages, `0` videos. |
| **Google Search Console** | Indexing of 22 canonical URLs | `COMPLETED_AND_VERIFIED` | **`19/22` already Indexed** (including all 5 core pages, 7/9 service spokes, `/about`, `/insights`, and all 5 guides). |
| **Google Search Console** | Remaining 3 canonical URLs (`/door-entry-systems`, `/structured-cabling`, `/privacy-policy`) | `PENDING_SEARCH_ENGINE_PROCESSING` | All 3 passed Live Test (`Available`, `Page can be indexed`, `Breadcrumbs: 1 valid`); in `sitemap.xml` + IndexNow `202`. Manual `Request Indexing` hit reCAPTCHA (not bypassed). |
| **Google Search Console** | 9 parameterised `/contact?...` URLs (`Alternate page with proper canonical tag`) | `COMPLETED_AND_VERIFIED` | Expected exclusions; `/contact?type=upgrade` Live Test confirmed **`Excluded by 'noindex' tag`**. Intentionally NOT submitted. |
| **Google Search Console** | Manual actions & Security issues | `COMPLETED_AND_VERIFIED` | `No issues detected` on both reports. |
| **Google Search Console** | HTTPS, Breadcrumbs & AI controls | `COMPLETED_AND_VERIFIED` | HTTPS: `10` valid / `0` non-HTTPS; Breadcrumbs: `1` valid / `0` invalid (site-wide roll-up lags same-day crawls); AI controls (`Search generative AI`): `Include`. |
| **Google Search Console** | Crawl stats (90 days) & Core Web Vitals | `PENDING_SEARCH_ENGINE_PROCESSING` | Crawl stats: `249` requests, `200 ms` avg, `95%` HTTP `200`, `robots.txt` valid. Field CWV: insufficient 90-day traffic data yet (`NO_CRUX_DATA`). |
| **Google Search Console** | GA4 association | `COMPLETED_AND_VERIFIED` | Linked to `GA4 / Entity Technologies / Entity Technologies Website` (`No pending requests`). |
| **Google Analytics 4** | GSC Report Collection (`Reports -> Library`) | `COMPLETED_AND_VERIFIED` | **`Search Console`** collection **`Published to all`** (`Queries`, `Google organic search traffic`, `Generative AI` visible in sidebar). |
| **Google Analytics 4** | Data retention (`Property 571461018`) | `COMPLETED_AND_VERIFIED` | Upgraded **`Event data retention`: `2 months` → `14 months`** (`User data retention = 14 months`, reset on new activity ON). |
| **Google Analytics 4** | Enhanced Measurement & PII Redaction | `COMPLETED_AND_VERIFIED` | `Form interactions` **OFF** (6 toggles ON); email redaction ON + **7** query param keys (`email`, `phone`, `tel`, `name`, `fullname`, `company`, `message`). |
| **Google Analytics 4** | Key Events & non-polluting funnel proof | `COMPLETED_AND_VERIFIED` | Unused `close_convert_lead` & `qualify_lead` unmarked; **`enquiry_created`** active Key Event; Playwright verified `contact_page_viewed`, `phone_click`, `email_click`, `enquiry_started`, `enquiry_created` with `piiCompletelyExcluded: true`. |
| **Google Analytics 4** | Consent Mode v2 diagnostics banner | `PENDING_SEARCH_ENGINE_PROCESSING` | Live `g/collect` confirmed **`gcs=G101`** (`analytics_storage=granted`, `ad_storage=denied`); trailing historical `0%` banner clears after batch aggregation window. |
| **Google Analytics 4** | Add `Shazad1210@googlemail.com` as GA4 Admin | `REQUIRES_OWNER_VERIFICATION` | Must be added manually in desktop Chrome under GA4 Admin → Property access management. |
| **Google Tag Manager** | `GTM-MBBVHJT8` / Google Tag `G-JWKG5PX0XM` | `COMPLETED_AND_VERIFIED` | Confirmed Google Tag wrapper linked to `G-JWKG5PX0XM` (**1 tag total, 0 duplicates**, `0` `GTM-` tags in HTML); **Version 2 published live** with all 3 unwanted-referral exclusions. |
| **IndexNow** | Key file, live submission & CMS publish hooks | `COMPLETED_AND_VERIFIED` | `/e7a4c91f2b8d406ea3519c8d72f6b04a.txt` (`200` exact match); `22` URLs submitted → **`HTTP 202 Accepted`**, logged in production D1 (`phase02-initial-deploy`). |
| **Bing Webmaster Tools** | Sign-in, GSC import, sitemap, URL inspection & AI Performance | `BLOCKED_ACCESS` | Browser tab sits at `https://www.bing.com/toolbox/WebmasterNew?error=oauth_failure`; `accounts.google.com` OAuth is blocked for agent actions. Requires 1-minute manual owner sign-in + GSC import. |
| **Cloudflare** | Workers, D1, R2, Bot Management & `robots.txt` | `COMPLETED_AND_VERIFIED` | Both zones (`entitytechnologiesltd.co.uk`, `.com`): `fight_mode: false`, `ai_bots_protection: disabled`, `crawler_protection: disabled`, `is_robots_txt_managed: false`; **`11/11` search/AI crawlers `HTTP 200`** (`cf-mitigated: null`). |
| **Cloudflare** | TLSv1.3 Universal SSL certificates | `COMPLETED_AND_VERIFIED` | `.co.uk` / `www`: **Google Trust Services (`WE6`, valid to `24 Feb 2027`)**; `.com`: **Let's Encrypt (`YE1`, valid to `26 Mar 2027`)**. |
| **Cloudflare** | Super Admin 2FA & Account `enforce_twofactor` | `REQUIRES_OWNER_VERIFICATION` | `enforce_twofactor: false`; both Super Admins (`elmochilyas@gmail.com`, `shazad1210@googlemail.com`) currently `two_factor_authentication_enabled: false`. Enrol personal 2FA BEFORE enforcing. |
| **Cloudflare + GoDaddy** | DNSSEC (`disabled` on both zones) & CAA (`0` records) | `REQUIRES_OWNER_VERIFICATION` | Requires coordinated GoDaddy registrar `DS` entry and 4-CA CAA records (`pki.goog`, `letsencrypt.org`, `ssl.com`, `digicert.com`). Left untouched to protect active DNS/email. |
| **Companies House** | Statutory entity (`17415524`) & schema `sameAs` | `COMPLETED_AND_VERIFIED` | Linked on all 22 live pages (`Organization.identifier`, `legalName`, `sameAs`) and `/about`. |
| **Google Business Profile** | Service-Area Business profile | `REQUIRES_OWNER_VERIFICATION` | Owner creation & verification required; **hide `108 Solihull Lane, B28 9LX`** (registered office only, not walk-in showroom). |
| **Bing Places for Business** | Service-Area listing | `REQUIRES_OWNER_VERIFICATION` | Import directly after GBP verification. |
| **Apple Business Connect** | Service-Area listing | `REQUIRES_OWNER_VERIFICATION` | Check eligibility after GBP verification. |
| **LinkedIn Company Page** | Official profile & `sameAs` link | `REQUIRES_OWNER_VERIFICATION` | Create page, then add URL in `/admin/settings` (`socialLinks`). |
