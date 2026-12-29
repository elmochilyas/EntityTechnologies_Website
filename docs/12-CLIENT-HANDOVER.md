# Client inputs, release approval and handover

## Obtain on Day 1 (in parallel with implementation)
- [ ] Confirm legal company name, public domain, country/service areas, public address if appropriate, public email/phone and actual business hours. Do not infer UK operations solely from designs.
- [ ] Domain/DNS admin or delegated access; current mail/DNS record snapshot; owner approval for cutover. Company owns Cloudflare/GitHub/Resend resources.
- [ ] Named administrator identities and login provider/MFA preference; backup owner access.
- [ ] Approved real recipient email and sending domain, permission for DNS verification, test mailbox for smoke tests.
- [ ] Final company copy, approved service descriptions/FAQs, actual installations/credentials/claims; confirm proposed industries or omit.
- [ ] Real project photographs/rights or approved licensed alternatives; official vector logo if available.
- [ ] Actual offers, names, inclusions, prices/terms if any; approve proposed Secure Workplace/Cloud-Ready Business/Connected Office or leave drafts. No fake statistics. Approve structural counters or remove.
- [ ] Approved privacy wording/controller details, retention period, contact and deletion process, relevant jurisdiction and legal review where needed.
- [ ] Billing/hosting budget and approval process; no unapproved upgrades. Search Console/GBP access if applicable.

## Client operation guide (complete with real links after implementation)
1. Open protected admin route and sign in with approved identity. Never share credentials.
2. Pages → select page/section → edit fields or choose image → save draft → preview → publish. Public updates without developer deploy. If conflict, reload and compare; don't overwrite another edit.
3. Media → upload approved optimised image, add alt, confirm rights/approval, select in editor. Replace creates new asset; do not upload confidential material or archive used media.
4. Offers → add/edit draft → preview → publish/unpublish; set category, order and featured. Same record updates home and service pages. Confirm commercial terms before publishing.
5. Enquiries → list/details → reply through approved mailbox, update status. Accepted email is not delivery proof. If failed/unknown, check provider and retry only via documented safe process. Delete per retention; never export customer data casually.
6. SEO → edit page title/description, preview/publish; contact settings shared globally. Search Console crawling can take time; don't repeatedly submit unchanged sitemap or promise ranking.

## Handover package (implementation agent fills)
- Production URL, protected admin URL, staging URL, repo URL, exact deployed SHA and Worker version.
- Resource IDs and account owners (not secrets), deployment and restore commands, backup location/retention, migration history.
- Test evidence (build, browser, security, contact, SEO, actual performance), known limitations and deferred P1 list.
- Approved copy/asset register, privacy approval, real contact and offer approval, owner walkthrough evidence.
- Support responsibilities, monitoring, incident escalation, renewal/billing owner, data retention tasks, access removal/offboarding.

## Task 06 local verification state

- Local SSR metadata, canonical/OG/Twitter tags, JSON-LD, dynamic sitemap and environment-aware robots policy are implemented and browser-tested. The local sitemap/robots response is intentionally non-indexing; production must be rechecked with the approved HTTPS domain.
- The five public routes pass the local axe/browser matrix, JavaScript-disabled content checks and responsive overflow checks at 360/390/768/1024/1440. Manual authenticated admin review remains blocked until an owner-configured Cloudflare Access identity is available.
- Lighthouse mobile lab results, bundle/query review and known limitations are recorded in `docs/audits/task-06/`. They are not field or production metrics.
- Staging, real Access, real Turnstile/Resend, disposable backup/restore and owner content/legal sign-off remain required before D6-GATE or production release.

## Task 07 release-readiness checklist (canonical)

This is the single consolidated checklist for the remaining release dependencies. It records the owner action, affected gate and current evidence without putting credentials or unverified business facts in the repository.

## Task 15 live production launch & handover (27 December 2026)

### Live production URLs (verified 27 December 2026)
- **Primary Website (canonical):** `https://www.entitytechnologiesltd.co.uk/`
  - `/access-control`, `/cloud-solutions`, `/it-infrastructure`, `/contact`, `/privacy-policy`, `/sitemap.xml`, `/robots.txt`
- **Canonical 301 Redirects (preserving path & query string):**
  - `http://www.entitytechnologiesltd.co.uk`, `http://entitytechnologiesltd.co.uk`, `https://entitytechnologiesltd.co.uk`, `http://entitytechnologiesltd.com`, `https://entitytechnologiesltd.com`, `http://www.entitytechnologiesltd.com`, `https://www.entitytechnologiesltd.com` → `301 https://www.entitytechnologiesltd.co.uk/...`
- **Protected Administration Dashboard:** `https://www.entitytechnologiesltd.co.uk/admin` (Cloudflare Access SSO / Email OTP allowlist: `elmochilyas@gmail.com`, `Shazad1210@googlemail.com`; `workers.dev` disabled)
- **Production Worker Version:** `ad31aa8c-38cc-4860-8bc6-2253db2faaec` (`workersDev: false`, `previewUrls: false`; secrets `RATE_LIMIT_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`)
- **Resend Integration & Live Form (Tasks 17–18, updated 29 December 2026):** Scoped API key `Entity Technologies Production Website` (`Sending access`, `send.entitytechnologiesltd.co.uk` only) on owner-authorised `elmochilyas` team (`tyebliya.com` untouched). `MAIL_FROM = Entity Technologies <notifications@send.entitytechnologiesltd.co.uk>`, `ENQUIRY_RECIPIENT = Enquiry@entitytechnologiesltd.co.uk`. Live delivery verified (`01a2b77d-50fc-7443-bd91-a3672dd9604b` → `Delivered`, `Reply-To` verified, branded HTML + plain text); live production form submissions **ENABLED** (`CONTACT_SUBMISSIONS_ENABLED=true`, `CONTACT_PRIVACY_APPROVED=true`) with Cloudflare Turnstile explicit Step-2 rendering (`api.js?render=explicit`).
- **Branding, Favicons & Social:** Authentic Entity 3-bar slanted mark (`favicon.svg`, `favicon.ico`, `16/32/48/96` PNGs, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `entity-og-default.png` `1200×630`).
- **Database State (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`):** `5` pages, `51` sections (`47` populated, `4` disabled), `1` `public_company` setting (`+447999090222`), `0` offers, `0` media, `0` enquiries
- **Search Console Status:** Both Domain properties verified owners; sitemap `Success`; **4/5 pages indexed** (`/`, `/access-control`, `/cloud-solutions`, `/it-infrastructure` with valid Breadcrumbs); `/contact` and `/` re-crawl queued via Request Indexing.
- **GitHub Deploy Workflow:** `.github/workflows/deploy-production.yml` (`workflow_dispatch` on `main`, requires `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID` GitHub Secrets).

### Optional post-launch actions for owner
1. **Enable online contact form submissions (currently disabled; `01213141218` displayed publicly):**
   - Client creates a dedicated Free Resend account at `https://resend.com/signup`, adds/verifies `send.entitytechnologiesltd.co.uk`, generates a domain-scoped `RESEND_API_KEY`, confirms privacy/retention wording, then sets `RESEND_API_KEY` + `CONTACT_SUBMISSIONS_ENABLED=true` + `CONTACT_PRIVACY_APPROVED=true`. (Never reuse the shared `tyebliya` Resend key.)
2. **Enable GA4 analytics (currently disabled):**
   - In a standard Chrome browser session at `https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`, invite `Shazad1210@googlemail.com` as Administrator. After consent/privacy approval, enable `ANALYTICS_ENABLED=true`.
3. **Security hygiene:** Enable 2FA on both Cloudflare Super Administrator accounts (`elmochilyas@gmail.com` and `shazad1210@googlemail.com`).
4. **Business details:** Public telephone `01213141218` and public email `enquiry@entitytechnologiesltd.co.uk` are published in shared company settings. Future changes can be made centrally via `/admin/settings`. Address remains pending. Note that Cloudflare's optional RUM beacon (`static.cloudflareinsights.com`) is intentionally blocked by the strict CSP without affecting site functionality.

## Task 11 live private preview & handover checkpoint (updated 26 December 2026)

### Live verified private preview URLs (Cloudflare Access protected)
- **Homepage:** `https://entity-technologies-preview.entity-technologies.workers.dev/`
- **Access Control:** `https://entity-technologies-preview.entity-technologies.workers.dev/access-control`
- **Cloud Solutions:** `https://entity-technologies-preview.entity-technologies.workers.dev/cloud-solutions`
- **IT Infrastructure:** `https://entity-technologies-preview.entity-technologies.workers.dev/it-infrastructure`
- **Contact:** `https://entity-technologies-preview.entity-technologies.workers.dev/contact`
- **Administration Dashboard:** `https://entity-technologies-preview.entity-technologies.workers.dev/admin`
- **Cloudflare Access Login:** `https://proud-pond-c695.cloudflareaccess.com/cdn-cgi/access/login/entity-technologies-preview.entity-technologies.workers.dev` (Cloudflare SSO or Email One-Time PIN; allowed: `elmochilyas@gmail.com`, `Shazad1210@googlemail.com`)
- **Active Preview Version:** `c3e34172-fd88-4617-8bed-d9372d8b708d` (strict CSP, `noindex, nofollow`, contact submissions & analytics disabled, `previews_enabled: false`)

### Security & operational notes
- **2FA recommended immediately:** Both Cloudflare Super Administrator accounts (`elmochilyas@gmail.com` and `shazad1210@googlemail.com`) currently have 2FA disabled. Enable 2FA before production launch.
- **No paid fixed subscriptions:** `teams_free` ($0/mo, up to 50 users) and `r2_paid` ($0/mo base + PAYGO only above free allowances: 10 GB-mo, 1M Class A, 10M Class B) are active on `0889c04a9fcad0ef9d87251dc786440b`.
- **Minor CMS UX note:** After clicking **Save draft** in `/admin/pages/[slug]`, reload the page before immediately clicking **Publish page** or **Discard draft** so the client revision counter refreshes (CAS safely rejects stale revisions with HTTP `409`).
- **Remaining launch blockers (production NOT launched, DNS/NS NOT changed):**
  1. Dedicated client Free Resend account signup & `send.entitytechnologiesltd.co.uk` migration (Tyebliya key NOT reused).
  2. GA4 Administrator invite to `Shazad1210@googlemail.com` on Account `421859515` (session refresh in regular browser).
  3. Confirmed business address, company registration number, permanent phone, public email confirmation, privacy/retention approval, and GoDaddy Delegate Access.
  4. Final client approval to switch nameservers to Cloudflare (`harvey/natasha.ns.cloudflare.com` for `.co.uk`, `gail/max.ns.cloudflare.com` for `.com`), then create the production Access app on `www.entitytechnologiesltd.co.uk/admin*`, store production secrets, deploy production Worker, and submit GSC sitemap.

## Task 08 infrastructure checkpoint (historical baseline, updated 23 December 2026)

The full 12-column non-secret resource, DNS discovery, GA4, GSC, and integration inventory is [`docs/INFRASTRUCTURE.md`](INFRASTRUCTURE.md). Current confirmed client facts:

- **Display name:** Entity Technologies (no legal suffix or company registration number confirmed yet)
- **Market / locale / currency / timezone:** United Kingdom / `en-GB` / `GBP` / `Europe/London`
- **Account owner email:** `Shazad1210@googlemail.com`
- **Server-side enquiry recipient:** `Enquiry@entitytechnologiesltd.co.uk` (separate from the owner-approved public contact setting)
- **Public email:** `enquiry@entitytechnologiesltd.co.uk`
- **Public telephone:** `01213141218`
- **Domains discovered (GoDaddy + Microsoft 365 email):** `entitytechnologiesltd.co.uk` (proposed canonical `https://www.entitytechnologiesltd.co.uk`) and `entitytechnologiesltd.com` (proposed 301 redirect)
- **Missing client inputs:** business address, company registration number, privacy/retention approval, and GoDaddy Delegate Access.

Created and prepared on 23 December 2026:
- **GA4:** Account `Entity Technologies` (`421859515`), Property `571461018` (UK / `Europe/London` / GBP), Web Stream `16612719112`, Measurement ID `G-JWKG5PX0XM` (wired into `cloudflare.config.ts` production mode with `ANALYTICS_ENABLED=false`). Admin invite to `Shazad1210@googlemail.com` awaits Google session refresh in the browser pane.
- **Google Search Console (unverified Domain properties):**
  - `entitytechnologiesltd.co.uk`: `google-site-verification=YXHAERHomsQH1tNrTQpDLXTDtXBkFPlmG9CtfCJKkbQ`
  - `entitytechnologiesltd.com`: `google-site-verification=iS2tbTW6gEJO99RQl859EtQC4IK3C1YSE18J4fkcYmQ`
- **Resend:** Recommended dedicated sending subdomain `send.entitytechnologiesltd.co.uk` to protect root Microsoft 365 MX/SPF records. Client signup URL: `https://resend.com/signup`.
- **Cloudflare staging:** D1 `entity-technologies-staging-db` (`03d3a935-8374-4c04-a382-693f0ce11f23`), whole-host Access app/policy, and staging Turnstile widget (`0x4AAAAAAGyXcd-XNL6G3LLl`) are verified intact; R2 (`[10042]`) and Zero Trust Free checkouts still block deployment.
- **Cloudflare production:** `production` mode is configured in `cloudflare.config.ts`; dedicated account creation awaits interactive sign-in at `https://dash.cloudflare.com/login` (protected `accounts.google.com` origin).

The repository contains a disabled-by-default GA4 consent adapter. It cannot load on local, staging, admin or preview pages; production requires `ANALYTICS_ENABLED=true`, a valid approved `GA_MEASUREMENT_ID` and visitor acceptance.

| Item | Status | Responsible owner | Required action | Gate impact |
|---|---|---|---|---|
| Exact release candidate | Verified baseline `122adb6` (CI run `49771186307`) | Engineering | Verify exact-SHA CI after infrastructure config/doc push. Do not deploy an uncommitted tree. | D6-GATE / D7-01 |
| Confirmed business details | Partial | Client owner | Supply missing business address, company registration number, permanent phone, and confirm public contact email (do not expose `Enquiry@entitytechnologiesltd.co.uk` publicly without approval). | D7-01 / G4 |
| GoDaddy domain & DNS migration | Discovery complete / access needed | Client owner | Grant GoDaddy Delegate Access (Products & Domains) for `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com`; confirm proposed canonical `https://www.entitytechnologiesltd.co.uk`. Existing Microsoft 365 MX/SPF/DMARC records will be preserved unchanged. | D7-02 / INF-08 |
| Cloudflare staging account & billing | Partial / secure checkout required | Cloudflare account owner | Complete R2 and Zero Trust Free checkouts in personal account `92044a4372d323b58bc6578e6a308c0e` if hosted staging is approved. | D6-04 / D6-05 |
| Cloudflare production account | Blocked on interactive sign-in | Engineering + client owner | Sign in via Google in browser pane to create dedicated `Entity Technologies` account and invite `Shazad1210@googlemail.com` (or client creates account & invites engineering). Client completes any R2/Zero Trust billing confirmation. | D7-02 / INF-13 |
| Administrator identity and recovery owner | Staging configured; production pending | Client owner | Confirm MFA/recovery owner for `Shazad1210@googlemail.com` and approve production Access policy. | D4-GATE / D6-05 / D7-03 |
| Turnstile and contact privacy approval | Blocked | Client/privacy owner | Approve privacy notice/controller/retention/deletion position and production Turnstile creation inside client-owned Cloudflare account. | D6-05 / D7-01 / D7-03 |
| Resend sender, recipient and test mailbox | Plan prepared / signup pending | Client/mail owner | Sign up at `https://resend.com/signup`, verify `send.entitytechnologiesltd.co.uk` DNS records (preserving root Microsoft 365 email), invite engineering, and approve one synthetic enquiry test to `Enquiry@entitytechnologiesltd.co.uk`. | D6-05 / D7-03 |
| GA4 property & admin access | Created (`G-JWKG5PX0XM`) / invite pending | Engineering + client owner | Refresh Google session in browser pane to send Administrator invite to `Shazad1210@googlemail.com` on Account `421859515`. Keep `ANALYTICS_ENABLED=false` until privacy/consent sign-off. | INF-11 / P1-04 |
| Search Console verification | Properties added / DNS TXT pending | Client owner + engineering | Add both captured `google-site-verification=...` TXT records to GoDaddy (or Cloudflare after DNS migration), verify ownership, then add `Shazad1210@googlemail.com` as Owner. Do not submit sitemaps before launch. | D7-04 / INF-12 |
| Public copy, claims, media rights and offers | Blocked | Client/content owner | Approve copy, FAQs, claims, photographs/rights/alt text and commercial terms, or explicitly acknowledge omitted optional sections. | D7-01 / G4 |
| D1/R2 backup and restoration | Staging D1 ready; R2 pending | Client/Cloudflare owner | Confirm D1 backup/Time Travel capability, R2 object recovery strategy and a disposable restoration exercise after R2 enablement. | D6-05 / D7-01 / D7-02 |
| Production deployment and DNS approval | Blocked | Client/Cloudflare owner | Approve exact SHA, migration window, Worker deployment, canonical HTTPS host and alternate-origin protections. | D7-02 / D7-03 |
| Client walkthrough and operational ownership | Pending production | Client owner + engineering | Complete the Pages, Media, Offers, Enquiries, SEO and Company settings walkthrough; confirm support, billing, renewals, retention and incident ownership. | D7-05 / G7 |

## Task 07 Stage 07A evidence

- Candidate `177f902` is a committed, locally verified and GitHub-CI-verified release candidate. `npm ci` passed locally after stopping only the workspace preview process that held the Windows LightningCSS binary; local host Node `24.20.0` is below the pinned `cf` package's `24.22.0` minimum for that major line, while CI uses the exact `.nvmrc` baseline Node `22.23.4`.
- Actual local checks: `npm run check` (0 errors, 0 warnings, 14 hints), `npm run lint`, `npm test` (28/28), `npm run build`, `npm run seed:local`, route/auth smoke, `npm audit` (0 low, 5 moderate, 0 high, 0 critical) and `npm run test:e2e -- --workers=4 --timeout=60000` (126 passed, 4 intentional skips across 130 tests and five viewport projects).
- Exact GitHub Actions evidence: run `49644633590` for commit `177f902` passed checkout, Node `22.23.4`, `npm ci`, Cloudflare type generation, check, lint, unit tests, production build, high/critical audit gate, Chromium/WebKit installation, isolated local D1 seed, local Worker smoke for all public routes plus unauthorised `/admin` and `/api/admin/offers`, and the full E2E suite. Runs `49641199476` and `49642094670` failed only on workflow defects discovered and corrected before the passing runs; they are retained as audit history, alongside the passing intermediate run `49643225700`.
- Dependency audit: the former low `esbuild` advisory was removed by upgrading dev-only `tsx` to `4.23.16`; five moderate advisories remain upstream in the Astro 7 `svgo`/`css-select`/`css-what` build-time chain. The available automatic fix is a breaking Astro 5 downgrade, so `npm audit fix --force` was not used; CI fails on high or critical advisories.
- The full E2E rerun caught and corrected the Home commitments grid overflow at 200% text zoom; the focused mobile test and the complete suite pass on `fdd3d45`. This is the only code change after the Task 06 implementation commit and does not materially change the Lighthouse path measured in `fcde1f7`.
- Lighthouse evidence remains local lab data, not production field data. The five-route measurements, LCP/CLS/TBT, transfer and query review remain in [`docs/audits/task-06/performance-report.md`](audits/task-06/performance-report.md); Worker CPU, staging latency, R2 transfer, real Turnstile and Resend behaviour remain unmeasured.

### Intentional Playwright skips

The same mobile-only text-zoom test is declared once and intentionally skipped in the non-mobile projects. It is not removed to inflate the count.

| Project | Test | Associated functionality | Launch requirement | Verification / environment |
|---|---|---|---|---|
| `desktop` | `tests/e2e/no-js.spec.ts:26` | Home at 200% text zoom with reduced motion | No separate run; duplicate of the mobile representative | Mobile project passes on `177f902`; no credentials required. |
| `tablet` | `tests/e2e/no-js.spec.ts:26` | Home at 200% text zoom with reduced motion | No separate run; duplicate of the mobile representative | Mobile project passes on `177f902`; no credentials required. |
| `tablet-small` | `tests/e2e/no-js.spec.ts:26` | Home at 200% text zoom with reduced motion | No separate run; duplicate of the mobile representative | Mobile project passes on `177f902`; no credentials required. |
| `mobile-small` | `tests/e2e/no-js.spec.ts:26` | Home at 200% text zoom with reduced motion | No separate run; duplicate of the mobile representative | Mobile project passes on `177f902`; no credentials required. |

### Recovery and rollback status

- Application rollback is documented conceptually in `docs/10-DEPLOYMENT.md` but has no remote Worker version to exercise.
- Migration history is additive and locally reproducible through `npm run seed:local`; no production database exists in the available authorization scope, so no remote export, Time Travel restore or disposable remote restore was claimed.
- R2 keys are immutable in the application, but no remote bucket inventory or recoverable object backup exists yet. D1 metadata alone would not constitute an R2 backup.
- DNS, credential/access incident, content rollback and database reconciliation procedures remain owner-approved staging/production work, not local release evidence.

## Environment status at Stage 07A

| Environment | Deployment / URL | Worker, database and media state | Authentication / provider state |
|---|---|---|---|
| Local | Local preview only at `http://127.0.0.1:8787` | Worker `entity-technologies-website`; disposable local D1 `entity-local`; disposable local R2 `entity-local-media`; migrations and approved local seed applied | Local/test configuration only; admin test identity exists only in explicit local/test service paths; public collection remains disabled without approved settings. |
| Staging | Configured and dry-run built; not deployed; intended URL `https://entity-technologies-staging.elmochilyas.workers.dev` | Worker `entity-technologies-staging` configured; D1 `entity-technologies-staging-db` (`03d3a935-8374-4c04-a382-693f0ce11f23`) migrated/seeded; R2 pending | Access app `332df7df-9b15-4394-8d36-e27dca80c61f` and owner-only policy are configured. Issuer and audience are captured in `cloudflare.config.ts`; plan activation, Worker version and authorised browser session remain pending. Contact collection and analytics are disabled. |
| Production | Not configured or deployed | No production Worker version, migration state, D1/R2 identifiers or backup evidence available | No production Access, Turnstile, Resend, privacy release or canonical domain verified. |
| GitHub / CI | Synchronised and exact-SHA CI verified | Task 08 configuration commit `d9eb3addacac3a420155b5260588c0c9cbd43ef3` passed run `49766818226`; the current documentation tracker refresh has its own push-triggered CI run. Workflow is `.github/workflows/ci.yml` and contains no deployment step. | GitHub is complete for the configuration baseline. Cloudflare staging/production, provider and owner-approval gates remain separate and pending. |

## UK privacy & data collection inventory (draft — pending owner / legal approval)

> Do **not** publish this wording as approved legal advice. The client/controller must review retention periods, lawful basis, controller address/company number, and UK GDPR obligations before setting `CONTACT_PRIVACY_APPROVED=true`.

| Data category | Source / purpose | Storage location | Access | External processor | Proposed retention / deletion |
|---|---|---|---|---|---|
| Contact enquiries (name, company, email, optional phone, location, selected services/offer, message) | Responding to B2B enquiries submitted via `/contact` | Cloudflare D1 `enquiries` table | Authenticated admins via `/admin/enquiries` (Cloudflare Access JWT + allowlist) | Resend (email delivery to `Enquiry@entitytechnologiesltd.co.uk`); Cloudflare Turnstile (spam check) | Pending owner approval (delete manually via `/admin/enquiries/[id]`) |
| Rate-limit hash buckets | Preventing form abuse (`HMAC-SHA256` with server secret; no raw IP stored) | Cloudflare D1 `contact_rate_limits` | Server runtime only | Cloudflare | Short automatic expiry |
| Optional analytics (aggregate page views & non-PII funnel flags) | Understanding page & CTA usefulness (`ANALYTICS_ENABLED=false` until approved) | Google Analytics 4 (`G-JWKG5PX0XM`) | Authorised GA4 admins only | Google (`anonymize_ip: true`, Google signals disabled, explicit consent required) | Governed by GA4 property retention setting after approval |
| CMS audit history (actor email, action, entity ID, revision, timestamp) | Operational traceability of page/offer/media/settings changes | Cloudflare D1 `audit_logs` | Authenticated admins via `/admin` | Cloudflare | Operational lifecycle (no enquiry PII stored in audit logs) |

## Release approval
Current release decision: **D1 and Access configuration prepared; GitHub exact-SHA CI verified; protected staging deployment blocked by R2 and Zero Trust billing activation.** Owner signs off on public content, real contact/notification, access security, domain changes, analytics/privacy and budget. Developer confirms G1–G7 and INF-GATE. If missing actual contact recipient, domain approval, privacy notice or verified client-owned production identity, production release is blocked, but local/staging preparation continues. Optional unapproved stats/offers/industries can be omitted with explicit owner acknowledgement; do not claim a live staging deployment, analytics activation or client approval.
