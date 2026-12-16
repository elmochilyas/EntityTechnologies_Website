# Infrastructure inventory — Task 08

Updated: 16 December 2026 (Africa/Casablanca)

This is the single non-secret inventory for the Entity Technologies deployment. It records observed state, not intended resources. The unfinished website remains non-indexable and no production deployment, DNS cutover, paid upgrade, provider configuration or real-data collection was performed.

## Observed baseline

| Area | Observed state | Evidence |
|---|---|---|
| Local application | Available at `http://127.0.0.1:8787`; local Worker name `entity-technologies-website`; disposable local D1 `entity-local`; disposable local R2 `entity-local-media` | `cloudflare.config.ts`, local preview smoke and existing Task 07 evidence |
| GitHub | Existing public repository [`elmochilyas/EntityTechnologies_Website`](https://github.com/elmochilyas/EntityTechnologies_Website), branch `main`; remote tip observed at `a02a77a`, local Task 08 commits are `f9f9b10` and `9a44c5e` | Read-only repository inspection; exact-SHA Actions run `49647595401` passed for the remote baseline; Task 08 commits require a fresh exact-SHA CI run after synchronisation |
| Cloudflare CLI | `cf` package/CLI `1.1.0` is installed; authentication scopes report not logged in | `cf auth scopes` returned “Not logged in” |
| Cloudflare browser | Existing `ilyas` browser profile was used; Cloudflare opened at its login page and no credentials were entered | Normal browser UI only; no cookies, passwords or tokens copied |
| Resend | Account could not be inspected; normal browser navigation reached the Resend login page | No credentials entered; no sender, recipient, key or quota assumed |
| Google Analytics | An existing KARTI property was visible in the authorised browser profile; it is unrelated and was not reused or changed | Google Analytics account/property identity did not match Entity Technologies |
| Search Console | An existing `karti.pro` property was visible; it is unrelated and was not used | No sitemap was submitted |
| Domain/DNS | No Entity-owned domain, registrar, zone or current DNS/mail record set was verified | No domain guessed; no DNS or nameserver change attempted |

## INF tracker

| ID | Status | Actual resource identity | Evidence | Remaining blocker | Next action |
|---|---|---|---|---|---|
| INF-01 | Partial — local/GitHub inventory complete | Local bindings above; GitHub `elmochilyas/EntityTechnologies_Website` remote `a02a77a`, local Task 08 `9a44c5e`; external Cloudflare/Resend/domain identities unverified | CLI/browser inventory and repository/CI inspection | Provider authentication and project ownership confirmation | Synchronise the local Task 08 commits, then verify their exact-SHA CI run; authenticate intended provider accounts |
| INF-02 | Blocked — not created | No staging Worker, D1 or R2 identity | No authenticated Cloudflare account; local config is not staging | Cloudflare account, plan/quota and staging hostname/resource approval | Confirm or create the separate staging resources in the intended account |
| INF-03 | Partial — migrations verified locally only | Local `entity-local`; no remote D1 identity | Versioned migrations `0001_initial.sql`, `0002_cms.sql`, `0003_task05.sql` are applied by the local seed workflow | Remote database identity and migration window unavailable | Create/reuse only the approved staging D1, apply migrations in order, verify schema |
| INF-04 | Partial — private local path verified only | Local `entity-local-media`; no remote R2 identity | Controlled application media routes and immutable keys exist locally | Remote bucket identity and access unavailable | Create/reuse private staging R2 and test controlled upload/read/publication |
| INF-05 | Blocked — not configured | No verified Access application, audience, issuer or administrator identity | Existing application verifier remains fail-closed; Cloudflare account unauthenticated | Approved admin identity, Access policy and account access | Configure and test whole-site staging protection plus separate admin authorisation |
| INF-06 | Blocked — no hosted URL | No staging URL or Worker version | No deployment attempted | INF-02/03/04/05 and exact-SHA deployment approval | Deploy exact tested SHA to protected, non-indexable staging |
| INF-07 | Blocked — local negative checks only | No live admin identity or CMS session | Local admin/API unauthorised checks and automated tests pass; real browser acceptance unavailable | Protected staging and approved Access identity | Exercise reversible page, preview, publish, offer and settings workflows |
| INF-08 | Blocked — domain unverified | No confirmed Entity domain, registrar or DNS zone | No candidate domain guessed; no DNS changed | Exact domain and separate DNS/cutover approval | Inspect and snapshot only the confirmed zone; preserve mail records |
| INF-09 | Partial — code/config contract exists; provider unverified | Local test site key only; no staging/production widget identity | Existing server-side Siteverify and hostname/action checks; local submission gate disabled | Cloudflare widget, hostnames and secret unavailable | Configure separate approved staging credentials and run synthetic verification |
| INF-10 | Blocked — provider/inbox unverified | No verified Resend domain, sender, recipient or test mailbox | Resend login page; no email sent | Approved sender/domain/recipient and provider access | Configure secrets through the provider/Worker secret mechanism and verify one synthetic receipt |
| INF-11 | Partial — disabled-by-default code scaffold | Entity GA4 property/measurement ID unverified; unrelated KARTI property deliberately not used | `analyticsConfig()` requires production + `ANALYTICS_ENABLED=true` + valid `GA_MEASUREMENT_ID`; consent UI loads GA only after acceptance; local/staging/admin/preview do not load it | Entity property and privacy approval unavailable | Confirm the Entity property, set the ID through approved secret/configuration handling, then obtain explicit production collection approval |
| INF-12 | Blocked — property unverified | No Entity Search Console property | Unrelated `karti.pro` property was not used; no sitemap submitted | Confirmed production domain/property and owner verification | Verify the Entity property only after production host approval; submit production sitemap once |
| INF-13 | Blocked — not created | No production Worker, D1, R2, Access, domain or backup identity | No production changes attempted | Staging acceptance, owner approvals, billing/quota and domain inputs | Create separate production resources only after staging gates pass |
| INF-14 | Blocked — not deployed | No protected production-candidate URL/version | No production deployment or public launch | INF-13 plus explicit approval to attach a protected candidate host | Deploy exact accepted SHA with noindex, protection, no analytics and no real collection |
| INF-15 | Partial — CI/observability baseline exists | GitHub Actions run `49647595401` for the prior remote baseline; Task 08 commits await CI; no deployment workflow or hosted Worker telemetry identity | CI is exact-SHA and manual-independent; local `cf` observability config exists | Cloudflare account, supported deploy command and environment secrets unavailable | Verify fresh Task 08 CI after synchronisation; add/enable manual exact-SHA staging/prod deployment only after account identity is confirmed |
| INF-16 | Blocked — no remote recovery exercise | Local migrations/seed only; no remote D1/R2 backup | No production database or bucket was accessed | Disposable authorised remote environment and retention/backup plan | Export/restore staging or disposable resources without overwriting production |
| INF-GATE | Blocked | No hosted environment is accepted | GitHub/CI and local checks are verified; external infrastructure evidence is absent | INF-02–INF-16 owner/provider actions | Keep D4, D6 and D7 gates open until the original authenticated, staging, backup, provider and owner-approval criteria pass |

## Configuration and cost notes

- No secrets, API keys, browser tokens, customer exports, database dumps or generated remote state are stored in this repository.
- No paid plan was enabled, upgraded or assumed. Cloudflare plan, quotas, Resend plan and provider costs remain unverified until the owner authenticates the intended accounts.
- Proposed resource names remain proposals only: `entity-technologies-staging`, `entity-technologies-staging-db`, `entity-technologies-staging-media`, and corresponding production names. Do not create duplicates without checking the authenticated account.
- The application keeps contact collection behind `CONTACT_SUBMISSIONS_ENABLED=true` and `CONTACT_PRIVACY_APPROVED=true`, with Turnstile, Resend and rate-limit configuration required. No real collection was enabled.

## Owner actions required to continue

1. Authenticate the intended Cloudflare account in the existing `ilyas` profile or authorise the CLI; confirm account identity, plan/quota and project ownership.
2. Confirm staging hostname, approved administrator identity/recovery owner, and separate staging Worker/D1/private R2 resources.
3. Provide approved Turnstile staging configuration, Resend verified sender/domain, test recipient/mailbox and privacy approval through the secrets/configuration mechanism; do not paste secrets into chat.
4. Confirm the exact client domain and DNS owner. Approve any later custom-domain/cutover action separately and preserve MX, SPF, DKIM and DMARC.
5. Confirm the Entity GA4 property and privacy approval before setting `ANALYTICS_ENABLED=true`; confirm the Entity Search Console property only after the production host is approved.
6. Approve the staging migration, synthetic content/media/offer tests, disposable backup/restore exercise and protected production-candidate deployment. Public launch remains a separate decision.
