# Remaining Owner Actions — Entity Technologies Ltd

**Prepared for:** Mohammed Shahzad (Director, `ENTITY TECHNOLOGIES LTD`, Company No. `17415524`) & Account Administrator  
**Date:** 31 December 2026 (UTC)
**Status:** Every accessible technical, SEO, AEO, GEO, GA4, GTM, IndexNow, GSC, Resend, Cloudflare authoritative DNSSEC, and Cloudflare CAA task is **complete and verified** (**`20/22` canonical URLs indexed in Google**, `0` `npm audit` vulnerabilities, `31/31` hosted acceptance checks PASS, green CI `52956651163`, live Worker `3b36f0a9-fe07-4eac-84ab-105cbac34e01`). Only genuinely unavoidable human authentication, registrar login, CAPTCHA, physical-verification, or legal/business decisions remain below.

---

## 1. GoDaddy DNSSEC `DS` Records (~2 minutes) — `REQUIRES_OWNER_VERIFICATION`
Cloudflare authoritative DNSSEC signing is **already active** on both zones (`2` `DNSKEY` records resolving cleanly on Cloudflare & Google DoH). `sso.godaddy.com` prompted for login, so paste these exact matching `DS` records in GoDaddy DNS → **DNSSEC** for each domain (**do NOT change nameservers or other DNS records**):

### `entitytechnologiesltd.co.uk`
- **Key Tag:** `2371`
- **Algorithm:** `13` (`ECDSAP256SHA256`)
- **Digest Type:** `2` (`SHA-256`)
- **Digest:** `44FD023BE9D38EDE6527BBFE500E8F747C9B12480D27A12A7B81D2966D088F7B`
- *(Full DS: `entitytechnologiesltd.co.uk. 3600 IN DS 2371 13 2 44FD023BE9D38EDE6527BBFE500E8F747C9B12480D27A12A7B81D2966D088F7B`)*

### `entitytechnologiesltd.com`
- **Key Tag:** `2371`
- **Algorithm:** `13` (`ECDSAP256SHA256`)
- **Digest Type:** `2` (`SHA-256`)
- **Digest:** `B1C8BB264A44FB48C80B9656D00D5296B3604487012DC66E87BB3E16EBCF8977`
- *(Full DS: `entitytechnologiesltd.com. 3600 IN DS 2371 13 2 B1C8BB264A44FB48C80B9656D00D5296B3604487012DC66E87BB3E16EBCF8977`)*

After saving, wait for Cloudflare DNSSEC status to change from **`Pending`** → **`Active`** (`CAA` records are already live — no action needed for CAA!).

---

## 2. Bing Webmaster Tools (~60 seconds) — `BLOCKED_ACCESS`
The automated browser cannot complete Google OAuth (`accounts.google.com` blocked; Bing tab sits at `https://www.bing.com/toolbox/WebmasterNew?error=oauth_failure`).

1. Open `https://www.bing.com/webmasters` in your browser.
2. Click **Sign In → Google** (`elmochilyas@gmail.com`, already a verified GSC owner) or Microsoft.
3. Click **Import from Google Search Console** → select **`entitytechnologiesltd.co.uk`** → confirm.
4. *(Optional check)* Under **Sitemaps**, verify `https://www.entitytechnologiesltd.co.uk/sitemap.xml` (`22` URLs); under **IndexNow**, verify receipt of the `22`-URL `HTTP 202` submission from `31 Dec 2026`.

---

## 3. GA4 Administrator Invite (~30 seconds) — `BLOCKED_ACCESS`
GA4 `Property access management` returned `HTTP 401` inside the embedded browser (`Shazad1210@googlemail.com` was **not** added and **no** email was sent).

1. In standard desktop Chrome, open **GA4 → Admin → Property access management** (Property `571461018` / `G-JWKG5PX0XM`).
2. Click **`+` → Add users**, enter **`Shazad1210@googlemail.com`**, select **`Administrator`**.
3. If adding before you are ready to notify the client, **uncheck `Notify new users by email`**. Click **Add**.

---

## 4. Cloudflare Super Admin 2FA (CRITICAL ORDER) — `REQUIRES_OWNER_VERIFICATION`
Both Super Administrators currently have `two_factor_authentication_enabled: false` (`enforce_twofactor: false`). Read-only inspection confirmed `elmochilyas@gmail.com` uses Google social login and requires human password + authenticator QR scan / security key.

1. **First:** `elmochilyas@gmail.com` enables 2FA at `https://dash.cloudflare.com/profile/access-management/authentication/two-factor`.
2. **Second:** `shazad1210@googlemail.com` enables 2FA in Cloudflare → **My Profile → Authentication**.
3. **Only after BOTH are enrolled:** Enable **Enforce 2FA** under Account `0889c04a9fcad0ef9d87251dc786440b` → **Manage Account → Configurations → Security**. *(Enabling early locks out the unenrolled admin.)*

---

## 5. Optional GSC Manual `Request Indexing` (Only 2 URLs Remaining) — `PENDING_SEARCH_ENGINE_PROCESSING`
**`20/22` canonical URLs are ALREADY indexed** (`/structured-cabling` indexed at `11:46:40Z` today!). Both remaining URLs passed Live Test (`Available`, `Breadcrumbs: 1 valid`), sit in `sitemap.xml`, and were submitted via IndexNow (`HTTP 202`). To accelerate crawling manually (bypassing nothing — solve GSC's reCAPTCHA yourself):
1. `https://www.entitytechnologiesltd.co.uk/door-entry-systems`
2. `https://www.entitytechnologiesltd.co.uk/privacy-policy` *(clears stale Dec 27 `noindex` crawl faster)*

---

## 6. Local Platforms & Verified Business Facts (Client-Owned) — `REQUIRES_OWNER_VERIFICATION`
1. **Google Business Profile:** Create as a **Service-Area Business** (**hide `108 Solihull Lane, B28 9LX`** — registered office only, not a walk-in showroom), name `Entity Technologies Ltd`, phone `0121 314 1218`, website `https://www.entitytechnologiesltd.co.uk/`, complete Google verification.
2. **Bing Places & Apple Business Connect:** Import from verified GBP / confirm SAB eligibility.
3. **LinkedIn Company Page:** Create official page, then add URL in `/admin/settings` (`socialLinks`) so it populates `Organization.sameAs`.
4. **Privacy Policy Legal Sign-Off (`D78`):** Formally approve wording and 365-day enquiry retention period.
5. **Client Content Evidence (No Fabricated Claims):**
   - Review & approve draft `/birmingham-west-midlands` (in `/admin/entries`, currently `404`).
   - Provide verified accreditations / Paxton / Microsoft partner tiers (if held), 2–3 real completed installation briefs & original photos for `/case-studies`, and genuine customer review requests post-GBP launch.
   - Confirm optional `AI_TRAINING_CRAWLERS_DISALLOW` preference (`"false"` today; `"true"` blocks `GPTBot`, `ClaudeBot`, `Google-Extended` while keeping search citation crawlers open).
