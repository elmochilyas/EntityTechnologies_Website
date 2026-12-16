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
| Turnstile | A dedicated managed staging widget was created for the confirmed workers.dev hostname; no secret was retrieved or stored | CLI create/get metadata and the Cloudflare Turnstile dashboard both show `Entity Technologies Staging Contact`, sitekey `0x4AAAAAAGyXcd-XNL6G3LLl`, one hostname and no pre-clearance; contact collection remains disabled |
| DNS | No Entity domain was present in the accessible zones; no zone or record was changed | Owner-provided zone inventory and read-only checks |
| Cloudflare MCP connection | The connected Cloudflare MCP session is scoped to the unrelated Peri Peri Grill account and cannot access the authorised personal staging account | A read-only Turnstile list returned the session-account restriction; the authenticated local CLI remains the verified path for account `92044a4372d323b58bc6578e6a308c0e` |
| Google Analytics / Search Console | The authenticated browser context exposed unrelated Peri Peri Grill properties only; no Entity property was created or reused | Analytics showed measurement ID `G-XJ5SS9K3BR`; Search Console showed `periperi.ma`; both were left untouched and no data collection or sitemap submission occurred |
| Resend | Registration, domain verification, team invitation and pricing workflows were inspected without creating an account, entering an identity, verifying a domain or selecting a plan | Official signup, domain, team and pricing pages; no email, API key, invitation or billing change was made |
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
| Turnstile | Personal Cloudflare account authorised for temporary staging only; widget `0x4AAAAAAGyXcd-XNL6G3LLl` is restricted to `entity-technologies-staging.elmochilyas.workers.dev` | Client-owned Cloudflare account for production | Sitekey/configuration maintainer with least privilege | Client Cloudflare administrator invitation pending for production | Turnstile widget creation has no separate charge; no billing change | Managed staging widget metadata verified; secret deliberately not retrieved because no Worker is deployed; contact collection remains disabled | Client supplies the verified production domain and privacy/collection approval; then create a separate production widget and store its secret in the Worker secret store |
| Resend | No verified Entity provider account connected; no signup was submitted | Client-owned Resend account/team | Domain/integration maintainer | Verified client mail administrator invitation after account creation | Free: $0/month, 3,000 emails/month, 100/day and 3 domains; Pro observed at $20/month for 50,000/month; Scale at $90/month for 100,000/month; no paid plan selected | Official signup, team, domain and pricing workflows inspected; domain verification is required before sending and new teams require a paid plan | Client creates/owns the account, verifies sender domain/DKIM/SPF/DMARC, chooses any plan, invites the verified engineering identity and supplies approved From, Reply-To, recipient and test mailbox |
| Google Analytics 4 | No Entity property; the authenticated browser showed unrelated Peri Peri Grill property context and it was not reused | Client-owned Google property | Analyst/developer access after invitation | Invite a verified engineering Google identity with the least property role needed | No Entity collection or billing change | Consent-gated adapter is disabled by default and staging remains off | Client creates or authorises the Entity property, confirms approved production origin and privacy/consent basis, then shares the measurement ID/access |
| Google Search Console | No Entity property; the authenticated browser showed unrelated `periperi.ma` and it was not touched | Client-owned Search Console property | Owner/full user or delegated verification access | Client verifies the approved production domain/property and invites the engineering identity | Free service; no Entity property action taken | No sitemap submitted | Client supplies the exact production domain and completes DNS/HTML/Google Analytics verification after domain approval |
| GitHub repository / CI | Existing repository and authorised engineering push access | Client-owned organisation/repository | Maintainer/deployer with least privilege | Invite verified client GitHub identity or team; do not create a guessed account | GitHub plan and billing not changed | `main` synchronised; exact-SHA CI passed; deployment workflow remains separate | Client confirms repository ownership/team and approves deployment environment permissions |
| Entity domain / DNS | No Entity zone is present in accessible Cloudflare accounts | Client-owned registrar and DNS account | DNS maintainer only during approved cutover | Client grants delegated DNS access after domain identity is verified | Unknown; no DNS or nameserver changes | No custom domain, DNS record or mail record changed | Client supplies exact domain and current DNS/mail snapshot, then separately approves cutover |

## Provider onboarding workflow prepared

The remaining provider work is prepared around client ownership, not shared credentials. The exact production owner email, company/domain identity and legal/billing details were not supplied, so no account creation or invitation that would bind ownership to a guessed identity was submitted.

| Provider | Prepared workflow | Minimum client action |
|---|---|---|
| Cloudflare | Create/sign in to the client-owned Cloudflare account with the client’s verified identity; add the engineering identity through Members with scoped roles (Workers/D1/R2/Turnstile/Zero Trust as required), then create production resources inside that account. The current personal account remains staging-only. | Confirm the exact client owner email, complete identity/email verification, accept the invitation or create the account, and enter payment details only in Cloudflare’s own checkout if R2/Zero Trust activation requires it. |
| Resend | Create the client-owned account; the default team is created on signup. Existing team invitations are sent from Team Settings → Invite with a role; a new team is a paid feature. Add and verify the sending domain before any send. | Complete signup/email verification, verify the exact sending domain’s DNS records, choose an approved plan if the free allowance is insufficient, invite the verified engineering identity, and approve the sender/recipient/test mailbox. |
| Google Analytics | Create a dedicated Entity property and web data stream under the client’s Google identity; provide the measurement ID only after privacy/consent approval. | Confirm the client Google identity, approved production origin and privacy basis; create/authorise the property and invite engineering access. |
| Search Console | Create a Domain or URL-prefix property for the exact approved production host and use the client-controlled verification method. Submit the sitemap only after production host approval. | Supply the exact domain and complete DNS, HTML or Google Analytics verification; invite engineering access. |
| GitHub | Keep the existing repository and CI; invite a verified client GitHub identity or organisation team with the minimum repository/environment permissions. | Confirm the client repository owner/team and accept the invitation; no new guessed account is created. |

No passwords, API keys, payment details, client exports or session credentials are recorded here.

## Dedicated staging resources

| Resource | Actual state | Identifier / URL |
|---|---|---|
| Worker | Configuration and dry-run verified; not deployed because the R2 binding is absent and the Access plan is not active | `entity-technologies-staging`; intended URL `https://entity-technologies-staging.elmochilyas.workers.dev` |
| D1 | Created in the personal account, production version, `WEUR`, read replication disabled | `entity-technologies-staging-db`; `03d3a935-8374-4c04-a382-693f0ce11f23` |
| R2 | Not created; creation is blocked by account-level R2 enablement | `entity-technologies-staging-media` remains reserved in `cloudflare.config.ts` only |
| Access organisation | Created in the personal account; plan activation remains pending | `Entity Technologies Staging`; auth domain `sparkling-glitter-22b1.cloudflareaccess.com` |
| Access application | Created and configured for the entire workers.dev hostname; not live until a Worker is deployed and the Zero Trust plan is active | App ID `332df7df-9b15-4394-8d36-e27dca80c61f`; audience `5c904d3e6b856689c5d039247495d33da44110a235165e73e4f8ca997fea62cc` |
| Access policy | Reusable Allow policy attached at precedence 1; only the owner-approved administrator email is included | Policy ID `3f71c8fa-d416-4a25-bded-643235214828`; email `elmochilyas@gmail.com` |
| Turnstile widget | Dedicated managed widget for the exact staging workers.dev hostname; dashboard metadata shows one hostname and no pre-clearance | Sitekey `0x4AAAAAAGyXcd-XNL6G3LLl`; secret not stored or printed; backend siteverify remains pending until a Worker exists |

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

`cloudflare.config.ts` now evaluates an explicit `staging` mode. It binds the dedicated D1, the reserved private R2 bucket name, the staging environment and the confirmed workers.dev origin. Staging also keeps contact submissions and analytics disabled, includes the owner-approved administrator allowlist, records the issuer and audience returned by the actual Access application, and contains the host-restricted staging Turnstile sitekey. The sitekey and Access values are public configuration identifiers, not credentials; the Turnstile secret is not stored, and the application JWT verifier still fails closed when either Access value is absent and validates issuer, audience, signature, expiry and the server-side email allowlist.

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
| INF-09 | Partial | Dedicated managed staging widget `0x4AAAAAAGyXcd-XNL6G3LLl` is verified for the exact staging hostname; no secret was retrieved and contact gate remains disabled | Deploy a Worker, store the secret in the Worker secret store, run only an approved synthetic siteverify test, and create a separate production widget after the client domain is verified |
| INF-10 | Blocked | Resend signup, pricing, team invitation and domain-verification requirements were inspected; no account, sender, recipient, API key, email or billing plan exists | Client creates/owns the account, verifies the sending domain, selects an approved plan if needed, invites the verified engineering identity and approves one synthetic receipt target |
| INF-11 | Partial | GA4 remains production-only, consent-gated and disabled; the visible Google property/measurement ID belonged to unrelated Peri Peri Grill context and was not reused | Client creates or authorises the Entity property and privacy/consent basis, then supplies the approved measurement ID/access |
| INF-12 | Blocked | Only unrelated `periperi.ma` Search Console context was visible; no Entity property or sitemap action exists | Client supplies and verifies the exact production domain, then grants the least required Search Console access |
| INF-13 | Blocked | No verified client owner identity, client domain or client-owned production project scope is available; Cloudflare member/invite UI was inspected but no invitation was sent | Client supplies the verified owner identity/domain, creates or accepts the dedicated account invitations, and authorises any required billing; then create separate production resources |
| INF-14 | Blocked | No production candidate | Deploy only after production approvals |
| INF-15 | Partial | Exact-SHA CI exists; staging dry-run and local observability config verified | Add a manual deployment step only after provider secrets and Access are ready |
| INF-16 | Blocked | No R2 and no remote recovery exercise | Exercise disposable D1/R2 backup and restoration after R2 enablement |
| INF-GATE | Blocked | D1 and Access configuration are ready, but a public Worker cannot safely be exposed without the R2 binding and active Access plan | Keep staging and production gates closed until R2/Access activation and live verification pass |

## Cost and billing status

No paid plan was upgraded and no payment method, checkout agreement or charge was submitted. The authenticated CLI subscription inventory returned only the unrelated `tyebliya.com` Free subscription; it did not show Entity R2 or Zero Trust subscriptions. The R2 and Zero Trust dashboards both displayed $0 base pricing/free allowances but required a payment method and authorisation for usage above those allowances before activation. The billing-history endpoint is not readable with the available OAuth session, so no actual spend is claimed.

Current official reference limits/prices to confirm in the Dashboard are: Workers Free includes 100,000 requests/day and Workers Paid starts at $5/month; D1 Free includes 10 databases, 5 million rows read/day, 100,000 rows written/day and 5 GB storage; R2 includes 10 GB-month, 1 million Class A and 10 million Class B operations per month, with usage pricing beyond that; Cloudflare Zero Trust Access has a free plan for teams under 50 users. The Resend pricing page observed Free at $0/month (3,000 emails/month, 100/day, 3 domains), Pro at $20/month (50,000/month) and Scale at $90/month (100,000/month); no Resend account or paid plan was created. See the [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [Zero Trust pricing](https://www.cloudflare.com/plans/zero-trust-services/) and [Resend pricing](https://resend.com/pricing) pages. R2 and Zero Trust account enablement may still require the owner to complete account enrolment or billing details even when usage remains within free allowances.

## Exact owner actions to unblock deployment

1. In the preserved R2 checkout, enter payment details and authorise overage billing only if the account owner approves the displayed usage-based terms. No card details should be shared in chat. After activation, create `entity-technologies-staging-media` and verify it is private.
2. In the preserved Zero Trust Free checkout, enter payment details and authorise overage billing only if the account owner approves the displayed terms. The organisation already exists; the plan is not claimed active until the checkout completes.
3. The whole-host application and owner-only policy already exist. Keep the captured issuer `https://sparkling-glitter-22b1.cloudflareaccess.com` and audience `5c904d3e6b856689c5d039247495d33da44110a235165e73e4f8ca997fea62cc`; do not replace them with guessed values.
4. Deploy the accepted SHA only after R2 exists and Access plan enforcement is active. Keep the existing application JWT verification and admin allowlist active.
5. Perform the positive/negative Access checks, D1 query, R2 upload/read/publication check, noindex check and alternate-host rejection before any custom-domain discussion.
6. For production, verify the client’s legal owner identity and send the official team invitations to that verified identity. Create separate production Worker/D1/R2/Access resources only under the client-owned account; do not promote or rename staging resources.
7. For Turnstile, no client action is needed for the disposable staging sitekey itself. The next technical action is Worker deployment plus secret storage and an approved synthetic verification; production requires the exact client domain first.
8. For Google, do not use the visible Peri Peri Grill Analytics or `periperi.ma` Search Console properties. The client must provide a verified Google identity and exact production domain before dedicated Entity properties can be created or verified.
9. For Resend, the client must own the account and sending domain. The provider’s observed free allowance is available without a paid plan, but signup/email verification and domain DNS verification remain unavoidable; paid plan selection and overage billing remain client decisions.

No production domain, existing zone, unrelated Worker, Peri Peri resource, KARTI resource, analytics property or contact recipient was changed.
