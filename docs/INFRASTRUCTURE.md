# Infrastructure inventory — Task 08

Updated: 16 December 2026 (Africa/Casablanca)

This is the non-secret infrastructure record for Entity Technologies. The personal Cloudflare account was explicitly authorised by the owner for isolated staging work. Existing zones and the unrelated `tyebliya-web` Worker were read only. No DNS, production, billing-plan upgrade or public deployment was performed.

## Observed account state

| Area | Observed state | Evidence |
|---|---|---|
| Cloudflare CLI | Local `cf` CLI `1.1.0` authenticated as the owner through OAuth | `npx --no-install cf auth whoami`; account `92044a4372d323b58bc6578e6a308c0e` selected explicitly for every remote command |
| Existing Workers | Only unrelated `tyebliya-web` was returned; it has the existing `tyebliya.com` and `staging.tyebliya.com` domains | `cf workers scripts search`, `cf workers get tyebliya-web`; no change made |
| Existing D1 | No D1 database existed in the personal account before this task | `cf d1 list --per-page 100` |
| Workers.dev | Account subdomain is `elmochilyas.workers.dev`; the Entity hostname is configured as `entity-technologies-staging.elmochilyas.workers.dev` but is not live until deployment | `cf workers get tyebliya-web` returned the account subdomain |
| R2 | R2 is not enabled for the personal account | `cf r2 buckets list` returned `[10042] Please enable R2 through the Cloudflare Dashboard` |
| Zero Trust / Access | Access is not enabled for the personal account | `cf zero-trust access applications list` returned `[9999] access.api.error.not_enabled` |
| DNS | No Entity domain was present in the accessible zones; no zone or record was changed | Owner-provided zone inventory and read-only checks |
| GitHub / CI | `main` contains exact SHA `55ee68e4ceaf82836122ee1dd2483d85fcef344d`; run `49759917451` passed all workflow steps | `.github/workflows/ci.yml` and exact-SHA GitHub Actions run |

## Dedicated staging resources

| Resource | Actual state | Identifier / URL |
|---|---|---|
| Worker | Configuration and dry-run verified; not deployed because R2 and Access are not enabled | `entity-technologies-staging`; intended URL `https://entity-technologies-staging.elmochilyas.workers.dev` |
| D1 | Created in the personal account, production version, `WEUR`, read replication disabled | `entity-technologies-staging-db`; `03d3a935-8374-4c04-a382-693f0ce11f23` |
| R2 | Not created; creation is blocked by account-level R2 enablement | `entity-technologies-staging-media` remains reserved in `cloudflare.config.ts` only |
| Access application | Not created; creation is blocked by account-level Zero Trust enablement | Whole-host application remains pending for the intended workers.dev hostname |

## D1 migration and seed evidence

Remote migrations were applied to database `03d3a935-8374-4c04-a382-693f0ce11f23` in order:

1. `0001_initial.sql` — applied successfully.
2. `0002_admin_cas.sql` — applied successfully.
3. `0003_task05.sql` — applied successfully.

The approved baseline seed was then applied idempotently as 45 remote `cf d1 raw` statements. The local-only `PRAGMA foreign_keys` statement was intentionally omitted; no content was changed beyond the reviewed seed file.

Read-only verification returned:

| Table | Rows |
|---|---:|
| `pages` | 5 |
| `page_sections` | 47 |
| `offers` | 0 |
| `enquiries` | 0 |
| `media` | 0 |

The remote `d1_migrations` table contains all three migration names. No fake enquiries, media objects or commercial offers were inserted.

## Application configuration

`cloudflare.config.ts` now evaluates an explicit `staging` mode. It binds the dedicated D1, the reserved private R2 bucket name, the staging environment and the confirmed workers.dev origin. Staging also keeps contact submissions and analytics disabled and includes the owner-approved administrator allowlist. `ACCESS_ISSUER` and `ACCESS_AUD` are intentionally not guessed; they must be supplied after the Access application exists. The application JWT verifier therefore remains fail-closed.

The command below built the complete staging bundle and confirmed its intended bindings without deployment or provisioning:

```text
npx --no-install cf deploy --mode staging --dry-run --no-provision
```

## INF tracker

| ID | Status | Evidence / actual state | Remaining action |
|---|---|---|---|
| INF-01 | Complete for Cloudflare scope | OAuth identity, personal account, existing Worker inventory, D1 inventory and workers.dev subdomain recorded | Continue provider/domain/Google identity checks separately |
| INF-02 | Partial | Dedicated D1 exists; staging Worker is configured but not deployed; R2 and Access are account-blocked | Enable R2 and Access, then deploy the protected Worker |
| INF-03 | Complete | Three migrations and 45-statement approved baseline seed applied; schema and counts verified | Repeat only if migration files change |
| INF-04 | Blocked | R2 bucket list/create cannot run while R2 is disabled | Owner enables R2 in the personal Cloudflare Dashboard; then create the named private bucket and test controlled media paths |
| INF-05 | Blocked | Access API reports `access.api.error.not_enabled`; no issuer/audience/policy exists | Owner enables Zero Trust/Access, creates the organisation, then configure a whole-host email allow policy for the approved administrator |
| INF-06 | Blocked | No live URL or Worker version; staging dry-run passed | Deploy the exact accepted Git SHA only after R2 and Access are ready |
| INF-07 | Blocked | No live Access session; local negative auth checks remain valid | Verify owner login, admin JWT issuer/audience, CMS preview/publish and unauthorised rejection |
| INF-08 | Blocked | Entity domain absent; no DNS was changed | Owner supplies and separately approves any future custom-domain cutover |
| INF-09 | Partial | Contact gate is explicitly disabled in staging config | Configure approved staging Turnstile only if synthetic collection is later authorised |
| INF-10 | Blocked | No Resend sender, recipient or mailbox verification | Owner supplies provider configuration and approves one synthetic receipt test |
| INF-11 | Partial | GA4 remains production-only, consent-gated and disabled | Confirm Entity property and privacy approval before production configuration |
| INF-12 | Blocked | No Entity Search Console property | Verify only after a production host is approved |
| INF-13 | Blocked | No production resources or backup identity | Create only after staging acceptance |
| INF-14 | Blocked | No production candidate | Deploy only after production approvals |
| INF-15 | Partial | Exact-SHA CI exists; staging dry-run and local observability config verified | Add a manual deployment step only after provider secrets and Access are ready |
| INF-16 | Blocked | No R2 and no remote recovery exercise | Exercise disposable D1/R2 backup and restoration after R2 enablement |
| INF-GATE | Blocked | D1 is ready, but a public Worker cannot safely be exposed without R2 and Access | Keep staging and production gates closed until both account products are enabled and live verification passes |

## Cost and billing status

No paid plan was upgraded and no invoice or charge was observable through the authenticated CLI. The billing-history endpoint returned a permissions error for this OAuth session, so the account’s actual plan and current spend are not claimed.

Current official reference limits/prices to confirm in the Dashboard are: Workers Free includes 100,000 requests/day and Workers Paid starts at $5/month; D1 Free includes 10 databases, 5 million rows read/day, 100,000 rows written/day and 5 GB storage; R2 includes 10 GB-month, 1 million Class A and 10 million Class B operations per month, with usage pricing beyond that; Cloudflare Zero Trust Access has a free plan for teams under 50 users. See the [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/) and [Zero Trust pricing](https://www.cloudflare.com/plans/zero-trust-services/) pages. R2 account enablement may still require the owner to complete account enrolment or billing details even when usage remains within free allowances.

## Exact owner actions to unblock deployment

1. In the personal Cloudflare account, enable R2 from the Cloudflare Dashboard. Do not upgrade the plan without separate approval. After enablement, create `entity-technologies-staging-media` and verify it is private.
2. In the personal account, open Zero Trust and complete the Access/Zero Trust organisation setup on the free plan if suitable. The current API error explicitly requires this enablement step.
3. After Access exists, create a self-hosted application for the entire `entity-technologies-staging.elmochilyas.workers.dev` hostname and an Allow policy for the owner-approved administrator address. Record the generated issuer and audience; do not guess either value.
4. Supply `ACCESS_ISSUER` and `ACCESS_AUD` through Worker secret/configuration commands, then deploy the accepted SHA. Keep the existing application JWT verification and admin allowlist active.
5. Perform the positive/negative Access checks, D1 query, R2 upload/read/publication check, noindex check and alternate-host rejection before any custom-domain discussion.

No production domain, existing zone, unrelated Worker, Peri Peri resource, KARTI resource, analytics property or contact recipient was changed.
