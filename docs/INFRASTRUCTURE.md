# Infrastructure inventory — Task 08

Updated: 16 December 2026 (Africa/Casablanca)

This is the non-secret infrastructure record for Entity Technologies. The personal Cloudflare account was explicitly authorised by the owner for isolated staging work. Existing zones and the unrelated `tyebliya-web` Worker were read only. No DNS, production resource, billing-plan upgrade or public deployment was performed. The owner has now authorised the team to prepare client-owned production resources where the required client identity and provider access are available; no guessed identity or shared credential is used.

## Observed account state

| Area | Observed state | Evidence |
|---|---|---|
| Cloudflare CLI | Local `cf` CLI `1.1.0` authenticated as the owner through OAuth | `npx --no-install cf auth whoami`; account `92044a4372d323b58bc6578e6a308c0e` selected explicitly for every remote command |
| Existing Workers | Only unrelated `tyebliya-web` was returned; it has the existing `tyebliya.com` and `staging.tyebliya.com` domains | `cf workers scripts search`, `cf workers get tyebliya-web`; no change made |
| Existing D1 | No D1 database existed in the personal account before this task | `cf d1 list --per-page 100` |
| Workers.dev | Account subdomain is `elmochilyas.workers.dev`; the Entity hostname is configured as `entity-technologies-staging.elmochilyas.workers.dev` but is not live until deployment | `cf workers get tyebliya-web` returned the account subdomain |
| R2 | R2 is not activated for the personal account; the Dashboard reached secure billing checkout and required a payment method plus overage authorisation | `cf r2 buckets list` returned `[10042]`; no card, agreement or activation was submitted |
| Zero Trust / Access | A Zero Trust organisation, whole-host application and owner-only reusable policy now exist, but the Free plan checkout is not activated; the Dashboard requires billing details and overage authorisation | `cf zero-trust organization get`, `cf zero-trust access applications list`, and `cf accounts subscriptions get`; no card, agreement or activation was submitted |
| DNS | No Entity domain was present in the accessible zones; no zone or record was changed | Owner-provided zone inventory and read-only checks |
| GitHub / CI | Task 08 configuration commit `d9eb3addacac3a420155b5260588c0c9cbd43ef3` passed exact-SHA Actions run `49766818226`; the subsequent documentation-only tracker refresh is separately CI-gated | `.github/workflows/ci.yml` and exact-SHA GitHub Actions runs |

## Account ownership inventory

This table is the central non-secret ownership record. “Client-owned” means a dedicated account or project under the client’s verified identity, not a resource created under a developer’s personal login. No invitation is sent until the recipient identity is confirmed.

| Service / project | Current owner | Intended production owner | Developer access role | Required invitation | Current plan / billing | Configuration status | Remaining client action |
|---|---|---|---|---|---|---|---|
| Cloudflare Entity staging account resources | Personal Cloudflare account authorised for temporary isolated staging | Client-owned Cloudflare account/project | Deployment and maintenance access remains with the engineering owner for staging | No production ownership transfer yet; client identity is not supplied | Account subscription inventory shows only the unrelated Tyebliya Free zone; Entity R2 and Zero Trust activation are incomplete | Staging D1, Access organisation/app/policy prepared; Worker and R2 pending | Complete secure billing checkout for R2 and Zero Trust if the owner approves the displayed usage-based overage terms |
| Worker `entity-technologies-staging` | Not deployed; reserved in the authorised personal account | Client-owned production Worker | Maintainer/deployer after client invitation or scoped token | Client Cloudflare administrator invitation once production account exists | No Worker subscription or charge made | Explicit staging mode and dry-run pass; no hosted version | Confirm R2 and Access activation, then allow the protected deployment workflow |
| D1 `entity-technologies-staging-db` | Authorised personal Cloudflare account | Dedicated client-owned production D1 | Database migration/deployment maintainer | Client account/team invitation pending | D1 account/product pricing not activated separately in this inventory | Three migrations and approved baseline seed applied; 5 pages, 47 sections, 0 offers, 0 enquiries, 0 media | Accept staging data review; create separate production D1 only after staging acceptance |
| R2 `entity-technologies-staging-media` | Not created; bucket name reserved only | Dedicated client-owned production R2 bucket | Private-bucket maintainer with least-privilege deployment access | Client account/team invitation pending | R2 activation requires payment method and overage authorisation; no payment submitted | Binding reserved; no objects or public endpoint | Owner completes secure checkout; then create private bucket and verify controlled media routes |
| Cloudflare Access / Zero Trust | Personal Cloudflare account; organisation `Entity Technologies Staging` | Client-owned Zero Trust organisation | Access administrator/deployment maintainer | Client team invitation after production account creation | Free plan checkout not activated; no charge submitted | Whole-host app and owner-only reusable policy configured; issuer and audience captured | Complete secure checkout if approved, then verify real login and negative access behaviour |
| Turnstile | No Entity sitekey/account configuration connected | Client-owned Cloudflare account | Sitekey/configuration maintainer | Client Cloudflare administrator invitation pending | Not configured; no usage or billing change | Server-side contract exists; staging contact collection remains disabled | Approve privacy/collection test, then create host-restricted staging and production keys |
| Resend | No verified Entity provider account connected | Client-owned Resend account | Domain/integration maintainer | Verified client mail administrator invitation pending | Plan and quota unverified; no email sent | Adapter and retry state implemented; no live sender/recipient | Client verifies sender domain, From, Reply-To, recipient and test mailbox |
| Google Analytics 4 | No Entity property verified; unrelated properties were not reused | Client-owned Google property | Analyst/developer access after invitation | Invite verified client Google identity with appropriate property role | Not configured; no Entity collection | Consent-gated adapter is disabled by default | Client creates/authorises Entity property and approves privacy/measurement ID |
| Google Search Console | No Entity property verified | Client-owned Search Console property | Owner/full user or delegated verification access | Client verifies the approved production domain/property | Free service; no Entity property action taken | No sitemap submitted | Client authorises domain property after production host approval |
| GitHub repository / CI | Existing repository and authorised engineering push access | Client-owned organisation/repository | Maintainer/deployer with least privilege | Invite verified client GitHub identity or team; do not create a guessed account | GitHub plan and billing not changed | `main` synchronised; exact-SHA CI passed; deployment workflow remains separate | Client confirms repository ownership/team and approves deployment environment permissions |
| Entity domain / DNS | No Entity zone is present in accessible Cloudflare accounts | Client-owned registrar and DNS account | DNS maintainer only during approved cutover | Client grants delegated DNS access after domain identity is verified | Unknown; no DNS or nameserver changes | No custom domain, DNS record or mail record changed | Client supplies exact domain and current DNS/mail snapshot, then separately approves cutover |

## Dedicated staging resources

| Resource | Actual state | Identifier / URL |
|---|---|---|
| Worker | Configuration and dry-run verified; not deployed because the R2 binding is absent and the Access plan is not active | `entity-technologies-staging`; intended URL `https://entity-technologies-staging.elmochilyas.workers.dev` |
| D1 | Created in the personal account, production version, `WEUR`, read replication disabled | `entity-technologies-staging-db`; `03d3a935-8374-4c04-a382-693f0ce11f23` |
| R2 | Not created; creation is blocked by account-level R2 enablement | `entity-technologies-staging-media` remains reserved in `cloudflare.config.ts` only |
| Access organisation | Created in the personal account; plan activation remains pending | `Entity Technologies Staging`; auth domain `sparkling-glitter-22b1.cloudflareaccess.com` |
| Access application | Created and configured for the entire workers.dev hostname; not live until a Worker is deployed and the Zero Trust plan is active | App ID `332df7df-9b15-4394-8d36-e27dca80c61f`; audience `5c904d3e6b856689c5d039247495d33da44110a235165e73e4f8ca997fea62cc` |
| Access policy | Reusable Allow policy attached at precedence 1; only the owner-approved administrator email is included | Policy ID `3f71c8fa-d416-4a25-bded-643235214828`; email `elmochilyas@gmail.com` |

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

`cloudflare.config.ts` now evaluates an explicit `staging` mode. It binds the dedicated D1, the reserved private R2 bucket name, the staging environment and the confirmed workers.dev origin. Staging also keeps contact submissions and analytics disabled, includes the owner-approved administrator allowlist, and records the issuer and audience returned by the actual Access application. The values are public configuration identifiers, not credentials; the application JWT verifier still fails closed when either is absent and validates issuer, audience, signature, expiry and the server-side email allowlist.

The command below built the complete staging bundle and confirmed its intended bindings without deployment or provisioning:

```text
npx --no-install cf deploy --mode staging --dry-run --no-provision
```

## INF tracker

| ID | Status | Evidence / actual state | Remaining action |
|---|---|---|---|
| INF-01 | Complete for Cloudflare scope | OAuth identity, personal account, existing Worker inventory, D1 inventory and workers.dev subdomain recorded | Continue provider/domain/Google identity checks separately |
| INF-02 | Partial | Dedicated D1 exists; Access organisation/app/policy are configured; staging Worker is not deployed and R2/Zero Trust plan activation is incomplete | Complete owner billing checkout if approved, enable R2, then deploy the protected Worker |
| INF-03 | Complete | Three migrations and 45-statement approved baseline seed applied; schema and counts verified | Repeat only if migration files change |
| INF-04 | Blocked | R2 bucket list/create cannot run while R2 is disabled; secure checkout requires payment method and overage authorisation | Owner completes the R2 checkout in the preserved Cloudflare screen if approved; then create the named private bucket and test controlled media paths |
| INF-05 | Partial / billing blocked | Zero Trust organisation, whole-host application, owner-only reusable policy and exact issuer/audience exist; Free plan checkout still requires billing details and overage authorisation | Owner completes the preserved Zero Trust Free checkout if approved; then verify enforcement after deployment |
| INF-06 | Blocked | No live URL or Worker version; staging dry-run passed; deployment would fail safely while the R2 binding is absent | Create R2, complete Access plan activation, then deploy the exact accepted Git SHA |
| INF-07 | Blocked | No live Access session; local negative auth checks remain valid | Verify owner login, admin JWT issuer/audience, CMS preview/publish and unauthorised rejection |
| INF-08 | Blocked | Entity domain absent; no DNS was changed | Owner supplies and separately approves any future custom-domain cutover |
| INF-09 | Partial | Contact gate is explicitly disabled in staging config | Configure approved staging Turnstile only if synthetic collection is later authorised |
| INF-10 | Blocked | No Resend sender, recipient or mailbox verification | Owner supplies provider configuration and approves one synthetic receipt test |
| INF-11 | Partial | GA4 remains production-only, consent-gated and disabled | Confirm Entity property and privacy approval before production configuration |
| INF-12 | Blocked | No Entity Search Console property | Verify only after a production host is approved |
| INF-13 | Blocked | No client-owned production account identity, domain or production resource scope has been supplied | Verify client owner identity and invitations; create separate production resources only after protected staging acceptance |
| INF-14 | Blocked | No production candidate | Deploy only after production approvals |
| INF-15 | Partial | Exact-SHA CI exists; staging dry-run and local observability config verified | Add a manual deployment step only after provider secrets and Access are ready |
| INF-16 | Blocked | No R2 and no remote recovery exercise | Exercise disposable D1/R2 backup and restoration after R2 enablement |
| INF-GATE | Blocked | D1 and Access configuration are ready, but a public Worker cannot safely be exposed without the R2 binding and active Access plan | Keep staging and production gates closed until R2/Access activation and live verification pass |

## Cost and billing status

No paid plan was upgraded and no payment method, checkout agreement or charge was submitted. The authenticated CLI subscription inventory returned only the unrelated `tyebliya.com` Free subscription; it did not show Entity R2 or Zero Trust subscriptions. The R2 and Zero Trust dashboards both displayed $0 base pricing/free allowances but required a payment method and authorisation for usage above those allowances before activation. The billing-history endpoint is not readable with the available OAuth session, so no actual spend is claimed.

Current official reference limits/prices to confirm in the Dashboard are: Workers Free includes 100,000 requests/day and Workers Paid starts at $5/month; D1 Free includes 10 databases, 5 million rows read/day, 100,000 rows written/day and 5 GB storage; R2 includes 10 GB-month, 1 million Class A and 10 million Class B operations per month, with usage pricing beyond that; Cloudflare Zero Trust Access has a free plan for teams under 50 users. See the [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/) and [Zero Trust pricing](https://www.cloudflare.com/plans/zero-trust-services/) pages. R2 account enablement may still require the owner to complete account enrolment or billing details even when usage remains within free allowances.

## Exact owner actions to unblock deployment

1. In the preserved R2 checkout, enter payment details and authorise overage billing only if the account owner approves the displayed usage-based terms. No card details should be shared in chat. After activation, create `entity-technologies-staging-media` and verify it is private.
2. In the preserved Zero Trust Free checkout, enter payment details and authorise overage billing only if the account owner approves the displayed terms. The organisation already exists; the plan is not claimed active until the checkout completes.
3. The whole-host application and owner-only policy already exist. Keep the captured issuer `https://sparkling-glitter-22b1.cloudflareaccess.com` and audience `5c904d3e6b856689c5d039247495d33da44110a235165e73e4f8ca997fea62cc`; do not replace them with guessed values.
4. Deploy the accepted SHA only after R2 exists and Access plan enforcement is active. Keep the existing application JWT verification and admin allowlist active.
5. Perform the positive/negative Access checks, D1 query, R2 upload/read/publication check, noindex check and alternate-host rejection before any custom-domain discussion.
6. For production, verify the client’s legal owner identity and send the official team invitations to that verified identity. Create separate production Worker/D1/R2/Access resources only under the client-owned account; do not promote or rename staging resources.

No production domain, existing zone, unrelated Worker, Peri Peri resource, KARTI resource, analytics property or contact recipient was changed.
