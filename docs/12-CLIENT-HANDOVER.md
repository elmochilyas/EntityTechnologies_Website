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

## Task 08 infrastructure checkpoint

The full non-secret resource and integration inventory is [`docs/INFRASTRUCTURE.md`](INFRASTRUCTURE.md). The current status is **Access configuration, D1, GitHub exact-SHA CI and local staging configuration verified; protected hosting blocked by R2 and plan activation**. The owner-authorised personal Cloudflare account is authenticated. Dedicated staging D1 `entity-technologies-staging-db` is migrated and seeded; the whole-host Access application and owner-only policy are configured, but R2 and Zero Trust billing checkout remain incomplete, so no Worker has been deployed and no staging URL is live. No DNS, payment submission, provider, production, analytics collection or public-launch action was taken.

The repository now contains a disabled-by-default GA4 consent adapter. It cannot load on local, staging, admin or preview pages; production requires `ANALYTICS_ENABLED=true`, a valid approved `GA_MEASUREMENT_ID` and visitor acceptance. This is implementation readiness, not privacy approval or evidence of an Entity Analytics property.

| Item | Status | Responsible owner | Required action | Gate impact |
|---|---|---|---|---|
| Exact release candidate | Ready and exact-SHA CI-verified | Engineering | Use committed configuration SHA `d9eb3addacac3a420155b5260588c0c9cbd43ef3`; Actions run `49766818226` passed all workflow steps. Do not deploy an uncommitted tree. | D6-GATE / D7-01 |
| GitHub synchronisation and CI | Verified for Task 08 | Repository owner/admin | Configuration commit `d9eb3addacac3a420155b5260588c0c9cbd43ef3` passed exact-SHA run `49766818226`; tracker refreshes remain CI-gated. Keep Cloudflare deployment separately owner-gated. | D7-01 / D7-GATE |
| Legal company identity and public business details | Blocked | Client owner | Confirm legal name, domain, country/service area, public contacts, address/hours if applicable and approved company description. | D7-01 / G4 |
| Cloudflare account, DNS and budget | Partial / secure checkout required | Cloudflare account owner | R2 and Zero Trust Free both reached secure checkout requiring payment details and overage authorisation. No details were entered; no DNS change is requested. | D6-04 / D7-02 |
| Administrator identity and recovery owner | Configured / activation pending | Cloudflare account owner | The owner-supplied administrator is in the whole-host staging allowlist; complete the preserved Zero Trust checkout, then review recovery/MFA and real sign-in. | D4-GATE / D6-05 / D7-03 |
| Isolated staging resources | Partial | Cloudflare account owner + engineering | D1, Access app and policy exist; complete R2 activation, create the private bucket, activate Access enforcement, then deploy. | D6-04 / D6-05 |
| Turnstile and contact privacy approval | Blocked | Client/privacy owner | Approve privacy notice/controller/retention/deletion position and provide a staging site/secret pair for the protected hostname. | D6-05 / D7-01 / D7-03 |
| Resend sender, recipient and test mailbox | Blocked | Client/mail owner | Verify sending domain and From address, approve staging and production recipients, and authorise one synthetic enquiry receipt test. | D6-05 / D7-03 |
| Public copy, claims, media rights and offers | Blocked | Client/content owner | Approve copy, FAQs, claims, photographs/rights/alt text and commercial terms, or explicitly acknowledge omitted optional sections. | D7-01 / G4 |
| D1/R2 backup and restoration | D1 ready; R2 pending | Client/Cloudflare owner | Confirm D1 backup/Time Travel capability, secure backup location/retention, R2 object recovery strategy and a disposable restoration exercise. Local seed/migrations are not a production backup. | D6-05 / D7-01 / D7-02 |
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

## Release approval
Current release decision: **D1 and Access configuration prepared; GitHub exact-SHA CI verified; protected staging deployment blocked by R2 and Zero Trust billing activation.** Owner signs off on public content, real contact/notification, access security, domain changes, analytics/privacy and budget. Developer confirms G1–G7 and INF-GATE. If missing actual contact recipient, domain approval, privacy notice or verified client-owned production identity, production release is blocked, but local/staging preparation continues. Optional unapproved stats/offers/industries can be omitted with explicit owner acknowledgement; do not claim a live staging deployment, analytics activation or client approval.
