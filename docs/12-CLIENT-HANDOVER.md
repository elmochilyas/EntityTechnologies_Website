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
  - Events tracked: `page_view`, `service_cta_click`, `contact_cta_click`, `offer_enquiry_click`, `phone_click`, `email_click`, `contact_page_viewed`, `enquiry_started`, `enquiry_service_selected`, `enquiry_step_1_completed`, `enquiry_step_2_reached`, `enquiry_submission_attempted`, `enquiry_created`, `enquiry_submission_failed`.
- **Google Search Console:** Domain properties `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` (both verified with `Shazad1210@googlemail.com` as Owner).
  - Sitemap submitted: `https://www.entitytechnologiesltd.co.uk/sitemap.xml` (**Success**, `5` discovered pages, last read 30 Dec 2026).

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
3. **Production Deployment** (`.github/workflows/deploy-production.yml`) is triggered manually via **Actions → Deploy Production → Run workflow** (type `DEPLOY`). It validates production config, rebuilds, runs checks, and deploys via `cf deploy --mode prod --no-provision` using scoped GitHub Environment secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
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
  3. Recent verified pre-release bookmark (30 Dec 2026): `00000216-00000000-00005151-e4a365d4e0ae634124280fcf06118280`.
- **Application rollback (Cloudflare Worker versions):**
  - List recent versions with `npx --no-install cf workers versions list --worker entity-technologies-website` (with `CLOUDFLARE_ACCOUNT_ID` set).
  - Roll back immediately via the Cloudflare Dashboard (**Workers & Pages → entity-technologies-website → Deployments → Rollback**) or `cf workers deployments create`. Previous verified version: `d5bfc6dc-edad-479a-8ae0-2a898c44ce72` (v23).
- **Email DNS protection:** Never enable Cloudflare proxy (orange cloud) on `MX`, SPF `TXT`, `_dmarc`, `MS=3968417`, `autodiscover`, `enterpriseenrollment`, `enterpriseregistration`, or Resend `send.` records.

---

## 10. Remaining Client-Dependent Actions

These items require interactive account authentication, human verification, or client-side business input and cannot be bypassed automatically:

1. **GA4 Administrator invitation:** In a standard signed-in Chrome tab at `https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`, open **Property access management** and invite `Shazad1210@googlemail.com` as **Administrator** (embedded automation encountered Google HTTP `401` on the access-management API).
2. **One human live Turnstile test submission:** Complete one real browser submission on `https://www.entitytechnologiesltd.co.uk/contact` (passing Cloudflare Turnstile manually) and confirm visual receipt in `Enquiry@entitytechnologiesltd.co.uk` (automated browser testing correctly stops at the Turnstile challenge; API negative controls and Resend delivery `01a2b77d-50fc-7443-bd91-a3672dd9604b` are already verified).
3. **Cloudflare 2FA:** Enable Two-Factor Authentication on both Cloudflare Super Administrator accounts (`Shazad1210@googlemail.com` and `elmochilyas@gmail.com`).
4. **Optional business & legal details:** Confirm postal business address, company registration number, and opening hours if you wish to display them via `/admin/settings`, and confirm legal review of the published Privacy Policy wording and 365-day enquiry retention period.
5. **Optional future Resend isolation:** Resend currently operates cleanly on the owner-authorised `elmochilyas` Free team (`send.entitytechnologiesltd.co.uk`). Migrate to a standalone client-owned Resend account only if strict single-organisation billing separation is later required.
6. **Optional image licensing review:** Confirm continued use of manufacturer product photography (Paxton) and attribution preferences for the CC BY-SA 4.0 magnetic lock photo on `/access-control`.
7. **Google indexing monitoring:** Check Google Search Console periodically over the next 1–2 weeks to confirm all five sitemap URLs reflect current indexing and favicon adoption across live Google search results.
