# Infrastructure inventory — Task 08

Updated: 23 December 2026 (UTC)

This is the non-secret infrastructure record for Entity Technologies. The personal Cloudflare account (`92044a4372d323b58bc6578e6a308c0e`) remains strictly for temporary isolated staging. Existing zones and unrelated projects (`tyebliya-web`, `Peri Peri Grill`, `periperi.ma`, `KARTI`) were left untouched. No live DNS changes, payment submissions, billing-plan upgrades, paid commitments, email dispatches, or public deployments were performed.

## Confirmed client details

| Field | Confirmed value | Notes |
|---|---|---|
| Company display name | Entity Technologies | Do not invent a legal suffix or registration number |
| Country / market | United Kingdom | Locale `en-GB`; currency `GBP`; reporting timezone `Europe/London` |
| Client owner email | `Shazad1210@googlemail.com` | Intended owner/administrator across production services |
| Customer enquiry recipient | `Enquiry@entitytechnologiesltd.co.uk` | Stored in server-side `ENQUIRY_RECIPIENT` config only; **not** confirmed as a public contact email |
| Temporary telephone | `07999090222` (`+447999090222`) | Client stated this will change soon; manage via `/admin/settings` (`site_settings.public_company.publicPhone`), do not hardcode |
| Proposed canonical domain | `https://www.entitytechnologiesltd.co.uk` | Recommendation pending owner/client approval |
| Secondary domain | `entitytechnologiesltd.com` | Proposed 301 redirect to canonical HTTPS host preserving paths and queries |
| Still missing | Business address, company registration number, permanent phone, public contact email confirmation, privacy/retention approval, registrar/DNS delegated access | Do not invent missing values |

## Infrastructure inventory

| Service | Account or resource name | Current owner | Intended owner | Developer role | Client role | Current plan | Billing status | Configuration status | Verification status | Invitation status | Remaining action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Cloudflare (staging) | Account `92044a4372d323b58bc6578e6a308c0e` (`elmochilyas@gmail.com`) | `elmochilyas@gmail.com` | Temporary staging only | Account Owner | None (do not invite client to personal account) | Free (only unrelated `tyebliya.com` Free subscription active) | R2 and Zero Trust Free checkouts still incomplete | Staging mode configured in `cloudflare.config.ts` | Verified via `cf auth whoami` and CLI checks (23 Dec 2026) | Not applicable | Complete R2 and Zero Trust checkouts in personal account if staging hosting is desired |
| Worker (staging) | `entity-technologies-staging` (`entity-technologies-staging.elmochilyas.workers.dev`) | `elmochilyas@gmail.com` | Temporary staging only | Deployer / Maintainer | None | Workers Free | No charge made | Configured; dry-run built | Not deployed (no live URL or version) | Not applicable | Deploy only after R2 bucket and Zero Trust plan activation |
| D1 (staging) | `entity-technologies-staging-db` (`03d3a935-8374-4c04-a382-693f0ce11f23`) | `elmochilyas@gmail.com` | Temporary staging only | Maintainer | None | D1 Free | No charge made | 3 migrations + 45-statement baseline seed applied | Verified 23 Dec 2026: 5 pages, 47 sections, 0 offers, 0 enquiries, 0 media (`WEUR`) | Not applicable | Preserve; do not reset or recreate |
| R2 (staging) | `entity-technologies-staging-media` (intended) | Not created | Temporary staging only | Maintainer | None | Not activated | Blocked: `[10042] Please enable R2 through the Cloudflare Dashboard` | Binding reserved in `cloudflare.config.ts` | Not created | Not applicable | Complete R2 checkout in Cloudflare Dashboard, then create private bucket |
| Zero Trust Access (staging) | Org `Entity Technologies Staging` (`sparkling-glitter-22b1.cloudflareaccess.com`); App `332df7df-9b15-4394-8d36-e27dca80c61f`; Policy `3f71c8fa-d416-4a25-bded-643235214828` | `elmochilyas@gmail.com` | Temporary staging only | Access Admin | None | Free plan checkout incomplete | Checkout requires billing details and overage authorisation | Whole-host app + owner-only Allow policy (`elmochilyas@gmail.com`); issuer & aud in `cloudflare.config.ts` | API metadata verified 23 Dec 2026; live enforcement untested | Not applicable | Complete Zero Trust Free checkout and verify live Access enforcement after deploy |
| Turnstile (staging) | `Entity Technologies Staging Contact` (`0x4AAAAAAGyXcd-XNL6G3LLl`) | `elmochilyas@gmail.com` | Temporary staging only | Maintainer | None | Free | No charge made | Managed mode, restricted to `entity-technologies-staging.elmochilyas.workers.dev`; sitekey in `cloudflare.config.ts`; secret not stored | API metadata verified 23 Dec 2026 | Not applicable | Store secret after Worker deploy; keep contact submissions disabled until approved |
| Cloudflare (production) | Dedicated `Entity Technologies` account (proposed) | Not created | `Shazad1210@googlemail.com` | Administrator / Deployer | Super Administrator / Billing Owner | Free (proposed) | Not started | Production `mode` prepared in `cloudflare.config.ts` | Blocked: browser login to `dash.cloudflare.com` via `accounts.google.com` requires user sign-in | Not sent | User signs in to `dash.cloudflare.com` (or client creates account & invites `elmochilyas@gmail.com`); then provision `entity-technologies-production-db`, private R2, Access app, and Turnstile widget |
| Resend | Dedicated Entity Technologies account/team (proposed) | Not created | `Shazad1210@googlemail.com` | Integration Maintainer | Account Owner / Billing | Free ($0/mo: 3,000 emails/mo, 100/day, 3 domains) | Not started | Recipient `Enquiry@entitytechnologiesltd.co.uk` in `cloudflare.config.ts` production mode; recommended subdomain `send.entitytechnologiesltd.co.uk` | Blocked: `resend.com` browser login via `accounts.google.com` requires user sign-in; live send disabled | Not sent | Client signs up at `https://resend.com/signup`, verifies `send.entitytechnologiesltd.co.uk` DNS, invites developer, supplies API key into Worker secrets |
| Google Analytics 4 | Account `Entity Technologies` (`421859515`); Property `Entity Technologies` (`571461018`); Web Stream `Entity Technologies Website` (`16612719112`); Measurement ID `G-JWKG5PX0XM` | Authenticated Google session (`elmochilyas@gmail.com`) | `Shazad1210@googlemail.com` | Editor / Analyst | Administrator | Free (GA4 standard) | No charge | UK / `Europe/London` / GBP; stream URL `https://www.entitytechnologiesltd.co.uk`; ID added to `cloudflare.config.ts` production mode with `ANALYTICS_ENABLED=false` | Created and IDs captured 23 Dec 2026 (`Peri Peri Grill` `G-XJ5SS9K3BR` untouched); privacy-gated adapter ready | Blocked (HTTP 401 on `analyticssuitefrontend-pa.clients6.google.com` when opening Access Management) | Re-authenticate Google session in browser pane and invite `Shazad1210@googlemail.com` as Administrator on Account `421859515` |
| Google Search Console (`.co.uk`) | Domain property `entitytechnologiesltd.co.uk` | Authenticated Google session (`elmochilyas@gmail.com`) | `Shazad1210@googlemail.com` | Delegated Owner / Full User | Verified Owner | Free | No charge | Added unverified; TXT record `google-site-verification=YXHAERHomsQH1tNrTQpDLXTDtXBkFPlmG9CtfCJKkbQ` captured | Unverified (live DNS untouched; `periperi.ma` untouched) | Blocked (GSC requires ownership verification before adding users) | Add TXT record at GoDaddy (or Cloudflare after DNS migration), verify property, then add `Shazad1210@googlemail.com` as Owner; submit sitemap only after launch approval |
| Google Search Console (`.com`) | Domain property `entitytechnologiesltd.com` | Authenticated Google session (`elmochilyas@gmail.com`) | `Shazad1210@googlemail.com` | Delegated Owner / Full User | Verified Owner | Free | No charge | Added unverified; TXT record `google-site-verification=iS2tbTW6gEJO99RQl859EtQC4IK3C1YSE18J4fkcYmQ` captured | Unverified (live DNS untouched) | Blocked (GSC requires ownership verification before adding users) | Add TXT record at GoDaddy (or Cloudflare after DNS migration), verify property, then add `Shazad1210@googlemail.com` as Owner |
| Domains & DNS | `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` | Client (GoDaddy) | Client (GoDaddy registrar; Cloudflare DNS proposed) | Delegate DNS access | Registrar & DNS Owner | Existing GoDaddy registration (exp. 23 Aug 2029) | Active | Read-only discovery completed 23 Dec 2026; **no DNS changes made** | Authoritative DoH/RDAP/TLS verified 23 Dec 2026 | Not sent | Request GoDaddy delegate access; migrate DNS to client-owned Cloudflare account preserving all Microsoft 365 records |
| GitHub / CI | `elmochilyas/EntityTechnologies_Website` | `elmochilyas` | Client org/repo or transferred ownership | Maintainer | Owner / Admin | Existing | Unchanged | `.github/workflows/ci.yml` active (no auto-deploy) | Prior tip `122adb6` passed run `49771186307` | Not sent | Confirm target repository ownership and invite verified client GitHub account |

## Phase B — Read-only domain and DNS discovery (23 December 2026)

Both domains are registered at **GoDaddy.com, LLC** and use **Microsoft 365** for email. Do **not** alter existing MX, SPF, DMARC, autodiscover, Microsoft verification, or Entra/Intune CNAME records during any migration.

### `entitytechnologiesltd.co.uk`
- **Registrar:** GoDaddy.com, LLC (`GODADDY`) via Nominet RDAP
- **Dates:** Registered `2026-08-23T22:42:36Z` · Expires `2029-08-23T22:42:36Z`
- **Status:** `client renew prohibited`, `client delete prohibited`, `client transfer prohibited`, `client update prohibited`
- **Nameservers:** `ns49.domaincontrol.com`, `ns50.domaincontrol.com` (GoDaddy DNS)
- **DNSSEC:** Unsigned (`delegationSigned: false`, `DS: NONE`)
- **Current web hosting:** GoDaddy Website Builder (`DPS/2.0.0+sha-6bd5096`, `eu-central-1`), HSTS preload (`max-age=63072000; includeSubDomains; preload`)
- **Current redirects:** `http://` -> 308 `https://entitytechnologiesltd.co.uk/`; `http(s)://www.entitytechnologiesltd.co.uk/<path>?<query>` -> 301 `https://entitytechnologiesltd.co.uk/<path>?<query>` (currently redirects **www to apex**, opposite of proposed canonical `www`)
- **TLS certificate:** `CN=entitytechnologiesltd.co.uk`, Issuer `GoDaddy TLS Intermediate CA DV - R1v1`, valid `2026-08-23` to `2027-03-09`
- **Key DNS records:**
  - `A`: `76.223.105.230`, `13.248.243.5` (TTL 3600)
  - `AAAA`: `2c0f:fa18:0:10::4cdf:69e6`, `2c0f:fa18:0:10::df8:f305`
  - `www` `CNAME`: `entitytechnologiesltd.co.uk.` (TTL 3600)
  - `MX`: `0 entitytechnologiesltd-co-uk.mail.protection.outlook.com.` (TTL 3600) — **Microsoft 365**
  - `TXT`: `"v=verifydomain MS=3968417"` and `"v=spf1 include:spf.protection.outlook.com -all"` (TTL 3600)
  - `_dmarc` `TXT`: `"v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;"` (TTL 3600)
  - `autodiscover` `CNAME`: `autodiscover.outlook.com.` (TTL 3600)
  - DKIM (`selector1`, `selector2`, `default`, `google`, `s1`, `s2`, `k1`, `dkim`): none publicly discoverable

### `entitytechnologiesltd.com`
- **Registrar:** GoDaddy.com, LLC (IANA ID 146) via Verisign RDAP
- **Dates:** Registered `2026-08-23T22:42:39Z` · Expires `2029-08-23T22:42:39Z`
- **Nameservers:** `ns77.domaincontrol.com`, `ns78.domaincontrol.com` (GoDaddy DNS)
- **DNSSEC:** Unsigned (`delegationSigned: false`, `DS: NONE`)
- **Current web hosting:** GoDaddy parking/lander stub (114 bytes: `window.location.href="/lander"`) on apex and `www` (both HTTP and HTTPS return 200)
- **TLS certificate:** `CN=entitytechnologiesltd.com`, Issuer `GoDaddy TLS Intermediate CA DV - R1v1`, valid `2026-08-24` to `2027-03-09`
- **Key DNS records:**
  - `A`: `3.33.130.190`, `15.197.148.33` (TTL 600)
  - `AAAA`: `2c0f:fa18:0:10::fc5:9421`, `2c0f:fa18:0:10::321:82be`
  - `www` `CNAME`: `entitytechnologiesltd.com.` (TTL 3600)
  - `MX`: `0 entitytechnologiesltd-com.mail.protection.outlook.com.` (TTL 3600) — **Microsoft 365**
  - `TXT`: `"v=spf1 include:spf.protection.outlook.com -all"` (TTL 3600)
  - `_dmarc` `TXT`: `"v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;"` (TTL 3600)
  - `autodiscover` `CNAME`: `autodiscover.outlook.com.` (TTL 3600)
  - `enterpriseenrollment` `CNAME`: `enterpriseenrollment-s.manage.microsoft.com.` (TTL 3600)
  - `enterpriseregistration` `CNAME`: `enterpriseregistration.windows.net.` (TTL 3600)
  - DKIM (`selector1`, `selector2`, `default`, `google`, `s1`, `s2`, `k1`, `dkim`): none publicly discoverable

### Recommended zero-downtime migration strategy
1. **Access:** Client grants GoDaddy **Delegate Access** (Products & Domains) to the engineering account — no password sharing required.
2. **Zone import (pre-cutover):** Inside the dedicated **client-owned** Cloudflare account, add both `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` (Free plan). Export the complete GoDaddy zone files first and verify **every** Microsoft 365 record (`MX`, `TXT` SPF & `MS=3968417`, `_dmarc`, `autodiscover`, `enterpriseenrollment`, `enterpriseregistration`) is replicated identically as **DNS-only** (grey cloud).
3. **Resend subdomain:** Add Resend DNS records on a dedicated subdomain `send.entitytechnologiesltd.co.uk` (MX/SPF/DKIM scoped to `send.` only) so the root Microsoft 365 `MX` and `SPF` records remain completely untouched.
4. **Search Console TXT verification:** Add both captured `google-site-verification=...` TXT records to the respective root domains.
5. **Nameserver switch:** Only after approval, update nameservers in GoDaddy from `domaincontrol.com` to Cloudflare's assigned nameservers. Verify email delivery (`Enquiry@entitytechnologiesltd.co.uk`) immediately before switching web traffic.
6. **Web cutover & canonical redirects:** Bind `www.entitytechnologiesltd.co.uk` to the production Worker (`entity-technologies-website`). Add Cloudflare Redirect Rules to 301-redirect `entitytechnologiesltd.co.uk`, `entitytechnologiesltd.com`, and `www.entitytechnologiesltd.com` to `https://www.entitytechnologiesltd.co.uk${http.request.uri.path}` preserving query strings.

## Phase D — Resend configuration plan

- **Official signup URL:** `https://resend.com/signup`
- **Observed pricing (`https://resend.com/pricing`):** Free `$0/month` (3,000 emails/month, 100/day, 3 domains); Pro `$20/month` (50,000/month); Scale `$90/month` (100,000/month).
- **Recommended sending subdomain:** `send.entitytechnologiesltd.co.uk` (sender e.g. `Entity Technologies Website <enquiries@send.entitytechnologiesltd.co.uk>`), avoiding any conflict with root Microsoft 365 MX/SPF records.
- **Recipient:** `Enquiry@entitytechnologiesltd.co.uk` (configured in `cloudflare.config.ts` production mode as `ENQUIRY_RECIPIENT`; server-side only).
- **Team invite:** After client signup, invite developer via `Team Settings -> Invite` (`https://resend.com/docs/dashboard/settings/team`). Note: additional teams require a paid plan, so use the default team created on signup.
- **Current status:** No Resend account, API key, domain verification, or test email was created. Real contact collection remains disabled (`CONTACT_SUBMISSIONS_ENABLED=false`, `CONTACT_PRIVACY_APPROVED=false`).

## Staging D1 baseline (verified 23 December 2026)

Remote D1 `03d3a935-8374-4c04-a382-693f0ce11f23` (`WEUR`) retains all 3 migrations and 45 seed statements:

| Table | Rows |
|---|---:|
| `pages` | 5 |
| `page_sections` | 47 |
| `offers` | 0 |
| `enquiries` | 0 |
| `media` | 0 |

## Cost and billing status

No paid plan, payment method, checkout agreement, or overage charge was submitted.
- **Personal Cloudflare account (staging):** R2 (`[10042]`) and Zero Trust Free both still require payment details and overage authorisation in Cloudflare Dashboard checkout (`dash.cloudflare.com`) before activation.
- **Dedicated production Cloudflare account:** Not yet created due to protected `accounts.google.com` login gate in the browser pane. Free allowances cover Workers (100k req/day), D1 (10 DBs, 5 GB, 5M reads/day), R2 (10 GB-mo, 1M Class A, 10M Class B), and Zero Trust Access (<50 users); R2/Zero Trust activation may still require client payment details on file for usage above free tier.
- **Resend:** Free tier ($0/mo, 3,000 emails/mo) is sufficient for initial launch.
- **GA4 & Search Console:** Free.

## Exact remaining actions

1. **Developer / browser auth unblock:** Sign in via Google directly in the browser pane for:
   - Cloudflare (`https://dash.cloudflare.com/login`) to inspect/create dedicated `Entity Technologies` account and invite `Shazad1210@googlemail.com`.
   - Resend (`https://resend.com/login`) if proceeding with a team-managed setup, or let the client sign up at `https://resend.com/signup`.
   - Google Analytics 4 (`https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`) to refresh the session (clearing HTTP 401) and invite `Shazad1210@googlemail.com` as Administrator.
2. **Staging billing (if hosted staging is needed on personal account):** Owner completes R2 and Zero Trust Free checkouts in the personal Cloudflare Dashboard, then developer creates `entity-technologies-staging-media` and deploys `entity-technologies-staging`.
3. **Client actions:** See [`docs/12-CLIENT-HANDOVER.md`](12-CLIENT-HANDOVER.md) for GoDaddy Delegate Access, DNS/verification TXT records, Resend account creation, Cloudflare production account acceptance & billing, and missing business details (address, company registration number, permanent phone, public email confirmation, privacy/retention approval).
