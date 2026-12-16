# Deployment runbook

One Worker application per environment (staging and production are independent environments, not a split public/admin architecture). Use client-owned Cloudflare, domain/DNS, Resend and GitHub accounts or explicitly delegated access. Never request raw secrets in chat or commit them. Use least-privilege deployment token, secret storage, approved production changes. The actual account, resource IDs and domain are not yet provided.

Task 08 inventory status is maintained in [`docs/INFRASTRUCTURE.md`](INFRASTRUCTURE.md). At the current checkpoint, only local resources and GitHub CI are verified: Cloudflare CLI is unauthenticated, no hosted staging or production URL exists, and no provider, DNS, billing or real-data change has been made. The configurable GA4 adapter is disabled unless production configuration, explicit enablement, a valid Entity measurement ID and user consent are all present.

## Day 1: local bootstrap
Inspect folder/git status; use official current Astro Cloudflare starter in temporary directory if root non-empty, merge generated files safely into root without overwriting handoff. Example official initializer `npm create cloudflare@latest -- --framework=astro` (check current CLI prompts). Add Tailwind build integration, optional React, Zod, Lucide, test tooling; commit package lock. Verify Node and adapter peer deps. Current adapter docs list Astro 6+ bindings import `env` from `cloudflare:workers`. Generate Worker types (`npx wrangler types`); do not copy stale config/main path. Verify `npm run dev` and `npm run preview` execute in compatible workerd runtime, not a false Node-only test. Configure `DB`, `MEDIA`; local `.dev.vars` ignored; test harness no production auth bypass.

Example local workflow (replace actual config env names):
```sh
npm ci
npx wrangler d1 migrations apply entity-local --local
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
- Create separate D1 and R2 for staging/prod, e.g. entity-staging-db/entity-prod-db and private buckets. Record non-secret IDs in deployment config. Example `npx wrangler d1 create entity-prod-db`, `npx wrangler r2 bucket create entity-prod-media` only once after account selection; confirm no existing equivalent. Keep R2 public URL disabled; Worker controlled media route.
- Configure Wrangler env with generated main/assets, explicit D1 migrations directory, `DB`, `MEDIA`, SITE_ORIGIN and other nonsecret vars. Cloudflare bindings/non-inherited settings repeated per environment as needed. `workers_dev:false`, `preview_urls:false` in prod unless all alternate origins demonstrably protected; confirm dashboard not re-enabling. Staging domain behind Access and noindex. Do not protect entire production public host; protect admin paths and API only. Verify custom domain configuration and redirects before cutover.
- Configure Access application(s) for `/admin`, `/admin/*`, `/api/admin`, `/api/admin/*`; verify exact path matching, audience(s), issuer and allowlisted staff. If distinct audiences, explicitly allow only configured known audiences for their corresponding routes, not arbitrary JWT. Protect staging whole site with appropriate policy; verify access token and admin role/allowlist independently so a staging visitor does not become admin by accident.
- Configure Turnstile site key restricted to correct domains and secret. Staging test keys/approved test domains separate. Configure rate limiting using available Worker/edge controls, verify behaviour on account plan. If no edge facility available, implement simple bounded D1-backed rate-limit fallback (approved minimal schema extension) and document retention; do not skip anti-abuse. Avoid storing raw IP where possible; hash with server secret, short expiry and rate limits. Tune starting ~5 submits/10 min per source with fair retry messaging; measure.
- Verify Resend sending domain; use verified From, approved recipient, Reply-To; verify DKIM/SPF and DMARC per owner's mail provider; keep existing MX. Secret via `wrangler secret put RESEND_API_KEY --env production` and similarly Turnstile secret. Staging separate keys/test recipient. Verify current provider quota/pricing; do not incur cost unapproved. Runtime plan test may justify paid Workers (free CPU limits can be restrictive); report before upgrade.

## CI and staging
GitHub main protected if available; PR checks: install, lint, typecheck, unit/integration, build, browser smoke. No production secrets in untrusted fork PR. Production deploy workflow manual dispatch or approved environment on main, exact SHA, concurrency group to prevent concurrent deploy. Staging deploy from approved branch/SHA using environment scoped token. Use `npx wrangler deploy --env staging` or generated adapter deployment command after `npm run build`; verify exact command/dry run. Apply remote migrations only for correct explicit env and after backup; `npx wrangler d1 migrations apply <database-name> --remote --env staging`. Seed approved initial content only; preview client copy, test Access/Turnstile/email. No demo PII, no real customer emails in staging.

## Production cutover sequence
1. Confirm owner checklist, G1–G7 applicable pre-release, exact tested SHA, domain/DNS current records snapshot, contacts/offer/photo/privacy approval. Agree launch window and rollback owner. Verify billing plan and quotas.
2. Backup production D1 (export securely plus Time Travel availability) and relevant R2 asset inventory; for first deploy document empty/new state. Keep encrypted backup outside repository. Run additive compatible migrations first, test restore on disposable DB. Never automatically rerun destructive migration or restore over live enquiries.
3. Apply migrations explicit prod env, seed approved baseline idempotently (never overwrite edits); upload approved initial media and publish via guarded workflow. Verify DB/R2 bindings correct.
4. Build exact SHA, deployment dry-run where supported, deploy Worker production with owner approval. Set canonical host/HTTPS, DNS route, ensure existing business mail records unaffected. Test alternate origins blocked/disabled. Do not claim deployment success without actual status and live checks.
5. Smoke five public URLs, privacy, sitemap/robots, 404, media, mobile, auth negative/positive and real form to approved inbox. Check D1 record, Resend accepted and recipient actually confirms receipt separately. Confirm test record cleanup/label. Publish test edit only with owner-approved reversible content; restore previous content afterward. Check private cache headers and noindex.
6. Verify Search Console property with owner, submit sitemap after production approved; optional Bing. Record deployment version, git SHA, migration IDs, domain, actual checks, owner sign-off. Handover guide and support ownership.

## Rollback and incident response
- Application rollback: use Cloudflare deployment history/rollback to known-good Worker version (verify current Wrangler rollback syntax); ensure database migrations remain backwards compatible. Never roll back D1 blindly just because code reverted.
- Content regression: stop further publishing, restore approved previous field values from secure backup/known content using guarded editor; for database restore, first export current data and preserve all newer enquiries. Recover on separate disposable DB, compare and reconcile; owner approval before switching. R2 immutable versions retain prior assets. Time Travel retention/restore capabilities depend on plan; verify.
- Auth leak: immediately restrict admin routes, rotate affected credentials, review audit/Access logs without PII, owner incident process. Contact failure: inspect provider and D1; no duplicate email retries; maintain alternate verified contact. DNS incident: restore recorded previous routing with owner approval; don't disturb mail records.
- Post-launch monitor Worker errors/CPU, D1/R2 quotas, contact notification status, Search Console crawl/indexing; review daily during first week. Manual retention purge per owner policy. No promise of search ranking or instant indexing.
