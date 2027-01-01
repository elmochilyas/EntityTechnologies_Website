# Deployment runbook

One Worker application per environment (staging and production are independent environments, not a split public/admin architecture). Use client-owned Cloudflare, domain/DNS, Resend and GitHub accounts or explicitly delegated access. Never request raw secrets in chat or commit them. Use least-privilege deployment token, secret storage, approved production changes. Task 08 staging work is scoped to personal Cloudflare account `92044a4372d323b58bc6578e6a308c0e`; production remains separate.

Task 08 inventory status is maintained in [`docs/INFRASTRUCTURE.md`](INFRASTRUCTURE.md). The dedicated staging D1 exists and contains the approved baseline (re-verified 23 December 2026); the staging Worker configuration and dry-run build pass. A whole-host Access application and owner-only policy are configured, but R2 (`[10042]`) and Zero Trust Free plan activation still require secure billing checkout, so no Worker is live and no staging URL or deployment version is claimed. A `production` mode has been added to `cloudflare.config.ts` targeting `https://www.entitytechnologiesltd.co.uk`, server-side recipient `Enquiry@entitytechnologiesltd.co.uk`, and dedicated GA4 Measurement ID `G-JWKG5PX0XM` (with both `CONTACT_SUBMISSIONS_ENABLED` and `ANALYTICS_ENABLED` set to `false`). Read-only discovery confirmed both `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` are registered at GoDaddy with active Microsoft 365 email — preserve all existing MX, SPF, DMARC, autodiscover, Microsoft verification, and Entra/Intune CNAME records unchanged during migration and isolate Resend onto `send.entitytechnologiesltd.co.uk`. No live DNS, payment submission, billing-plan upgrade or real-data collection change has been made.

## Day 1: local bootstrap
Inspect folder/git status; use the official current Astro Cloudflare starter only in a temporary directory if the root is empty of application code, and merge generated files safely without overwriting handoff. The implemented application uses `cloudflare.config.ts` and the project-local `cf` CLI. Generate Worker types with `npx --no-install cf workers types`; do not copy stale Wrangler config/main-path examples. Verify `npm run dev` and `npm run preview` execute in compatible workerd runtime, not a false Node-only test. Configure `DB`, `MEDIA`; local `.dev.vars` ignored; test harness no production auth bypass.

Example local workflow (replace actual config env names):
```sh
npm ci
npx --no-install cf d1 migrations apply 11111111-1111-4111-8111-111111111111 --local --dir migrations
npm run seed:local
npm run check
npm run lint
npm test
npm run build
npm run preview
npm run test:e2e
```
Define actual scripts/config before using commands. Do not use --remote for local tests. Record pinned versions and actual commands in README when scaffolded.

## Cloudflare resource setup (owner approval)
- Use the installed CLI through `npx --no-install cf`. The staging D1 is `entity-technologies-staging-db` (`03d3a935-8374-4c04-a382-693f0ce11f23`); create the private R2 bucket `entity-technologies-staging-media` only after the owner enables R2 and confirms no duplicate. Keep the R2 public URL disabled; use the Worker-controlled media route.
- `cloudflare.config.ts` owns the local and staging bindings. Run `npx --no-install cf deploy --mode staging --dry-run --no-provision` before a real deployment. The staging origin is `https://entity-technologies-staging.elmochilyas.workers.dev`, must be behind whole-host Access and remains noindex. Do not protect the entire production public host; protect production admin paths and APIs only. Verify custom-domain configuration and redirects before cutover.
- Activate the approved Zero Trust plan before deployment. The staging whole-host self-hosted application and reusable allow policy are already configured for the workers.dev hostname. Capture and retain the actual issuer and audience returned by Access, set them through Worker configuration/secrets as appropriate, and verify the application JWT issuer/audience plus the application email allowlist independently. Production should use narrower `/admin`, `/admin/*`, `/api/admin` and `/api/admin/*` protection; never accept an arbitrary JWT audience.
- Configure Turnstile site key restricted to correct domains and secret. Staging test keys/approved test domains separate. Configure rate limiting using available Worker/edge controls, verify behaviour on account plan. If no edge facility available, implement simple bounded D1-backed rate-limit fallback (approved minimal schema extension) and document retention; do not skip anti-abuse. Avoid storing raw IP where possible; hash with server secret, short expiry and rate limits. Tune starting ~5 submits/10 min per source with fair retry messaging; measure.
- Verify Resend sending domain; use verified From, approved recipient, Reply-To; verify DKIM/SPF and DMARC per owner's mail provider; keep existing MX. Set secrets through the supported project-local `cf workers secrets` command after the target Worker exists. Staging uses separate keys/test recipient. Verify current provider quota/pricing; do not incur cost unapproved. Runtime plan test may justify paid Workers (free CPU limits can be restrictive); report before upgrade.

## CI and staging
GitHub main protected if available; PR checks: install, lint, typecheck, unit/integration, build, browser smoke. No production secrets in untrusted fork PR. Production deploy workflow manual dispatch or approved environment on main, exact SHA, concurrency group to prevent concurrent deploy. Staging deploy from approved branch/SHA using environment-scoped credentials and `npx --no-install cf deploy --mode staging`; verify the dry-run first. Apply remote migrations only to the correct explicit database after backup; `npx --no-install cf d1 migrations apply <database-id> --dir migrations`. Seed approved initial content only; preview client copy, test Access/Turnstile/email. No demo PII and no real customer emails in staging.

## Production cutover sequence
1. Confirm owner checklist, G1–G7 applicable pre-release, exact tested SHA, domain/DNS current records snapshot, contacts/offer/photo/privacy approval. Agree launch window and rollback owner. Verify billing plan and quotas.
2. Backup production D1 (export securely plus Time Travel availability) and relevant R2 asset inventory; for first deploy document empty/new state. Keep encrypted backup outside repository. Run additive compatible migrations first, test restore on disposable DB. Never automatically rerun destructive migration or restore over live enquiries.
3. Apply migrations explicit prod env, seed approved baseline idempotently (never overwrite edits); upload approved initial media and publish via guarded workflow. Verify DB/R2 bindings correct.
4. Build exact SHA, deployment dry-run where supported, deploy Worker production with owner approval. Set canonical host/HTTPS, DNS route, ensure existing business mail records unaffected. Test alternate origins blocked/disabled. Do not claim deployment success without actual status and live checks.
5. Smoke five public URLs, privacy, sitemap/robots, 404, media, mobile, auth negative/positive and real form to approved inbox. Check D1 record, Resend accepted and recipient actually confirms receipt separately. Confirm test record cleanup/label. Publish test edit only with owner-approved reversible content; restore previous content afterward. Check private cache headers and noindex.
6. Verify Search Console property with owner, submit sitemap after production approved; optional Bing. Record deployment version, git SHA, migration IDs, domain, actual checks, owner sign-off. Handover guide and support ownership.

## Task 09 operational procedures (environment validation, backup, monitoring & rollback)

### Environment validation (run before every deploy)
```sh
npm run env:validate -- --all
npm run env:validate -- --mode staging
npm run env:validate -- --mode production
```
Never prints secret values. Fails with exit code `1` (`UNSAFE`) on non-HTTPS origins, contact collection enabled without `CONTACT_PRIVACY_APPROVED=true`, missing required secrets, test Turnstile keys in production, cross-environment database/bucket reuse, or analytics enabled on non-production modes. Reports `BLOCKED` while remote production IDs/secrets remain unprovisioned.

### Backup & restoration
- **D1 CLI caution (28 December 2026):** `cf d1 raw --dry-run` applied a production `UPDATE` despite the flag. Do not use that flag to preview mutating SQL. Check the current row with `SELECT`, validate against a disposable local D1, capture a Time Travel bookmark, and use a revision-guarded write with a read-back check.
- **Verified locally (23 December 2026):** disposable snapshot backup & restore of local D1 (`1d86945724128759ebd10400e22d0254fbaa8faa130296b866e732c3fac26237.sqlite`) via `better-sqlite3` `serialize()` produced a `221,184`-byte snapshot passing `PRAGMA integrity_check = ok` with matching row counts (`pages=5`, `page_sections=47`, `offers=0`, `media=0`, `enquiries=0`).
- **Remote D1 (`cf` 1.1.0):** `cf d1 export` is not available in `cf` 1.1.0; use `npx --no-install cf d1 time-travel <database-id>` for point-in-time recovery metadata/restore (test only against a disposable DB first, never overwrite live enquiries blindly).
- **R2 media objects:** application keys are immutable (`media/<uuid>.<ext>`); maintain an inventory of active object keys from the `media` table before any cleanup or migration.

### Free-tier operational monitoring
- **Worker errors & CPU:** Cloudflare Workers Observability (`observability: { enabled: true }` in `cloudflare.config.ts`).
- **Contact & email failures:** `/admin/enquiries` tracks `email_status` (`pending` / `accepted` / `failed` / `unknown`) and `email_error_code` with safe manual retry.
- **Database & storage usage:** Monitor free-tier thresholds in the Cloudflare Dashboard (Workers 100k req/day, D1 5M reads/day & 5 GB, R2 10 GB-mo & 1M Class A ops/mo, Resend 3,000 emails/mo / 100/day).
- **Secret rotation:** Rotate `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, or `RATE_LIMIT_SECRET` via `npx --no-install cf workers secrets`; rotate one secret at a time and re-run a synthetic check. Note that rotating `RATE_LIMIT_SECRET` resets active rate-limit hash buckets cleanly.

### Preview & Production D1 status (verified 26 December 2026)
- Both `entity-technologies-preview-db` (`5e17f3c9-ba13-43bf-813c-62f2c1c415fc`) and `entity-technologies-production-db` (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`) are migrated (`0001_initial`, `0002_admin_cas`, `0003_task05`) and seeded identically (`5` pages, `47` sections / `43` populated / `4` disabled, `1` `public_company` setting, `0` offers, `0` media, `0` enquiries).
- **Time Travel bookmarks (for recovery via `cf d1 time-travel` or API — always test on a disposable DB first):**
  - Preview pre-seed: `00000000-00000010-0000514d-94fb3fa0123cca552c5d12232ef014d4`
  - Preview post-seed: `00000001-00000000-0000514d-2c8a6e7a7c182f00a274f0c2f11a60fa`
  - Production pre-seed: `00000003-00000000-0000514d-2072bed657251f700f10d5d7518c4191`
  - Production post-seed: `00000004-0000005c-0000514d-e4552cc7bda5705bae06d6ac1678f048`

### Private preview deployment & verification commands (live on `0889c04a9fcad0ef9d87251dc786440b`)
```sh
CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf deploy --mode preview
npm run env:validate -- --all
npm run test:hosted -- --origin https://entity-technologies-preview.entity-technologies.workers.dev --mode preview
```
`preview` runs with `ENVIRONMENT=staging`, `noindex, nofollow`, `X-Robots-Tag: noindex, nofollow`, strict CSP (all 25 hoisted scripts emitted as external `/_astro/*.js` bundles via `vite.build.assetsInlineLimit: 0`), `previews_enabled: false`, `CONTACT_SUBMISSIONS_ENABLED=false`, `ANALYTICS_ENABLED=false`, and secrets `TURNSTILE_SECRET_KEY` + `RATE_LIMIT_SECRET`. Note: `cf deploy` warns that `previewUrls` defaults to enabled on `workers.dev`; keep `previews_enabled: false` verified after every deploy (or add `previewUrls: false` to `cloudflare.config.ts`).

### Live Production State (launched 27 December 2026 — Task 15)
- **Canonical URL:** `https://www.entitytechnologiesltd.co.uk` (all 7 non-canonical HTTP/HTTPS `.co.uk`/`.com`/`www.com` variants 301-redirect preserving path and query string via Single Redirect rulesets `3c559b4a0c4b4d44b70ef03b98589ea3` and `02eed1c0a3f84ee492b503edff36ec4a`)
- **Protected Admin URL:** `https://www.entitytechnologiesltd.co.uk/admin` (Cloudflare Access app `d3c22d43-db4a-4dd9-9575-9dbe8cfbddb0`, `ACCESS_AUD` `8830ee91bde4a059a54153a7fcb79abbf02cd006885f8882bd064f6c55a53bb7`, policy `fa64b6f3-2335-49c7-967b-a938d735186f`)
- **Production Worker:** `entity-technologies-website` — Version ID `ad31aa8c-38cc-4860-8bc6-2253db2faaec` (`46 ms` startup, `workersDev: false`, `previewUrls: false`, Custom Domain `a7916dcc726d1d0bd59bb16fd0150c46892c6f63`, secrets `RATE_LIMIT_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`; `MAIL_FROM = Entity Technologies <notifications@send.entitytechnologiesltd.co.uk>`; prior versions `758b8a91-aa16-47db-ae69-4db0b426e7b6`, `5a1e0098-976d-4b13-a04f-18d1610e13e0`)
- **Production D1 (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`):** `5` pages, `51` sections (`47` populated, `4` disabled), `1` `public_company` setting (`+447999090222`), `0` offers, `0` media, `0` enquiries
  - Pre-upgrade bookmark: `00000008-00000000-0000514d-ddd2a6a61125077c7a0f2085fc6bd348`
  - Post-upgrade bookmark: `00000008-00000012-0000514d-b9f06852ede78c1816de0836719c692e`
- **Production R2 (`entity-technologies-production-media`):** private (`r2.dev` disabled), verified live upload/preview/draft-404/archive lifecycle; smoke test object removed (`0` objects)
- **GoDaddy DNS Rollback Values:**
  - `.co.uk` previous NS: `ns49.domaincontrol.com`, `ns50.domaincontrol.com`; web `A`: `13.248.243.5`, `76.223.105.230`; `AAAA`: `2c0f:fa18:0:10::df8:f305`, `2c0f:fa18:0:10::4cdf:69e6`; `www` CNAME: `entitytechnologiesltd.co.uk.`
  - `.com` previous NS: `ns77.domaincontrol.com`, `ns78.domaincontrol.com`; web `A`: `3.33.130.190`, `15.197.148.33`; `AAAA`: `2c0f:fa18:0:10::fc5:9421`, `2c0f:fa18:0:10::321:82be`; `www` CNAME: `entitytechnologiesltd.com.`
- **Search Console Sitemap:** `https://www.entitytechnologiesltd.co.uk/sitemap.xml` submitted to `sc-domain:entitytechnologiesltd.co.uk` (**Success**, `5` discovered pages)

### Production initialisation & remaining launch steps (NO NS cutover yet)
```sh
# Already applied & verified 26 Dec 2026:
#   - 3 migrations applied to 94c97ca3-96bc-4851-be4b-1ad9370ad0e5
#   - Insert-only baseline seeded (5/47/1/0/0/0)
#   - Private R2 bucket entity-technologies-production-media created (WEUR, r2.dev disabled)
npx --no-install cf deploy --mode prod --dry-run --no-provision
npm run env:validate -- --mode production   # BLOCKED solely on MISSING_ACCESS_AUD until NS cutover
```
`scripts/seed-production.ts` is strictly insert-only (excludes `PRAGMA`, `UPDATE page_sections`, demo enquiries, offers, and media), supports `--confirm-preview` and `--confirm-production`, writes only confirmed company settings (`displayName: "Entity Technologies"`, `publicPhone: "01213141218"`, `publicEmail: "enquiry@entitytechnologiesltd.co.uk"`, `serviceAreas: ["United Kingdom"]`), and **aborts safely if `pages` already contains any rows**. Existing published settings must be updated through the protected settings workflow.

### Remaining production provisioning commands (run ONLY after launch & NS cutover approval)
1. **Zero Trust Access application (post-NS cutover):** blocked by `[12130] domain does not belong to zone` while `entitytechnologiesltd.co.uk` is `pending`. Once delegated, create the production self-hosted app covering `/admin`, `/admin/*`, `/api/admin`, and `/api/admin/*` on `www.entitytechnologiesltd.co.uk` (do **not** lock public pages), attach reusable policy `fa64b6f3-2335-49c7-967b-a938d735186f`, and set returned `ACCESS_AUD` in `cloudflare.config.ts` (`prod` mode).
3. **Runtime secrets** (never commit to Git):
   ```sh
   CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf workers secrets set RESEND_API_KEY
   CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf workers secrets set TURNSTILE_SECRET_KEY
   CLOUDFLARE_ACCOUNT_ID=0889c04a9fcad0ef9d87251dc786440b npx --no-install cf workers secrets set RATE_LIMIT_SECRET
   ```
   Use a **domain-scoped sending API key** restricted to `send.entitytechnologiesltd.co.uk`.
4. **Resend account isolation / migration to dedicated client-owned Free account:**
   - Client creates a dedicated Free account at `https://resend.com/signup` and invites engineering (`admin`).
   - Add `send.entitytechnologiesltd.co.uk` (`Ireland eu-west-1`) inside the client's account.
   - Replace **only** the `resend._domainkey.send` TXT value (and verify `rsend.send`/`send.send` CNAMEs match) in GoDaddy and pending Cloudflare zone `3372fdaaec453fda1c675dd028cdaf8a`.
   - Click **Verify DNS Records** in the client's account; only after it reaches `verified`, remove `send.entitytechnologiesltd.co.uk` from the `elmochilyas` team and rotate `RESEND_API_KEY`.
5. **Custom domain & canonical redirects (only on final launch approval):**
   - Bind `www.entitytechnologiesltd.co.uk` to Worker `entity-technologies-website` inside `0889c04a9fcad0ef9d87251dc786440b`.
   - Configure Cloudflare Redirect Rules for all 7 non-canonical variants to `301 https://www.entitytechnologiesltd.co.uk${http.request.uri.path}` preserving query strings (see [`docs/INFRASTRUCTURE.md`](INFRASTRUCTURE.md)).
   - Keep all Microsoft 365 records (`MX`, `SPF`, `MS=3968417`, `_dmarc`, `autodiscover`, `enterpriseenrollment`, `enterpriseregistration`) DNS-only (`proxied: false`).
6. **Hosted acceptance test:**
   ```sh
   npm run test:hosted -- --origin https://www.entitytechnologiesltd.co.uk --mode production
   ```

## Rollback and incident response
- Application rollback: use Cloudflare deployment history/rollback to known-good Worker version (verify current Wrangler rollback syntax); ensure database migrations remain backwards compatible. Never roll back D1 blindly just because code reverted.
- Content regression: stop further publishing, restore approved previous field values from secure backup/known content using guarded editor; for database restore, first export current data and preserve all newer enquiries. Recover on separate disposable DB, compare and reconcile; owner approval before switching. R2 immutable versions retain prior assets. Time Travel retention/restore capabilities depend on plan; verify.
- Auth leak: immediately restrict admin routes, rotate affected credentials, review audit/Access logs without PII, owner incident process. Contact failure: inspect provider and D1; no duplicate email retries; maintain alternate verified contact. DNS incident: restore recorded previous routing with owner approval; don't disturb mail records.
- Post-launch monitor Worker errors/CPU, D1/R2 quotas, contact notification status, Search Console crawl/indexing; review daily during first week. Manual retention purge per owner policy. No promise of search ranking or instant indexing.
