# Infrastructure inventory — Task 08

Updated: 30 December 2026 (UTC)

This is the non-secret infrastructure record for Entity Technologies. The personal Cloudflare account (`92044a4372d323b58bc6578e6a308c0e`) remains strictly untouched and blocked (`[10042]`). All active preview and production resources live inside the dedicated **Entity Technologies** account (`0889c04a9fcad0ef9d87251dc786440b`). Existing zones and unrelated projects (`tyebliya-web`, `Peri Peri Grill`, `periperi.ma`, `KARTI`) were left untouched. **Production is LIVE on `https://www.entitytechnologiesltd.co.uk`** with both Cloudflare zones active, Microsoft 365 email DNS preserved untouched (DNS-only), canonical 301 redirects live across all 7 variants, production Access enforcing admin protection, and **`CONTACT_SUBMISSIONS_ENABLED=true`**, **`CONTACT_PRIVACY_APPROVED=true`**, and **`ANALYTICS_ENABLED=true`** live and verified.

## Confirmed client details

| Field | Confirmed value | Notes |
|---|---|---|
| Company display name | Entity Technologies | Do not invent a legal suffix or registration number |
| Country / market | United Kingdom | Locale `en-GB`; currency `GBP`; reporting timezone `Europe/London` |
| Client owner email | `Shazad1210@googlemail.com` | Intended owner/administrator across production services |
| Customer enquiry recipient | `Enquiry@entitytechnologiesltd.co.uk` | Stored in server-side `ENQUIRY_RECIPIENT` config only; **not** used as the public contact address |
| Public telephone | `01213141218` | Managed via `/admin/settings` (`site_settings.public_company.publicPhone`, rev 2), do not hardcode |
| Public contact email | `enquiry@entitytechnologiesltd.co.uk` | Managed via `/admin/settings` (`site_settings.public_company.publicEmail`, rev 2) |
| Service areas | `United Kingdom` | Managed via `/admin/settings` (`site_settings.public_company.serviceAreas`, rev 2) |
| Canonical domain | `https://www.entitytechnologiesltd.co.uk` | Live production origin |
| Secondary domain | `entitytechnologiesltd.com` | Live 301 redirect to canonical HTTPS host preserving paths and queries |
| Optional / still unconfirmed | Business postal address, company registration number, opening hours, legal sign-off on Privacy Policy wording | Omitted from public pages until supplied/approved via `/admin/settings` |

## Infrastructure inventory

| Service | Account or resource name | Current owner | Intended owner | Developer role | Client role | Current plan | Billing status | Configuration status | Verification status | Invitation status | Remaining action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Cloudflare (staging) | Account `92044a4372d323b58bc6578e6a308c0e` (`elmochilyas@gmail.com`) | `elmochilyas@gmail.com` | Temporary staging only | Account Owner | None (do not invite client to personal account) | Free (only unrelated `tyebliya.com` Free subscription active) | R2 and Zero Trust Free checkouts still incomplete | Staging mode configured in `cloudflare.config.ts` | Verified via `cf auth whoami` and CLI checks (23 Dec 2026) | Not applicable | Complete R2 and Zero Trust checkouts in personal account if staging hosting is desired |
| Worker (staging) | `entity-technologies-staging` (`entity-technologies-staging.elmochilyas.workers.dev`) | `elmochilyas@gmail.com` | Temporary staging only | Deployer / Maintainer | None | Workers Free | No charge made | Configured; dry-run built | Not deployed (no live URL or version) | Not applicable | Deploy only after R2 bucket and Zero Trust plan activation |
| D1 (staging) | `entity-technologies-staging-db` (`03d3a935-8374-4c04-a382-693f0ce11f23`) | `elmochilyas@gmail.com` | Temporary staging only | Maintainer | None | D1 Free | No charge made | 3 migrations + 45-statement baseline seed applied | Verified 23 Dec 2026: 5 pages, 47 sections, 0 offers, 0 enquiries, 0 media (`WEUR`) | Not applicable | Preserve; do not reset or recreate |
| R2 (staging) | `entity-technologies-staging-media` (intended) | Not created | Temporary staging only | Maintainer | None | Not activated | Blocked: `[10042] Please enable R2 through the Cloudflare Dashboard` | Binding reserved in `cloudflare.config.ts` | Not created | Not applicable | Complete R2 checkout in Cloudflare Dashboard, then create private bucket |
| Zero Trust Access (staging) | Org `Entity Technologies Staging` (`sparkling-glitter-22b1.cloudflareaccess.com`); App `332df7df-9b15-4394-8d36-e27dca80c61f`; Policy `3f71c8fa-d416-4a25-bded-643235214828` | `elmochilyas@gmail.com` | Temporary staging only | Access Admin | None | Free plan checkout incomplete | Checkout requires billing details and overage authorisation | Whole-host app + owner-only Allow policy (`elmochilyas@gmail.com`); issuer & aud in `cloudflare.config.ts` | API metadata verified 23 Dec 2026; live enforcement untested | Not applicable | Complete Zero Trust Free checkout and verify live Access enforcement after deploy |
| Turnstile (staging) | `Entity Technologies Staging Contact` (`0x4AAAAAAGyXcd-XNL6G3LLl`) | `elmochilyas@gmail.com` | Temporary staging only | Maintainer | None | Free | No charge made | Managed mode, restricted to `entity-technologies-staging.elmochilyas.workers.dev`; sitekey in `cloudflare.config.ts`; secret not stored | API metadata verified 23 Dec 2026 | Not applicable | Store secret after Worker deploy; keep contact submissions disabled until approved |
| Cloudflare (production & preview account) | Dedicated `Entity Technologies` account (`0889c04a9fcad0ef9d87251dc786440b`); `workers.dev` subdomain `entity-technologies` | `elmochilyas@gmail.com` & `Shazad1210@googlemail.com` (both `accepted`) | `Shazad1210@googlemail.com` | Super Administrator - All Privileges (2FA currently disabled) | Super Administrator - All Privileges (2FA currently disabled) | `teams_free` (50 users, $0/mo) + `r2_paid` (PAYGO, $0 base + usage above free tier) | Active (`created_date`: 2026-12-25) | Preview live; prod D1/R2/Turnstile ready; `preview` & `prod` modes in `cloudflare.config.ts` | **VERIFIED LIVE** (26 Dec 2026) | **ACCEPTED** (`0de79f8bb77434080ad12b8cad52ba7f` & `5e2aa7c2e52656ed367c47d246597345`) | Enable 2FA on both accounts; approve NS cutover & prod launch |
| Worker (preview) | `entity-technologies-preview` (`https://entity-technologies-preview.entity-technologies.workers.dev`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Deployer / Maintainer | Super Administrator | Workers Free | No charge | Version `f58622a4-3504-40f3-9a18-5c3ec42ffd29` (`1259.82 KiB` / `283.35 KiB` gzip, startup `26 ms`, `previewUrls: false` in `cloudflare.config.ts`, `previews_enabled: false`, `ENVIRONMENT=staging`, `noindex`, strict CSP external JS, secrets `TURNSTILE_SECRET_KEY` & `RATE_LIMIT_SECRET`) | **VERIFIED LIVE** (26 Dec 2026) | Whole-host Access protects all routes | Keep isolated; contact & analytics remain disabled |
| D1 (preview) | `entity-technologies-preview-db` (`5e17f3c9-ba13-43bf-813c-62f2c1c415fc`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Maintainer | Super Administrator | D1 Free | No charge | 3 migrations + idempotent 51-section additive update; `WEUR` | **VERIFIED LIVE** (`5` pages, `51` sections / `47` populated / `4` disabled, `1` setting, `0` offers/media/enquiries) | Included | Pre-Task-14 BM: `00000006-00000000-0000514d-45830af2241db19db799f561358e1ea7`; post-update BM: `00000006-00000012-0000514d-802825148f993b9581d610226b7287dd` |
| R2 (preview) | `entity-technologies-preview-media` (`WEUR`, private) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Maintainer | Super Administrator | R2 Free allowance / PAYGO | $0 within free tier | `r2.dev` disabled (`enabled: false`), 0 custom domains, Worker `MEDIA` binding | **VERIFIED LIVE** (full upload/draft-404/admin-200/approve/publish-200-immutable/archive/delete tested 26 Dec 2026; 0 objects left) | Included | Monitor usage against 10 GB-mo / 1M Class A / 10M Class B |
| Zero Trust Access (Entity Technologies) | Org `proud-pond-c695.cloudflareaccess.com`; CF IDP `cc743e18-43a5-4d19-8522-9a287ee9c6ea`; OTP IDP `e21805a2-d506-4695-83b1-748555bb5961`; Policy `fa64b6f3-2335-49c7-967b-a938d735186f`; Preview App `1de1fdf4-d3e7-4590-9f6d-12eec8193067`; **Prod Admin App** `d3c22d43-db4a-4dd9-9575-9dbe8cfbddb0` | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Access Admin | Super Administrator | Teams Free (50 users) | $0/mo | Allowlist: `elmochilyas@gmail.com`, `shazad1210@googlemail.com`; Preview `aud`: `48879331d089abdd15d50f5ce9d1434fc33d43358d0121ed4ca941ef22c8e122`; **Prod `aud`**: `8830ee91bde4a059a54153a7fcb79abbf02cd006885f8882bd064f6c55a53bb7` (`/admin`, `/admin/*`, `/api/admin`, `/api/admin/*`); `http_only_cookie_attribute: true` | **VERIFIED LIVE** (preview & production unauth `302`, forged JWT `302`, `workers.dev` `404`, human login verified) | Active | Enable 2FA on both Super Admin accounts |
| Worker (production) | `entity-technologies-website` (`https://www.entitytechnologiesltd.co.uk`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Deployer / Maintainer | Super Administrator | Workers Free | No charge | Latest deployment `a7ba02ad-79d7-4edf-8db3-5784de83b051`, version `cae644e6-29c4-40bb-ba4a-218dd00cb5d8` (commit `28be776`, `workersDev: false`, `previewUrls: false`, Custom Domain `a7916dcc726d1d0bd59bb16fd0150c46892c6f63`, `CONTACT_SUBMISSIONS_ENABLED=true`, `CONTACT_PRIVACY_APPROVED=true`, `ANALYTICS_ENABLED=true`, secrets `RATE_LIMIT_SECRET`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) | **VERIFIED LIVE** (30 Dec 2026: `test:hosted` `31/31`, all 5 pages + privacy + robots + sitemap + manifest + icons `200`, 404 `404`, `workers.dev` `404`, strict HSTS/CSP, zero CSP errors) | Public live; `/admin*` Access protected | Enable Cloudflare 2FA on both Super Admin accounts |
| D1 (production) | `entity-technologies-production-db` (`94c97ca3-96bc-4851-be4b-1ad9370ad0e5`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Maintainer | Super Administrator | D1 Free | No charge | 3 migrations + idempotent 51-section release content (`WEUR`) | **VERIFIED LIVE** (30 Dec 2026: `5` pages, `51` sections, `0` offers, `0` media, `0` enquiries, `0` rate_limits, `13` audit_logs, `1` `public_company` setting rev 2) | Included | Current verified Time Travel BM: `00000223-00000000-00005151-0f0d22851779346e69f278604468a905` |
| R2 (production) | `entity-technologies-production-media` (`WEUR`, private) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Maintainer | Super Administrator | R2 Free allowance / PAYGO | $0 within free tier | `r2.dev` disabled (`enabled: false`), 0 custom domains, Worker `MEDIA` binding | **VERIFIED LIVE** (27 Dec 2026: upload `201`, admin file `200`, public `404` draft/approved-unreferenced/archived; smoke object deleted, `0` objects left) | Included | Monitor usage against free tier |
| Turnstile (production) | `Entity Technologies Production` (`0x4AAAAAAG-Gqvh0mGJJlfsW`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | Maintainer | Super Administrator | Free | No charge | Managed mode, domains `entitytechnologiesltd.co.uk` & `www.entitytechnologiesltd.co.uk`; secret stored in prod Worker; explicit Step-2 rendering restored 29 Dec 2026 | **ACTIVE** (owner-authorised 29 Dec 2026) | Included | One human live submission check on `/contact` |
| Cloudflare zone (`.co.uk`) | `entitytechnologiesltd.co.uk` (`3372fdaaec453fda1c675dd028cdaf8a`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | DNS Maintainer | Super Administrator | Free Website | No charge | **`status: active`**; NS: `harvey.ns.cloudflare.com`, `natasha.ns.cloudflare.com`; SSL `strict`, Always HTTPS `on`, Universal SSL `active`; apex `AAAA 100::` proxied + Single Redirect ruleset `3c559b4a0c4b4d44b70ef03b98589ea3` (301 → `https://www.entitytechnologiesltd.co.uk`); Configuration Rule (`http_config_settings` ruleset `2ed238ef17cd40b1a7c213f8cc7b8300`, rule `b7b857613d7a4c7f9fc48513d955d169`, `disable_rum: true`) disabling edge RUM beacon injection while keeping CSP strict; all M365/GSC/Resend DNS-only | **VERIFIED LIVE** (30 Dec 2026: `12/12` DNS checks pass, zero `static.cloudflareinsights.com` beacon in live HTML) | Active | Keep M365 records DNS-only |
| Cloudflare zone (`.com`) | `entitytechnologiesltd.com` (`1f3b466130ba31d0dd164c382d50d2f0`) | Account `0889c04a9fcad0ef9d87251dc786440b` | `Shazad1210@googlemail.com` | DNS Maintainer | Super Administrator | Free Website | No charge | **`status: active`**; NS: `gail.ns.cloudflare.com`, `max.ns.cloudflare.com`; SSL `strict`, Always HTTPS `on`, Universal SSL `active`; `@` & `www` `AAAA 100::` proxied + Single Redirect ruleset `02eed1c0a3f84ee492b503edff36ec4a` (301 → `https://www.entitytechnologiesltd.co.uk`); all M365/Entra/Intune/GSC DNS-only | **VERIFIED LIVE** (30 Dec 2026 on `1.1.1.1` & `8.8.8.8` + 4 `.com` `301` redirects) | Active | Keep M365/Entra/Intune records DNS-only |
| Resend | Domain `send.entitytechnologiesltd.co.uk` (`7652f7c4-b262-4dce-a627-eeb6393a290d`, `eu-west-1`) on **owner-authorised** `elmochilyas` team | `elmochilyas@gmail.com` (`tyebliya.com` & `tyebliya-production` untouched) | Owner-authorised shared team | Admin | Free (`$0/mo`: 3,000/mo, 100/day, 3 domains) | No charge | Verified `send.entitytechnologiesltd.co.uk` (DKIM + 2 SPF CNAMEs `verified`, Forge `Ready`); scoped API key `Entity Technologies Production Website` (`Sending access`, `send.entitytechnologiesltd.co.uk` only) bound as Worker secret `RESEND_API_KEY`; `MAIL_FROM = Entity Technologies <notifications@send.entitytechnologiesltd.co.uk>`; `ENQUIRY_RECIPIENT = Enquiry@entitytechnologiesltd.co.uk` | **VERIFIED DELIVERED** (27 Dec 2026: test email `01a2b77d-50fc-7443-bd91-a3672dd9604b` → `Delivered`, `Reply-To` verified, branded HTML + plain text; test row deleted) | Authorised | Confirm visual mailbox receipt in `Enquiry@entitytechnologiesltd.co.uk` after 1 human Turnstile submission |
| Google Analytics 4 | Account `Entity Technologies` (`421859515`); Property `Entity Technologies` (`571461018`); Web Stream `Entity Technologies Website` (`16612719112`); Measurement ID `G-JWKG5PX0XM` | Authenticated Google session (`elmochilyas@gmail.com`) | `Shazad1210@googlemail.com` | Editor / Analyst | Administrator | Free (GA4 standard) | No charge | UK / `Europe/London` / GBP; stream URL `https://www.entitytechnologiesltd.co.uk`; **`ANALYTICS_ENABLED=true`** in production (`gtag` `Arguments` push + beacon transport + strict opt-in + zero PII + `/admin` excluded) | **VERIFIED LIVE** (30 Dec 2026 post-`28be776` fix: pre-consent `0` requests/cookies, Reject, Privacy choices reopen -> Accept, `page_view`, `service_cta_click`, `phone_click`, `email_click`, `contact_page_viewed`, `enquiry_started`, `enquiry_service_selected`, `enquiry_step_1_completed`, `enquiry_step_2_reached`, `enquiry_submission_attempted`, `enquiry_submission_failed`, `?ga_debug=1` `ep.debug_mode=true`, zero PII, zero CSP errors) | **BLOCKED** (interactive Google auth required in standard signed-in browser) | Invite `Shazad1210@googlemail.com` as Administrator & mark `enquiry_created` as Key Event at `https://analytics.google.com/analytics/web/#/a421859515p571461018/admin` |
| Google Search Console (`.co.uk`) | Domain property `entitytechnologiesltd.co.uk` (`sc-domain:entitytechnologiesltd.co.uk`) | `elmochilyas@gmail.com` + `Shazad1210@googlemail.com` | `Shazad1210@googlemail.com` | Owner | **Owner (`Propriétaire`)** | Free | No charge | TXT `google-site-verification=YXHAERHomsQH1tNrTQpDLXTDtXBkFPlmG9CtfCJKkbQ` live; **sitemap submitted**: `https://www.entitytechnologiesltd.co.uk/sitemap.xml` (**Success**, `5` discovered pages, last read 30 Dec 2026) | **VERIFIED LIVE** (GSC UI Inspection blocked on Google auth; indexing in progress) | **ADDED** | Monitor Google indexing progress across all 5 URLs in Week 1–2 |
| Google Search Console (`.com`) | Domain property `entitytechnologiesltd.com` (`sc-domain:entitytechnologiesltd.com`) | `elmochilyas@gmail.com` + `Shazad1210@googlemail.com` | `Shazad1210@googlemail.com` | Owner | **Owner (`Propriétaire`)** | Free | No charge | TXT `google-site-verification=iS2tbTW6gEJO99RQl859EtQC4IK3C1YSE18J4fkcYmQ` live; **no sitemap needed** (301 redirect domain) | **VERIFIED** | **ADDED** (`Shazad1210@googlemail.com` verified as Owner) | None |
| Domains & DNS | `entitytechnologiesltd.co.uk` and `entitytechnologiesltd.com` | Client (GoDaddy) | Client (GoDaddy registrar; Cloudflare DNS active) | DNS Maintainer | Registrar & DNS Owner | Existing GoDaddy registration (exp. 23 Aug 2029) | Active | Nameservers delegated to Cloudflare (`harvey`/`natasha` & `gail`/`max`); M365 DNS preserved DNS-only | **VERIFIED LIVE** (30 Dec 2026: `12/12` DoH checks pass) | Active | None |
| GitHub / CI | `elmochilyas/EntityTechnologies_Website` | `elmochilyas` | Client org/repo or transferred ownership | Maintainer | Owner / Admin | Existing | Unchanged | `.github/workflows/ci.yml` + CI-gated auto-deploy `.github/workflows/deploy-production.yml` (`workflow_run` on `main` + `workflow_dispatch` manual gate + docs-only skip guard) | **VERIFIED LIVE** (30 Dec 2026 on commit `28be776`: CI run `52715628796` & auto-deploy run `52717231296` succeeded) | Not sent | Confirm target repository ownership and invite verified client GitHub account |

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

- **Personal Cloudflare account (staging `92044a4372d323b58bc6578e6a308c0e`):** Untouched; R2 (`[10042]`) and Zero Trust Free remain unactivated.
- **Dedicated Entity Technologies account (`0889c04a9fcad0ef9d87251dc786440b`, verified 26 Dec 2026):**
  - `teams_free` ("Teams Free Base"): `$0/month` base, up to 50 users (`PAYGO`).
  - `r2_paid` ("R2 Paid"): `$0/month` base; pay-as-you-go ONLY above free-tier allowances (10 GB-month storage, 1M Class A ops/month, 10M Class B ops/month; zero egress fees).
  - Workers Free (100k req/day), D1 Free (10 DBs, 5 GB, 5M reads/day), Turnstile Free, and Free Website DNS zones incur `$0/month` within free-tier limits.
- **Resend:** Free tier ($0/mo, 3,000 emails/mo, 100/day) is sufficient for initial launch (client account migration still pending).
- **GA4 & Search Console:** Free.

## Task 11 live acceptance & strict-CSP summary (26 December 2026)

- **Strict-CSP fix:** Added `vite.build.assetsInlineLimit: 0` in `astro.config.mjs` (all 25 hoisted scripts now emit as external `/_astro/*.js` bundles, Worker shrunk to `1228.00 KiB` / `277.72 KiB` gzip), refactored `AnalyticsConsent.astro` off `define:vars` to `data-measurement-id`, and set `X-Robots-Tag: noindex, nofollow` consistently on staging/preview in `src/middleware.ts`. `script-src 'self' https://challenges.cloudflare.com` remains strict with zero `'unsafe-inline'`.
- **Hosted preview verified live:** `https://entity-technologies-preview.entity-technologies.workers.dev` (Version `c3e34172-fd88-4617-8bed-d9372d8b708d`, startup `27 ms`, `previews_enabled: false`).
- **Checks passed:** Unauth denial on `/`, `/admin`, `/api/admin/*`, `/api/admin/media/<id>/file` (`302` to Cloudflare Access); forged JWT (`302`); alternate version preview URLs (`404` / DNS NXDOMAIN); 12/12 GoDaddy M365/Entra/Intune/Resend DNS checks; all 6 public routes (`200`), `/robots.txt` (`Disallow: /`), `/sitemap.xml` (`404`), `/404`, disabled Contact form; full CMS write/preview/publish/discard/restore, SEO, Settings, Offer lifecycle, Enquiries read, and full R2 media lifecycle (draft `404`, admin `200`, approve, publish `200` immutable, detach, archive, R2/D1 cleanup) with **0 CSP / console errors**.

## Integration matrix

| Service | Account created | Configured | Application connected | Locally tested | Live verified | Client action |
|---|---|---|---|---|---|---|
| Cloudflare Workers (staging) | Yes (personal account) | Yes (`staging` mode) | Yes | Yes (dry-run & build) | No (blocked by R2/Access) | Complete personal R2/Zero Trust checkout if hosted staging desired |
| Cloudflare D1 (staging) | Yes (`03d3a935-8374-4c04-a382-693f0ce11f23`) | Yes (3 migrations + seed) | Yes | Yes (migrations, CAS, seed) | Remote row counts verified (`5/47/0/0/0`) | Preserve |
| Cloudflare R2 (staging) | No (`[10042]`) | Binding reserved | Yes | Yes (local R2 + mock unit tests) | No | Enable R2 in Cloudflare Dashboard |
| Cloudflare Zero Trust Access (staging) | Org/app/policy created | Yes (issuer & aud set) | Yes | Yes (`auth.test.ts` negative/positive) | API metadata only (plan checkout pending) | Complete Zero Trust Free checkout |
| Cloudflare Turnstile (staging) | Yes (`0x4AAAAAAGyXcd-XNL6G3LLl`) | Sitekey in config; secret unset | Yes | Yes (hostname/action/network edge tests) | Widget metadata verified | None for staging |
| Cloudflare (production) | Yes (`0889c04a9fcad0ef9d87251dc786440b`) | Yes (`prod` mode, D1, Turnstile, 2 pending zones) | Yes | Yes (`env:validate`, `prod` bindings) | D1 migrations & API metadata verified; invite sent (`pending`) | Accept Super Admin invite; complete R2 & Zero Trust checkout; approve NS cutover |
| Resend | Yes (`7652f7c4-b262-4dce-a627-eeb6393a290d`, `send.entitytechnologiesltd.co.uk`) | Yes (`MAIL_FROM` + `ENQUIRY_RECIPIENT` wired) | Yes (`resend.ts` adapter) | Yes (mock persist/retry/fail/unknown) | **Domain VERIFIED; shared-team client invite REVOKED** (`tyebliya` untouched, 0 Entity API keys) | Client signs up at `https://resend.com/signup`; migrate domain to client-owned Free account |
| Google Analytics 4 | Yes (`421859515` / `571461018` / `G-JWKG5PX0XM`) | Wired with `ANALYTICS_ENABLED=false` | Yes (`AnalyticsConsent.astro`) | Yes (consent-gate & no-PII checks) | Created (invite blocked by HTTP 401 in embedded browser) | Invite `Shazad1210@googlemail.com` from normal Chrome tab; approve privacy basis |
| Google Search Console | Yes (2 **VERIFIED** Domain properties) | Both TXT records live in GoDaddy & pending CF | Yes (SSR sitemap/robots/JSON-LD) | Yes (SEO/metadata E2E) | **Both VERIFIED; `Shazad1210@googlemail.com` added as Owner** (no sitemap submitted) | Approve launch before sitemap submission |
| Domains & DNS (GoDaddy) | Existing client domains | Read-only discovery complete | Production origin configured | Redirect spec prepared | Live DNS read-only verified | Grant GoDaddy Delegate Access; approve cutover |
| GitHub / CI | Yes (`elmochilyas/EntityTechnologies_Website`) | `.github/workflows/ci.yml` | N/A | Yes | Exact-SHA CI verified (updated in Task 09) | Confirm target repo ownership |

## GA4 event catalog (consent-gated, enabled in production)

| Event name | Trigger / source | Reporting purpose | PII sent? |
|---|---|---|---|
| `page_view` | Standard GA4 config on consent acceptance (or explicit beacon with `?ga_debug=1` `debug_mode=true`) | Public page traffic (never fires on `/admin`, previews, or staging) | No (`anonymize_ip: true`, Google signals disabled) |
| `service_cta_click` | `data-analytics-event="service_cta_click"` on Hero dock, Home service cards, Featured solutions, Access solutions | Service-exploration click attribution (`link_location`) | No |
| `contact_cta_click` | `data-analytics-event="contact_cta_click"` on Header/Footer CTAs | Enquiry intent navigation (`link_location`) | No |
| `offer_enquiry_click` | `data-analytics-event="offer_enquiry_click"` on published offer cards | Offer-to-enquiry attribution (`link_location`) | No |
| `phone_click` | Automatic click listener on `a[href^="tel:"]` | Telephone click tracking (`header`/`footer`/`page`) | No |
| `email_click` | Automatic click listener on `a[href^="mailto:"]` | Public email click tracking (`header`/`footer`/`page`) | No |
| `contact_page_viewed` | `entity:contact-viewed` (plus DOM fallback on consent load) | Funnel top on `/contact` (`services`, `service_count`, `has_context`, `has_capability`, `has_offer`) | No |
| `enquiry_started` | `entity:enquiry-started` | First interaction with contact form | No |
| `enquiry_service_selected` | `entity:service-selected` | Service interest breakdown (`services`, `service_count`) | No |
| `enquiry_step_1_completed` | `entity:step1-completed` | Step 1 funnel progression | No |
| `enquiry_step_2_reached` | `entity:step2-reached` | Step 2 funnel progression | No |
| `enquiry_submission_attempted` | `entity:enquiry-attempted` | Form submit clicks | No |
| `enquiry_created` | `entity:enquiry-success` | Successful durable D1 enquiry (`notification_pending` flag only) | No |
| `enquiry_submission_failed` | `entity:enquiry-failed` | Validation/network failures (`error_code` only) | No |

## Consolidated DNS change manifest (NOT applied — pending approval)

### Records to PRESERVE unchanged (DNS-only / grey cloud)
| Domain | Type | Name | Value | Purpose |
|---|---|---|---|---|
| `entitytechnologiesltd.co.uk` | MX | `@` | `0 entitytechnologiesltd-co-uk.mail.protection.outlook.com.` | Microsoft 365 inbound email |
| `entitytechnologiesltd.co.uk` | TXT | `@` | `"v=spf1 include:spf.protection.outlook.com -all"` | Microsoft 365 SPF |
| `entitytechnologiesltd.co.uk` | TXT | `@` | `"v=verifydomain MS=3968417"` | Microsoft 365 domain verification |
| `entitytechnologiesltd.co.uk` | TXT | `_dmarc` | `"v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;"` | Existing DMARC policy |
| `entitytechnologiesltd.co.uk` | CNAME | `autodiscover` | `autodiscover.outlook.com.` | Microsoft 365 Autodiscover |
| `entitytechnologiesltd.com` | MX | `@` | `0 entitytechnologiesltd-com.mail.protection.outlook.com.` | Microsoft 365 inbound email |
| `entitytechnologiesltd.com` | TXT | `@` | `"v=spf1 include:spf.protection.outlook.com -all"` | Microsoft 365 SPF |
| `entitytechnologiesltd.com` | TXT | `_dmarc` | `"v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;"` | Existing DMARC policy |
| `entitytechnologiesltd.com` | CNAME | `autodiscover` | `autodiscover.outlook.com.` | Microsoft 365 Autodiscover |
| `entitytechnologiesltd.com` | CNAME | `enterpriseenrollment` | `enterpriseenrollment-s.manage.microsoft.com.` | Microsoft Intune MDM |
| `entitytechnologiesltd.com` | CNAME | `enterpriseregistration` | `enterpriseregistration.windows.net.` | Microsoft Entra ID device registration |

### Proposed records to ADD / UPDATE at cutover
| Domain | Type | Name | Proposed value | Provider | Purpose | Rollback |
|---|---|---|---|---|---|---|
| `entitytechnologiesltd.co.uk` | TXT | `@` | `google-site-verification=YXHAERHomsQH1tNrTQpDLXTDtXBkFPlmG9CtfCJKkbQ` | GoDaddy / Cloudflare | GSC domain ownership verification | Delete TXT record |
| `entitytechnologiesltd.com` | TXT | `@` | `google-site-verification=iS2tbTW6gEJO99RQl859EtQC4IK3C1YSE18J4fkcYmQ` | GoDaddy / Cloudflare | GSC domain ownership verification | Delete TXT record |
| `entitytechnologiesltd.co.uk` | MX/TXT/CNAME | `send` (subdomain) | Exact records issued by Resend after domain creation | Cloudflare DNS | Resend outbound email (isolated from root M365) | Remove `send.` records |
| `entitytechnologiesltd.co.uk` | Custom Domain | `www` | Worker `entity-technologies-website` (proxied) | Cloudflare Workers | Canonical production website host | Restore GoDaddy A/AAAA (`76.223.105.230`, `13.248.243.5`) & `www` CNAME |
| `entitytechnologiesltd.co.uk` | Redirect Rule | `@` | 301 → `https://www.entitytechnologiesltd.co.uk${http.request.uri.path}` (preserve query string) | Cloudflare Rules | Apex to canonical HTTPS `www` | Restore GoDaddy nameservers (`ns49/ns50.domaincontrol.com`) |
| `entitytechnologiesltd.com` | Redirect Rule | `@`, `www` | 301 → `https://www.entitytechnologiesltd.co.uk${http.request.uri.path}` (preserve query string) | Cloudflare Rules | Secondary domain to canonical HTTPS `www` | Restore GoDaddy nameservers (`ns77/ns78.domaincontrol.com`) |

### Canonical redirect variants (7 source variants → `https://www.entitytechnologiesltd.co.uk`, preserving paths & queries)
1. `http://entitytechnologiesltd.co.uk/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
2. `https://entitytechnologiesltd.co.uk/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
3. `http://www.entitytechnologiesltd.co.uk/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
4. `http://entitytechnologiesltd.com/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
5. `https://entitytechnologiesltd.com/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
6. `http://www.entitytechnologiesltd.com/*` → `301 https://www.entitytechnologiesltd.co.uk/*`
7. `https://www.entitytechnologiesltd.com/*` → `301 https://www.entitytechnologiesltd.co.uk/*`

## Exact remaining actions

1. **Developer / browser auth unblock:** Sign in via Google directly in the browser pane for:
   - Cloudflare (`https://dash.cloudflare.com/login`) to inspect/create dedicated `Entity Technologies` account and invite `Shazad1210@googlemail.com`.
   - Resend (`https://resend.com/login`) if proceeding with a team-managed setup, or let the client sign up at `https://resend.com/signup`.
   - Google Analytics 4 (`https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`) to refresh the session (clearing HTTP 401) and invite `Shazad1210@googlemail.com` as Administrator.
2. **Staging billing (if hosted staging is needed on personal account):** Owner completes R2 and Zero Trust Free checkouts in the personal Cloudflare Dashboard, then developer creates `entity-technologies-staging-media` and deploys `entity-technologies-staging`.
3. **Client actions:** See [`docs/12-CLIENT-HANDOVER.md`](12-CLIENT-HANDOVER.md) for GoDaddy Delegate Access, DNS/verification TXT records, Resend account creation, Cloudflare production account acceptance & billing, and missing business details (address, company registration number, permanent phone, public email confirmation, privacy/retention approval).
