# Remaining Owner Actions — Entity Technologies Ltd

**Prepared for:** Mohammed Shahzad (Director, `ENTITY TECHNOLOGIES LTD`, Company No. `17415524`) & Account Administrator  
**Date:** 31 December 2026  
**Status:** Every accessible technical, SEO, AEO, GEO, GA4, GTM, IndexNow and GSC configuration task is **complete** (`19/22` canonical URLs already indexed in Google, `0` `npm audit` vulnerabilities, green GitHub Actions CI & production Worker `03c391b7-d6f4-4994-bea2-18e72bcb5aa6`). Only genuinely unavoidable authentication, registrar, physical-verification, or legal/business decisions remain below.

---

## 1. Bing Webmaster Tools — `BLOCKED_ACCESS` (~60 seconds)
The automated browser cannot complete third-party OAuth on `accounts.google.com` (the Bing tab currently sits at `https://www.bing.com/toolbox/WebmasterNew?error=oauth_failure`).

**Exact manual steps:**
1. Open `https://www.bing.com/webmasters` in your browser.
2. Click **Sign In → Google** (using `elmochilyas@gmail.com`, already a verified GSC owner) or Microsoft.
3. Click **Import from Google Search Console** → select **`entitytechnologiesltd.co.uk`** → confirm.
4. *(Optional check)* Under **Sitemaps**, verify `https://www.entitytechnologiesltd.co.uk/sitemap.xml` shows `22` URLs; under **IndexNow**, verify receipt of our `22`-URL `HTTP 202` submission from `31 Dec 2026`.

---

## 2. Optional GSC Manual `Request Indexing` (Only 3 URLs Remaining) — `PENDING_SEARCH_ENGINE_PROCESSING`
`19/22` canonical URLs are **already indexed**. The final 3 passed Live Test (`Available`, `Breadcrumbs: 1 valid`), are in `sitemap.xml`, and were submitted via IndexNow (`HTTP 202`). Google will index them organically without intervention, or you may manually solve GSC's reCAPTCHA and click **Request Indexing** once for each:
1. `https://www.entitytechnologiesltd.co.uk/door-entry-systems`
2. `https://www.entitytechnologiesltd.co.uk/structured-cabling`
3. `https://www.entitytechnologiesltd.co.uk/privacy-policy` *(clears stale Dec 27 `noindex` crawl faster)*

---

## 3. Account Security Hardening — `REQUIRES_OWNER_VERIFICATION`

### A. Cloudflare Super Admin 2FA (CRITICAL ORDER)
Both Super Administrators currently report `two_factor_authentication_enabled: false` (`enforce_twofactor: false`).
1. **First:** `elmochilyas@gmail.com` enables 2FA in Cloudflare → **My Profile → Authentication**.
2. **Second:** `shazad1210@googlemail.com` enables 2FA in Cloudflare → **My Profile → Authentication**.
3. **Only after both are enrolled:** Enable **Enforce 2FA** under Account `0889c04a9fcad0ef9d87251dc786440b` → **Manage Account → Configurations → Security**. *(Enabling before both enrol will lock out the unenrolled admin.)*

### B. Coordinated Cloudflare + GoDaddy DNSSEC (Zero Email Impact When Followed Carefully)
Both zones (`entitytechnologiesltd.co.uk`, `entitytechnologiesltd.com`) are registered at **GoDaddy.com, LLC**.
1. In Cloudflare (**DNS → Settings → Enable DNSSEC**) for each zone, copy the generated **`DS` record** values (`Key tag`, `Algorithm`, `Digest type`, `Digest`).
2. In **GoDaddy DNS → DNSSEC**, paste the exact matching `DS` record values and save.
3. Wait for Cloudflare DNSSEC status to change from `Pending` → `Active` before touching any registrar nameservers.

### C. Safe 4-CA CAA Records (Protect Active Universal & Backup TLS)
Live TLS inspection proved **`entitytechnologiesltd.co.uk` uses Google Trust Services (`WE6`)** while **`entitytechnologiesltd.com` uses Let's Encrypt (`YE1`)**. Any CAA record set MUST allow Cloudflare's full Universal/Backup CA set on **both** zones so automatic renewals never fail:
```text
@   CAA  0 issue "pki.goog"
@   CAA  0 issue "letsencrypt.org"
@   CAA  0 issue "ssl.com"
@   CAA  0 issue "digicert.com"
@   CAA  0 issuewild "pki.goog"
@   CAA  0 issuewild "letsencrypt.org"
@   CAA  0 issuewild "ssl.com"
@   CAA  0 issuewild "digicert.com"
```

---

## 4. Local Platforms & Verified Business Facts — `REQUIRES_OWNER_VERIFICATION`
1. **Google Business Profile:** Create as a **Service-Area Business** (**hide `108 Solihull Lane, B28 9LX`** — registered office only, not a walk-in showroom), name `Entity Technologies Ltd`, phone `0121 314 1218`, website `https://www.entitytechnologiesltd.co.uk/`, complete Google verification.
2. **Bing Places & Apple Business Connect:** Import from verified GBP / check SAB eligibility.
3. **LinkedIn Company Page:** Create official page, then add URL in `/admin/settings` (`socialLinks`) so it populates `Organization.sameAs`.
4. **GA4 Admin Invite:** In standard desktop Chrome, add `Shazad1210@googlemail.com` as Administrator on GA4 Property `571461018` (`G-JWKG5PX0XM`).
5. **Privacy Policy Legal Sign-Off (`D78`):** Formally approve wording and 365-day enquiry retention period.
6. **Client Content Evidence (No Fabricated Claims):**
   - Review & approve draft `/birmingham-west-midlands` (in `/admin/entries`, currently `404`).
   - Provide verified accreditations / Paxton / Microsoft partner tiers (if held), 2–3 real completed installation briefs & original photos for `/case-studies`, and genuine customer review requests post-GBP launch.
   - Confirm optional `AI_TRAINING_CRAWLERS_DISALLOW` preference (`"false"` today; `"true"` blocks `GPTBot`, `ClaudeBot`, `Google-Extended` while keeping search citation crawlers open).
