# Remaining Client Actions — Entity Technologies Ltd

**Prepared for:** Mohammed Shahzad (Director, `ENTITY TECHNOLOGIES LTD`, Company No. `17415524`)  
**Date:** 31 December 2026  
**Note:** Everything that could be implemented, migrated, security-patched (`npm audit` = `0 vulnerabilities`), deployed via green GitHub Actions CI (`52920149734` / `52921797574`, Worker **`03c391b7-d6f4-4994-bea2-18e72bcb5aa6`**), verified and configured autonomously is live. The items below require **owner authentication, physical verification, or business facts** that must not be invented.

---

## Priority 1 — Immediate (5–20 Minutes Total)

1. **Import site into Bing Webmaster Tools (~60 seconds):**
   - Open `https://www.bing.com/webmasters` in your browser, click **Sign In → Google**, then click **Import from Google Search Console** and select `entitytechnologiesltd.co.uk`.
   - *(Automated Google OAuth sign-in is blocked for safety; IndexNow HTTP `202` is already live and submitting all 22 URLs automatically!)*
2. **Create & Verify Google Business Profile (Service-Area Business):**
   - Use legal name **Entity Technologies Ltd**, phone **`0121 314 1218`**, website **`https://www.entitytechnologiesltd.co.uk/`**.
   - **Important:** Select **Service-Area Business** and **hide the street address (`108 Solihull Lane, B28 9LX`)** since it is a registered office, not a walk-in showroom.
   - Select verified service areas, accurate categories (Security System Installation Service / Computer Support & Services as appropriate), and complete Google's verification prompt.
3. **Add `Shazad1210@googlemail.com` as GA4 Admin (standard Chrome):**
   - In GA4 Property `571461018` (`G-JWKG5PX0XM`) → **Admin → Property access management**, add `Shazad1210@googlemail.com` as Administrator.
   - *(Optional)* Retry **Request indexing** for `/` in GSC if Google's transient error/reCAPTCHA cleared (note: `/` is already indexed on Google as of `29 Dec 2026`).
4. **Create Official LinkedIn Company Page:**
   - Name: `Entity Technologies Ltd`, website: `https://www.entitytechnologiesltd.co.uk/`, telephone: `0121 314 1218`, summary aligned with `/about`.
   - Once live, add the URL in `/admin/settings` (`socialLinks`) so it feeds `Organization.sameAs` schema automatically.

---

## Priority 2 — Next 30 Days (Unlocks Higher Rankings & E-E-A-T)

5. **Confirm Regional Service Area & Approve Draft `/birmingham-west-midlands`:**
   - Review the draft page in `/admin/entries` (`birmingham-west-midlands`, currently `404` publicly) and confirm which Midlands areas Entity genuinely serves before clicking **Publish & notify IndexNow**.
6. **Supply Verified Accreditations, Partner Tiers & Hardware Brands:**
   - Confirm in writing whether Entity holds any active credentials (e.g. Paxton installer tier, Microsoft Partner/CSP status, NSI/SSAIB, ISO, Cyber Essentials, SafeContractor/CHAS, DBS checks for schools, Public Liability Insurance). Nothing unverified is currently claimed on the live site.
7. **Provide 2–3 Real Completed Projects & Original Photos for `/case-studies`:**
   - Replace the saved draft template (`template-commercial-access-and-network-installation`) with genuine installation facts, client sector, rough area, systems fitted, and rights-cleared photos (no faces/confidential screens/number plates). Publishing automatically activates `/case-studies` in the sitemap!
8. **Review 2 Draft Guides & Optional Indicative Pricing:**
   - Review `/admin/entries` drafts *Key Fobs, Access Cards vs Mobile Credentials* and *Interactive Displays: Meeting Rooms vs Classrooms*. Publish when ready.
9. **Import Bing Places & Check Apple Business Connect:**
   - Immediately after GBP verification, import into **Bing Places** and check **Apple Business Connect** eligibility.

---

## Priority 3 — Optional Policy Decisions

10. **AI Training Crawler Preference (`AI_TRAINING_CRAWLERS_DISALLOW`):**
    - Search/citation bots (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Applebot`) are explicitly **Allowed**.
    - Training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) are currently allowed (`AI_TRAINING_CRAWLERS_DISALLOW = "false"`). Confirm if you want them set to `"true"` in `cloudflare.config.ts` to disallow model training while keeping AI search citations open.
11. **GA4 Internal Traffic Filter:**
    - Share any static office IP address(es) if you want internal visits excluded from GA4 reports.
12. **DNSSEC & CAA Records:**
    - Schedule a brief Cloudflare DNS hygiene update to enable DNSSEC and add CAA records on both `.co.uk` and `.com` zones (zero email impact).
13. **Genuine Review Collection & Approved Directory Listings:**
    - Once GBP is live, send the drafted review request in `CONTENT_AND_BACKLINK_ROADMAP.md` to satisfied clients and approve free listings (Paxton directory if eligible, Yell, Trustpilot, Birmingham Chamber if joined).
14. **Account Security & Maintenance Limitations:**
    - Enable **Cloudflare Super Admin 2FA** (currently `two_factor_authentication_enabled: false` per `D78`).
    - Complete formal client legal sign-off on Privacy Policy wording and 365-day enquiry retention (`D78`).
    - Keep the `"ws": "^8.23.4"` override in `package.json` until Cloudflare updates upstream `ws` pins in `@cloudflare/vite-plugin` and `miniflare`.
    - Pre-upload EXIF sanitisation remains required for R2 media uploads (`D34`).
