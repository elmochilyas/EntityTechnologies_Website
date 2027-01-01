# Remaining Owner Actions — Entity Technologies Ltd

**Prepared for:** Mohammed Shahzad (Director, `ENTITY TECHNOLOGIES LTD`, Company No. `17415524`) & Account Administrator
**Date:** 31 December 2026 (UTC)
**Status:** Every accessible technical, SEO, AEO, GEO, GA4, GTM, IndexNow, GSC, Bing Webmaster Tools, Resend, CAA, and **full end-to-end DNSSEC** task is **complete and verified** (`status: active` & `AD=true` on both `.co.uk` and `.com`, **`21/22` canonical URLs indexed in Google**, Bing Webmaster Tools verified with sitemap & homepage submitted, `0` `npm audit` vulnerabilities, `31/31` hosted acceptance checks PASS, live Worker `3b36f0a9-fe07-4eac-84ab-105cbac34e01`). Only genuinely unavoidable human authentication, 2FA QR/key, CAPTCHA, physical-verification, or legal/business decisions remain below.

---

## 1. GA4 Administrator Invite (~30 seconds) — `BLOCKED_ACCESS`
All 3 legitimate browser paths (`GA4 Account/Property access management`, `Google Marketing Platform Home`, and `GTM User Management` redirect) returned **`HTTP 401`** on `analyticssuitefrontend-pa.clients6.google.com` inside the embedded browser. `Shazad1210@googlemail.com` was **NOT** added and **NO** email was sent.

1. In standard desktop Chrome (fresh Google sign-in), open **GA4 → Admin → Property access management** (Property `571461018` / `G-JWKG5PX0XM`).
2. Click **`+` → Add users**, enter **`Shazad1210@googlemail.com`**, select **`Administrator`**.
3. If adding before you are ready to notify the client, **uncheck `Notify new users by email`**. Click **Add**.

---

## 2. Cloudflare Super Admin 2FA (CRITICAL ORDER) — `REQUIRES_OWNER_VERIFICATION`
Both Super Administrators currently report `two_factor_authentication_enabled: false` (`enforce_twofactor: false`). The browser tab is positioned cleanly on `https://dash.cloudflare.com/profile/access-management/authentication/two-factor`.

1. **First:** `elmochilyas@gmail.com` completes password + authenticator QR scan / security key enrolment on the open Cloudflare Two-Factor Authentication tab.
2. **Second:** `shazad1210@googlemail.com` enables 2FA in Cloudflare → **My Profile → Authentication**.
3. **Only after BOTH are enrolled:** Enable **Enforce 2FA** under Account `0889c04a9fcad0ef9d87251dc786440b` → **Manage Account → Configurations → Security**. *(Enabling early locks out the unenrolled admin.)*

---

## 3. Optional Manual Search Engine Submissions (Both Hit Bot Checks) — `PENDING_SEARCH_ENGINE_PROCESSING`
Neither is blocking organic discovery (`sitemap.xml` is live on both Google and Bing, and all `22` URLs were submitted via IndexNow `HTTP 202`):
- **Google Search Console (`1` URL left — `21/22` already indexed!):** Open `https://www.entitytechnologiesltd.co.uk/privacy-policy` in GSC, solve reCAPTCHA, and click **Request indexing** once to clear the stale `27 Dec` `noindex` crawl faster.
- **Bing Webmaster Tools:** Sitemap (`https://www.entitytechnologiesltd.co.uk/sitemap.xml`) and homepage (`/`) are already submitted. Optionally submit priority service pages if Bing's bot check appears (`Quota left: ~99 URLs/day`). Do **NOT** click **Get Started** on Bing IndexNow if it generates a replacement key that conflicts with `/e7a4c91f2b8d406ea3519c8d72f6b04a.txt`.

---

## 4. Local Platforms & Verified Business Facts (Client-Owned) — `REQUIRES_OWNER_VERIFICATION`
1. **Google Business Profile:** Create as a **Service-Area Business** (**hide `108 Solihull Lane, B28 9LX`** — registered office only, not a walk-in showroom), name `Entity Technologies Ltd`, phone `0121 314 1218`, website `https://www.entitytechnologiesltd.co.uk/`, complete Google verification.
2. **Bing Places & Apple Business Connect:** Import from verified GBP / confirm SAB eligibility.
3. **LinkedIn Company Page:** Create official page, then add URL in `/admin/settings` (`socialLinks`) so it populates `Organization.sameAs`.
4. **Privacy Policy Legal Sign-Off (`D78`):** Formally approve wording and 365-day enquiry retention period.
5. **Client Content Evidence (No Fabricated Claims):**
   - Review & approve draft `/birmingham-west-midlands` (in `/admin/entries`, currently `404`).
   - Provide verified accreditations / Paxton / Microsoft partner tiers (if held), 2–3 real completed installation briefs & original photos for `/case-studies`, and genuine customer review requests post-GBP launch.
   - Confirm optional `AI_TRAINING_CRAWLERS_DISALLOW` preference (`"false"` today; `"true"` blocks `GPTBot`, `ClaudeBot`, `Google-Extended` while keeping search citation crawlers open).
