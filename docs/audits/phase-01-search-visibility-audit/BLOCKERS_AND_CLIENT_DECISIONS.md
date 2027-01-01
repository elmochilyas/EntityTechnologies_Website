# Blockers, Unverified Items & Client Decisions Required — Phase 01

**Audit date:** 30 December 2026 (UTC)  
**Purpose:** Single transparent register of every **`BLOCKED`** account/tool, **`NOT_VERIFIED`** external dataset, and **client decision / factual input** required before Phase 02 implementation begins. Nothing in this audit was fabricated or assumed.

---

## 1. Blocked Accounts & Unavailable Tools (`BLOCKED`)

| ID | Service / System | Status | Exact Evidence / Reason | Who Unblocks | Action Needed Before Phase 02 |
|---|---|---|---|---|---|
| **BLK-01** | **Bing Webmaster Tools & Bing AI Performance** | **`BLOCKED`** | `https://www.bing.com/webmasters` redirects to unauthenticated `/webmasters/about`; `/BingSiteAuth.xml` returns `404`; no Bing DNS TXT record | Client / Dev | Sign in with Microsoft/Google account, **import directly from GSC**, verify domain, submit `sitemap.xml` |
| **BLK-02** | **Google Ads / Keyword Planner** | **`BLOCKED`** | No Google Ads account connected (`0` links in GA4/GSC). All UK monthly search volumes, KD, and CPC values in `KEYWORD_MASTER.csv` are marked **`UNKNOWN`** | Client / SEO | Optional: connect a Google Ads account (or supply Ahrefs/Semrush export) to populate exact UK volumes/CPC for prioritising Phase 02 pages |
| **BLK-03** | **GA4 Admin Invite (`Shazad1210@googlemail.com`)** | **`BLOCKED`** | Embedded browser receives HTTP `401` on `analyticssuitefrontend-pa.clients6.google.com` (`docs/INFRASTRUCTURE.md`) | Developer / Client | Open GA4 Admin in standard Chrome (`https://analytics.google.com/analytics/web/#/a421859515p571461018/admin`) and confirm/send Administrator invite + link GSC |
| **BLK-04** | **Third-Party Backlink Databases** (Ahrefs / Semrush / Majestic / Moz) | **`BLOCKED`** | No paid API credentials connected; DR/DA, historical lost links, and full toxic-link scan cannot be run autonomously | Client / SEO | Optional: provide read-only export if client uses Ahrefs/Semrush; otherwise rely on GSC Links baseline (`1` referring domain) |
| **BLK-05** | **Microsoft 365 Visual Mailbox Check** (`Enquiry@entitytechnologiesltd.co.uk`) | **`BLOCKED`** | `outlook.office.com/mail` redirects to client-held Microsoft login (`docs/12-CLIENT-HANDOVER.md`) | Client | Confirm delivery of test enquiry notification email (carried over from handover) |
| **BLK-06** | **Cloudflare Super Admin 2FA** | **`BLOCKED`** | Both Super Admin accounts (`Shazad1210@googlemail.com`, `elmochilyas@gmail.com`) report `two_factor_authentication_enabled: false` (`docs/INFRASTRUCTURE.md`) | Client / Dev | Enable 2FA on both accounts before Phase 02 deployments |

---

## 2. Unverified External Surfaces (`NOT_VERIFIED`)

| ID | Surface / Metric | Status | Exact Reason & Mitigation Used | Action Needed |
|---|---|---|---|---|
| **NV-01** | **PageSpeed Insights public API** | **`NOT_VERIFIED`** | Daily anonymous quota exceeded (`Quota exceeded for quota metric 'Queries'`) on `2026-12-30`. **Mitigated** by live Playwright Chromium desktop, mobile, and Slow 4G + 4× CPU CDP timing (plus historic local Lighthouse `13.0.1` baseline) | Re-verify via browser PageSpeed Insights web UI (`pagespeed.web.dev`) after `photo-infra-hero.webp` compression |
| **NV-02** | **CrUX Field Core Web Vitals** | **`NO_CRUX_DATA`** | Domain newly launched (`2026-12`); GSC reports insufficient 90-day real-user traffic (updated `2026-12-29`) | Re-check monthly once organic traffic grows |
| **NV-03** | **Bing Places for Business** | **`NOT_VERIFIED`** | Not accessible without Microsoft account sign-in; likely non-existent given zero UK directory presence | Check & import from verified GBP once GBP is live |
| **NV-04** | **Direct AI Web UI Citations** (ChatGPT Search, Perplexity, Gemini, Copilot) | **`NOT_VERIFIED`** | Logged-in interactive UI sessions were not executed in Phase 01; **Google grounded synthesis** was verified live across all 10 benchmark queries | Execute the 10-prompt manual benchmark matrix in incognito UK sessions on Day 1 of Phase 02 and monthly thereafter |
| **NV-05** | **Britannic Fire & Security / WLS / AV Installs live crawl** | **`NOT_VERIFIED`** | Returned HTTP `403` / Cloudflare bot challenge on raw Node fetch; verified via SERP citations & sitemap metadata instead | Spot-check in interactive browser if deeper UX benchmarking desired |

---

## 3. Mandatory Client Decisions & Facts Required Before Phase 02 Content/Local Work

*(Per operating rules: **zero** offices, certifications, reviews, partner tiers, brands, pricing, or legal approvals may be invented.)*

### 3.1 Legal, Address & Local SEO Policy
1. **Address policy for `108 Solihull Lane, Birmingham, England, B28 9LX` (Companies House):**
   - Is this a **staffed commercial premises with permanent signage** open to visitors during business hours (eligible for a public GBP address), **OR** a registered/residential/virtual address (MUST use **Service-Area Business** mode with address hidden on GBP)?
   - Should the registered office address and CRN `17415524` be displayed in the website footer / `/privacy-policy` / `/about` per UK Companies House trading disclosure regulations?
2. **Actual geographic service coverage:** Confirm whether Entity prioritises **Birmingham / Solihull / West Midlands** with nationwide UK coverage for larger commercial projects, or specific UK regions.
3. **Standard opening hours & legal name formatting:** Confirm trading hours (for GBP + `OpeningHoursSpecification`) and confirm `Entity Technologies Ltd` as canonical `Organization.legalName`.
4. **Formal Privacy Policy & Consent Mode legal sign-off:**
   - Formally approve published Privacy Policy wording and 365-day enquiry retention period.
   - Choose analytics consent posture to clear the **GA4 Urgent `0%` consent warning**: **Option A** (strict opt-in, zero pre-consent scripts, accept under-reporting) vs **Option B** (legally approved Consent Mode v2 configuration).

### 3.2 Technical, Partner & Accreditation Verification
5. **Paxton status:** Official partner tier (`Registered` / `Partner` / `Silver` / `Gold` / `Platinum`), exact systems installed (`Net2`, `Net2 Plus`, `Paxton10`, `PaxLock Pro`, `Entry`), and whether Entity already appears in the Paxton Installer Finder directory.
6. **Accreditations genuinely held:** Check yes/no for each: `NSI` (Silver/Gold), `SSAIB`, `NICEIC`, `ISO 9001`, `ISO 27001`, `Cyber Essentials` / `Plus`, `SafeContractor`, `CHAS`, `CNCI`, `BICSI`, `Enhanced DBS`-checked engineers (essential before `/sectors/education-schools`).
7. **Microsoft status & cloud scope:** Active Microsoft Partner / Solutions Partner designation? Confirmed delivery scope for Google Workspace migrations, tenant-to-tenant migrations, `SharePoint` intranets, `Entra ID` / Conditional Access, `Intune`, `DMARC/SPF/DKIM`, and Copilot readiness?
8. **Hardware brands & standards:** Confirm installed brands for **CCTV** (e.g. Hikvision, Axis, Hanwha, Avigilon, UniFi Protect, ANPR, ARC monitoring?), **Wi-Fi** (UniFi, Aruba, Meraki, Ruckus, Ekahau surveys?), **Cabling** (Cat6/Cat6A/OM3-OM4 fibre, Fluke testing, 15/25-yr warranty?), and **Interactive Screens** (Clevertouch, Promethean, SMART, ViewSonic, Samsung, Teams/Zoom Rooms?).

### 3.3 Commercial Proof & Growth Governance
9. **First-hand proof assets:** Can the client supply **rights-cleared real installation photos**, **3–5 completed project summaries** (sector, location/city, scope, outcome — anonymised if needed), and **existing satisfied customers** willing to leave the first Google/Trustpilot reviews?
10. **Survey/pricing transparency:** Does Entity offer a free initial site survey? Are indicative UK price ranges or starting-price bands approved for AEO cost guides?
11. **AI model training crawler policy:** Confirm whether `robots.txt` should keep allowing (`Allow`) or disallow (`Disallow`) **training-only crawlers** (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) while keeping **AI search/citation crawlers** (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`) **allowed**.
12. **Phase 02 Authorisation & UI Coordination:** Confirm approval of `PROPOSED_SITE_ARCHITECTURE.md` and coordinate with any parallel UI agent before executing `B-02` (`HomeHero.astro` H1 semantics) and `B-13` (heading deduplication) so no visual hero design changes occur.
