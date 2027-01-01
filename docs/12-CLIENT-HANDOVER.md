# Entity Technologies Ltd. — Client Handover & Operations Guide

**Updated:** 30 December 2026 (UTC)  
**Status:** **LIVE & OPERATIONAL** on `https://www.entitytechnologiesltd.co.uk`  
*(No secret values, API keys, tokens, or passwords are stored in this document.)*

---

## 1. Live URLs & Canonical Redirects

| Purpose | URL |
|---|---|
| **Homepage (canonical)** | `https://www.entitytechnologiesltd.co.uk/` |
| **Access Control & CCTV** | `https://www.entitytechnologiesltd.co.uk/access-control` |
| **Cloud Solutions & Microsoft 365** | `https://www.entitytechnologiesltd.co.uk/cloud-solutions` |
| **IT Infrastructure & Interactive Screens** | `https://www.entitytechnologiesltd.co.uk/it-infrastructure` |
| **Contact & Request a Quotation** | `https://www.entitytechnologiesltd.co.uk/contact` |
| **Privacy Policy** | `https://www.entitytechnologiesltd.co.uk/privacy-policy` |
| **Sitemap (XML)** | `https://www.entitytechnologiesltd.co.uk/sitemap.xml` |
| **Robots Policy** | `https://www.entitytechnologiesltd.co.uk/robots.txt` |
| **Web App Manifest** | `https://www.entitytechnologiesltd.co.uk/site.webmanifest` |
| **Protected Admin CMS** | `https://www.entitytechnologiesltd.co.uk/admin` |
| **GitHub Repository** | `https://github.com/elmochilyas/EntityTechnologies_Website` |

### Canonical 301 Redirects (all preserve path & query string)
All alternate host and protocol variations redirect permanently (`301`) to `https://www.entitytechnologiesltd.co.uk`:
- `http://entitytechnologiesltd.co.uk/*`
- `https://entitytechnologiesltd.co.uk/*`
- `http://www.entitytechnologiesltd.co.uk/*`
- `http://entitytechnologiesltd.com/*`
- `https://entitytechnologiesltd.com/*`
- `http://www.entitytechnologiesltd.com/*`
- `https://www.entitytechnologiesltd.com/*`

Alternate Cloudflare `workers.dev` and preview URLs are disabled (`404`).

---

## 2. Signing In & Editing Page Content

1. Open `https://www.entitytechnologiesltd.co.uk/admin`.
2. Sign in via **Cloudflare Access** (Cloudflare SSO or Email One-Time PIN). Authorised administrators:
   - `Shazad1210@googlemail.com`
   - `elmochilyas@gmail.com`
3. Select **Pages** → choose a page (`Home`, `Access Control`, `Cloud Solutions`, `IT Infrastructure`, or `Contact`).
4. Select any section from the left-hand list to edit plain-text headings, descriptions, bullets, FAQs, CTA labels, or images. Character counters update live as you type.
5. Click **Save draft** (public visitors never see unpublished draft changes).
6. Click **Preview saved draft** to inspect how the draft will render before going live.
7. Click **Publish page** to update the live website immediately (no developer deployment required), or **Discard draft** to revert to the currently published version.
8. **Revision conflict protection:** Every save, publish, and discard checks the page revision number. If two people edit the same page at once, a stale save is safely rejected (`409 Conflict`) — reload the page and review before saving again.

### Editing SEO & Social Metadata
- Open **Search visibility** (`/admin/seo?slug=<page>`), edit the SEO title, meta description, indexability toggle, or optional social sharing image.
- The approximate search-result preview updates live as you type.
- Click **Save SEO draft**, then **Publish page** to publish.

### Editing Shared Company Details
- Open **Company information** (`/admin/settings`) to update display name, description, public telephone (`01213141218`), public email (`enquiry@entitytechnologiesltd.co.uk`), service areas (`United Kingdom`), opening hours, postal address, or social links.
- Updates propagate automatically to the Footer, Contact sidebar, and JSON-LD structured data across all pages.
- *Do not enter the private server-side enquiry recipient (`Enquiry@entitytechnologiesltd.co.uk`) unless you intend to display it publicly.*

---

## 3. Managing Pictures (Private R2 Media Library)

1. Open **Media** (`/admin/media`).
2. Upload an optimised image (JPEG, PNG, or WebP). Files are stored privately in Cloudflare R2 (`entity-technologies-production-media`) with direct public bucket access (`r2.dev`) disabled.
3. Add accurate alternative text, confirm rights/ownership approval, and mark the image **Approved**.
4. Open any page section, offer, or SEO editor and click **Choose from media library** to select an approved image.
5. Public pages serve approved, referenced images via the Worker (`/media/<id>`) with immutable caching. Draft, unreferenced, or archived images return `404` publicly.
6. To replace an image, upload and approve a new asset and update the reference. Assets currently referenced by published content are protected from archival.

---

## 4. Publishing & Managing Offers

1. Open **Offers** (`/admin/offers`).
2. Click **New offer**, select its category (`Access Control`, `Cloud Solutions`, or `IT Infrastructure`), display order, and whether it is **Featured**.
3. Save as a draft, preview, then click **Publish** (or **Unpublish** / **Archive** to remove it from public pages).
4. Published offers appear automatically on both the Homepage and their matching service page. Historical enquiries keep a snapshot of the offer name so past records are never altered.

---

## 5. Managing Enquiries & Email Notifications

- Live form submissions are **enabled** on `/contact` with Cloudflare Turnstile verification, D1 rate limiting (`5` per 10 minutes per hashed IP, `100`/day global cap), honeypot filtering, same-origin checks, and duplicate-submission idempotency.
- Every valid enquiry is stored durably in Cloudflare D1 (`enquiries`) **before** Resend attempts notification delivery.
- Notification emails are sent via Resend to **`Enquiry@entitytechnologiesltd.co.uk`** from **`Entity Technologies <notifications@send.entitytechnologiesltd.co.uk>`** with **`Reply-To`** set to the customer's submitted email address.
- **Admin inbox:** Open **Enquiries** (`/admin/enquiries`) to filter, view details, update status (`New`, `In progress`, `Resolved`, `Archived`), or delete records.
- **Failed / pending notification retries:** If an enquiry displays `failed` or `pending`, check the Resend dashboard first, then open the enquiry detail page and click **Retry notification**. Once marked `accepted`, the Retry button is hidden automatically to prevent duplicate emails. Note: `accepted` means Resend accepted the message; check Resend logs for final mailbox delivery status.
- **Retention:** Enquiries marked `resolved` or `archived` are automatically purged **365 days** after submission. Unresolved enquiries remain until handled. To delete an enquiry immediately (e.g., on customer request), open `/admin/enquiries/[id]` and click **Delete record**.

---

## 6. Analytics & Search Console

- **Google Analytics 4:** Property `Entity Technologies` (`571461018`), Account `421859515`, Measurement ID **`G-JWKG5PX0XM`**, UK / `Europe/London` / `GBP`.
  - Dashboard: `https://analytics.google.com/analytics/web/#/a421859515p571461018/realtime/overview`
  - Strictly **opt-in**: zero GA4 scripts load and zero cookies are set until a visitor clicks **Accept analytics**.
  - Visitors can reopen or change their choice at any time via **Privacy choices** in the footer.
  - Admin routes (`/admin*`) are excluded; Google signals and ad personalisation are disabled; zero PII (names, emails, phones, messages) is sent.
  - Events tracked and verified live: `page_view`, `service_cta_click`, `contact_cta_click`, `offer_enquiry_click`, `phone_click`, `email_click`, `contact_page_viewed`, `enquiry_started`, `enquiry_service_selected`, `enquiry_step_1_completed`, `enquiry_step_2_reached`, `enquiry_submission_attempted`, `enquiry_created`, `enquiry_submission_failed`.
  - Both `contact_page_viewed` (ordered DOM fallback + deduplicated listener) and `?ga_debug=1` (`ep.debug_mode=true` on `g/collect` beacons) are verified live in production (`28be776`).
  - Cloudflare's automatic edge RUM beacon (`static.cloudflareinsights.com/beacon.min.js`) is disabled on `entitytechnologiesltd.co.uk` via a zone Configuration Rule (`http_config_settings` ruleset `2ed238ef17cd40b1a7c213f8cc7b8300`, rule `b7b857613d7a4c7f9fc48513d955d169`, `disable_rum: true`), preserving strict CSP with zero console errors.
- **Google Search Console:** Domain properties `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` (both verified with `Shazad1210@googlemail.com` as Owner).
  - Sitemap submitted: `https://www.entitytechnologiesltd.co.uk/sitemap.xml` (**Success**, `5` discovered pages, last read 30 Dec 2026). All **5/5 principal URLs confirmed Indexed** via live URL Inspection on 30 Dec 2026 with matching Google-selected canonicals (`URL inspectée`).

---

## 7. Service Ownership & Hosting Costs

| Service | Resource / Account | Plan & Typical Cost |
|---|---|---|
| **Cloudflare Workers** | `entity-technologies-website` (Account `0889c04a9fcad0ef9d87251dc786440b`) | Workers Free (`$0/mo`, 100k req/day) |
| **Cloudflare D1** | `entity-technologies-production-db` (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`) | D1 Free (`$0/mo`, 5 GB, 5M reads/day) |
| **Cloudflare R2** | `entity-technologies-production-media` (`WEUR`, private) | R2 PAYGO (`$0/mo` base; free up to 10 GB-mo / 1M Class A / 10M Class B; zero egress) |
| **Cloudflare Zero Trust Access** | Org `proud-pond-c695.cloudflareaccess.com`, Prod App `d3c22d43-db4a-4dd9-9575-9dbe8cfbddb0` | Teams Free (`$0/mo`, up to 50 users) |
| **Cloudflare Turnstile** | `Entity Technologies Production` (`0x4AAAAAAG-Gqvh0mGJJlfsW`) | Free (`$0/mo`) |
| **Cloudflare DNS Zones** | `entitytechnologiesltd.co.uk` (`3372fdaa...`) & `entitytechnologiesltd.com` (`1f3b4661...`) | Free Website (`$0/mo`); Microsoft 365 email DNS preserved DNS-only |
| **Resend (Outbound Email)** | `send.entitytechnologiesltd.co.uk` (`eu-west-1`) on owner-authorised `elmochilyas` team | Free (`$0/mo`, 3,000/mo, 100/day) |
| **Google Analytics 4 & GSC** | `G-JWKG5PX0XM` / `sc-domain:entitytechnologiesltd.co.uk` | Free (`$0/mo`) |
| **Domains (GoDaddy)** | `entitytechnologiesltd.co.uk` & `.com` (exp. 23 Aug 2029) | Standard registrar renewal paid by client |

*All unrelated projects (`tyebliya-web`, `Peri Peri Grill`, `periperi.ma`) remain strictly isolated and untouched.*

---

## 8. Maintenance & Deployment Workflow

1. All code changes are committed to `main` in `elmochilyas/EntityTechnologies_Website`.
2. **GitHub Actions CI** (`.github/workflows/ci.yml`) runs automatically on every push/PR: `npm ci`, env validation, Cloudflare typegen, `astro check`, ESLint, Vitest unit tests, production build, dependency audit (`high`/`critical`), isolated D1 seed, Worker smoke test, and full Chromium/WebKit Playwright E2E suite.
3. **CI-Gated Automatic Production Deployment** (`.github/workflows/deploy-production.yml`):
   - Triggers automatically (`workflow_run`) when **CI** succeeds on a same-repository push to `main`, deploying the exact verified `head_sha` via `cf deploy --mode prod --no-provision` using scoped GitHub Environment secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
   - Documentation-only commits touching only `docs/**` or `TASKS.md` pass CI and cleanly skip redundant Worker re-deployment (`skip_deploy=true`).
   - Manual deployment and rollback triggers remain available anytime via **Actions → Deploy Production → Run workflow** (`workflow_dispatch`, type `DEPLOY`).
4. Run post-deploy checks anytime:
   ```bash
   npm run test:hosted -- --origin https://www.entitytechnologiesltd.co.uk --mode production
   ```
5. Content edits made inside `/admin` never require a deployment.

---

## 9. Backup & Recovery Procedures

- **Database rollback (Cloudflare D1 Time Travel):**
  1. Capture current bookmark before any manual DB change:
     ```bash
     CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf d1 time-travel get-bookmark 94c97ca3-96bc-4851-be4b-1ad9370ad0e5
     ```
  2. Restore to a verified bookmark:
     ```bash
     CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf d1 time-travel restore 94c97ca3-96bc-4851-be4b-1ad9370ad0e5 --bookmark <bookmark>
     ```
  3. Latest verified clean production bookmark (30 Dec 2026 final acceptance): `00000253-00000032-00005151-854e2e4dff5448c936300bf724876780`.
- **Application rollback (Cloudflare Worker versions):**
  - List recent versions with `npx --no-install cf workers versions list --worker entity-technologies-website` (with `CLOUDFLARE_ACCOUNT_ID` set).
  - Roll back immediately via the Cloudflare Dashboard (**Workers & Pages → entity-technologies-website → Deployments → Rollback**) or `cf workers deployments create`.
  - Current live version (commit `28be776`): `cae644e6-29c4-40bb-ba4a-218dd00cb5d8` (deployment `a7ba02ad-79d7-4edf-8db3-5784de83b051`); previous verified rollback version: `660dcdc7-4b78-4c3a-8129-83f3794177d5`.
- **Email DNS protection:** Never enable Cloudflare proxy (orange cloud) on `MX`, SPF `TXT`, `_dmarc`, `MS=3968417`, `autodiscover`, `enterpriseenrollment`, `enterpriseregistration`, or Resend `send.` records.

---

## 10. Remaining Client-Dependent Actions

These items require interactive account authentication, mailbox ownership, or client-side business/legal confirmation and cannot be completed automatically:

1. **GA4 Administrator invitation:** In a standard signed-in Google Chrome session at `https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`, open **Property access management** to verify/send the **Administrator** invitation for `Shazad1210@googlemail.com` (the embedded browser pane receives HTTP `401` on `analyticssuitefrontend-pa.clients6.google.com`). *Note: `enquiry_created` is already registered and enabled as a Key Event (`Événements clés`, 4/4).*
2. **Microsoft 365 visual mailbox confirmation:** Confirm receipt of the synthetic test email (`New website enquiry — Access Control & CCTV — 30336067-eba5-4dda-99e1-f75956f4220b`, Resend ID `01a2c86b-f87a-7802-a9e2-3a5770c1eaca`, status `delivered`) in the `Enquiry@entitytechnologiesltd.co.uk` mailbox (and delete it afterwards).
3. **Cloudflare 2FA:** Enable Two-Factor Authentication on both Cloudflare Super Administrator accounts (`Shazad1210@googlemail.com` and `elmochilyas@gmail.com`) — both currently report `two_factor_authentication_enabled: false`.
4. **Formal privacy/legal sign-off & optional business details:** While live contact activation was operationally authorised by the owner (`a9e376d`), formally confirm legal sign-off on the published Privacy Policy wording and 365-day enquiry retention period. Optionally add postal business address, company registration number, and opening hours via `/admin/settings` if desired.
5. **Optional future Resend isolation:** Resend currently operates cleanly on the owner-authorised `elmochilyas` Free team (`send.entitytechnologiesltd.co.uk`). Migrate to a standalone client-owned Resend account only if strict single-organisation billing separation is later required.
6. **Optional image licensing review:** Confirm continued use of manufacturer product photography (Paxton) and attribution preferences for the CC BY-SA 4.0 magnetic lock photo on `/access-control`.
7. **Core Web Vitals & Search Console monitoring:** All 5 principal URLs are already indexed with matching canonicals. Continue periodic Search Console monitoring as 90-day CrUX Core Web Vitals data accumulates (currently insufficient traffic data for Mobile/Desktop).

---

## 11. Feature & Integration Status Matrix (30 December 2026 — Final Acceptance Closure)

| Area | Feature / Integration | Status | Verified Evidence / Exact Reason |
|---|---|---|---|
| **Contact system** | Public form enabled, Turnstile human flow, D1 persistence, admin dashboard visibility, status update, Resend delivery (`delivered`), duplicate replay protection (`422 TURNSTILE_FAILED` + `UNIQUE(submission_key)`), live Retry notification UI with Resend `Idempotency-Key`, synthetic record cleanup | **COMPLETE** | Live submission `30336067-eba5-4dda-99e1-f75956f4220b` (`submission_key` `286eff91-331a-4627-84dd-af5f5c9594ad`); Resend `01a2c86b-f87a-7802-a9e2-3a5770c1eaca` (`delivered` to `Enquiry@entitytechnologiesltd.co.uk`); replay `422 TURNSTILE_FAILED`; retry `attempts: 1 → 2` returned same Resend ID (zero duplicate email); deleted cleanly (`0` enquiries, `0` `contact_rate_limits` left) |
| **Contact system** | Microsoft 365 visual inbox confirmation (`Enquiry@entitytechnologiesltd.co.uk`) | **BLOCKED** | `outlook.office.com/mail` redirects to `login.microsoftonline.com` (client-held mailbox credentials; not accessible to agent) |
| **Contact system** | Formal client legal sign-off on Privacy Policy wording & 365-day retention period | **BLOCKED** | Operational enablement was owner-authorised in `a9e376d` (`CONTACT_SUBMISSIONS_ENABLED=true`, `CONTACT_PRIVACY_APPROVED=true`), while formal client legal review/sign-off remains pending confirmation |
| **Analytics** | GA4 consent reject/accept, `/admin` exclusion (`0` requests), zero PII, `page_view`, `contact_page_viewed`, `enquiry_service_selected`, `enquiry_created`, `?ga_debug=1`, Realtime (`enquiry_created: 1`), DebugView (`10` events), `enquiry_created` registered as Key Event (`Événements clés` 4/4), Cloudflare `disable_rum` rule (zero CSP errors) | **COMPLETE** | Verified live 30 Dec 2026 on `https://www.entitytechnologiesltd.co.uk` and inside GA4 Property `571461018` (`G-JWKG5PX0XM`) |
| **Analytics** | GA4 `Shazad1210@googlemail.com` Administrator invite verification/creation | **BLOCKED** | Google `analyticssuitefrontend-pa.clients6.google.com` access-management endpoint returns HTTP `401` in embedded browser; must be checked/invited from a standard signed-in Chrome tab |
| **SEO & GEO** | SSR metadata, canonical URLs, JSON-LD (`Organization` consistent across all 5 pages), OG/Twitter (`/brand/entity-og-default.png`), 11 icons/manifest assets (`200`), `/sitemap.xml`, `/robots.txt`, 7 canonical `301` redirects, GSC sitemap (`Success`, `5` pages, read 30 Dec 2026), live URL Inspection (**5/5 principal URLs Indexed** with matching canonicals `URL inspectée`) | **COMPLETE** | Verified live 30 Dec 2026 via HTTP checks, `test:hosted` `31/31`, and authenticated GSC `sc-domain:entitytechnologiesltd.co.uk` (plus `.com` verified) |
| **SEO & GEO** | Core Web Vitals CrUX field report & lagged Pages summary batch report | **PENDING EXTERNAL PROCESSING** | Newly launched site; CrUX reports insufficient 90-day usage data (updated 29 Dec 2026) and Pages summary batch report lags live URL Inspection (`25 Dec 2026`) |
| **CMS functionality** | Live authenticated `/admin` acceptance: GA4 exclusion, media upload/approve/draft-404/unreferenced-404/archive (`887dd28c-134d-41fa-afcc-6ab38b4acd75`), enquiries view/status/retry/delete, offers draft/isolation/edit/archive (`368c0001-8a32-41c6-b496-7f5f845bc69a`), page/section edit/preview/draft isolation/discard/publish (`/admin/pages/contact`), two-tab `409` revision conflict, SEO live preview/save/discard, company settings save (`rev 2 → 3`), full synthetic cleanup (`dirty_seo=0`, `dirty_sections=0`) | **COMPLETE** | Verified live 30 Dec 2026 inside authenticated Cloudflare Access session with `0` console/CSP errors; synthetic offer/media/enquiry/R2 object removed cleanly |
| **Infrastructure & security** | Workers (`cae644e6`), D1 (`94c97ca3`), R2 (`r2.dev: false`, `0` objects), Access unauth/forged-JWT `302`, Turnstile, Resend (`send.entitytechnologiesltd.co.uk`), 7 `301` redirects, `workers.dev` `404`, HSTS/CSP/headers, runtime secrets, Observability, D1 Time Travel bookmark (`00000253-00000032-00005151-854e2e4dff5448c936300bf724876780`), Worker rollback version (`660dcdc7`), 12/12 M365/Resend DNS, CI + auto-deploy (`52715628796` / `52717231296`), `vitest` `70/70`, Playwright `193/82/0`, `test:hosted` `31/31` | **COMPLETE** | Verified live 30 Dec 2026 via Cloudflare API/CLI, DoH, GitHub Actions, local test suites, and `hosted-acceptance` (`31/31`) |
| **Infrastructure & security** | Cloudflare Super Administrator 2FA enforcement (`Shazad1210@googlemail.com`, `elmochilyas@gmail.com`) | **BLOCKED** | Both accepted Super Admins currently report `two_factor_authentication_enabled: false` (`enforce_twofactor: false`); requires each account owner to enable 2FA directly |
