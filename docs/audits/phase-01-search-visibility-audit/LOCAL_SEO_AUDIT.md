# Local SEO Audit — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Market:** United Kingdom (B2B)  
**Status:** Strictly read-only public verification (Companies House, live website, Google Maps, GBP Manager, web search). Zero profiles created or altered.

---

## 1. Verified Legal & Business Entity Details

| Field | Companies House (`17415524`) | Live Website (`site_settings` rev 3) | Status / Consistency |
|---|---|---|---|
| **Legal Name** | `ENTITY TECHNOLOGIES LTD` | `Entity Technologies` (schema `Organization.name`); `Entity Technologies Ltd.` (titles, logo alt, footer) | **[P1] Inconsistent suffix** — standardise `legalName: "Entity Technologies Ltd"` |
| **Company Number** | `17415524` (Active, incorporated `2026-08-24`) | **Not displayed** | **[P2] Add CRN `17415524` to footer / `/about` / `/privacy-policy`** (UK Companies Act trading disclosure best practice!) |
| **Registered Address** | `108 Solihull Lane, Birmingham, England, B28 9LX` | **Not displayed** | **Client decision required** (public office vs Service-Area Business) |
| **Telephone** | N/A | `01213141218` (Birmingham `0121` STD code) | **[P2] Display cleanly as `0121 314 1218`; schema E.164 `+441213141218`** |
| **Email** | N/A | `enquiry@entitytechnologiesltd.co.uk` | Verified consistent (server recipient `Enquiry@...` kept private) |
| **Website** | N/A | `https://www.entitytechnologiesltd.co.uk/` | Verified canonical |
| **Service Coverage** | Registered in England (Birmingham) | `United Kingdom` | Confirm actual UK installation radius vs Midlands priority |
| **SIC Codes** | `62090` (Other IT service activities), `80200` (Security systems service activities) | Matches website services exactly | Verified aligned |
| **Director** | `Mohammed Shahzad` (British, Identity verified, appointed `2026-08-24`) | Not listed | Optional `/about` leadership context |

> [!IMPORTANT]
> **UK Companies House Trading Disclosure:** Under UK Company, Limited Liability Partnership and Business (Names and Trading Disclosures) Regulations 2015, a UK limited company should display its registered name, company registration number (`17415524`), place of registration (England & Wales), and registered office address on its business website and emails. Confirm wording and address preference with the client/accountant.

---

## 2. NAP Consistency Audit

| Source | Name | Address | Phone | Website | Notes |
|---|---|---|---|---|---|
| **Companies House** | `ENTITY TECHNOLOGIES LTD` | `108 Solihull Lane, Birmingham, B28 9LX` | — | — | Authoritative UK public record |
| **Live Website** | `Entity Technologies` / `Entity Technologies Ltd.` | Omitted | `01213141218` | `https://www.entitytechnologiesltd.co.uk/` | Formatting & missing address/CRN |
| **Endole.co.uk** | `Entity Technologies Ltd` | `108 Solihull Lane, Birmingham, B28 9LX` (via CH mirror) | — | `https://entitytechnologiesltd.co.uk/` | Links to **legacy apex** (resolves via `301` → `www`) |
| **Google Business Profile** | **MISSING** | — | — | — | **Does not exist** |
| **Google Maps (Search)** | Collision: *Entity Technologies Private Limited* (Hyderabad, India — permanently closed) & unrelated `entityuk.co.uk` / `entityltd.com` | — | — | — | **Severe entity confusion risk** |

---

## 3. Google Business Profile (GBP) Audit — **[P0 Critical]**

- **Current status:** **Does not exist** (verified `2026-12-30` inside `business.google.com/locations` and live Google Maps searches).
- **Business impact:** Zero visibility in Google Local Pack / Google Maps for Birmingham, Solihull, and West Midlands queries (`paxton installer birmingham`, `cctv installation birmingham`, `structured cabling birmingham`, `access control birmingham`) — where **Local Pack dominates above-the-fold clicks**.
- **Critical policy check (address compliance):**
  - Before creating GBP, confirm with the client whether `108 Solihull Lane, Birmingham, B28 9LX` is a **staffed commercial premises with permanent signage where customers visit during stated hours** (eligible for a public address) **OR** a **registered/residential/virtual address** (MUST be set up as a **Service-Area Business [SAB]** with address **hidden** to avoid Google suspension!).
- **Recommended GBP Blueprint (Once Policy Confirmed):**
  - **Business name:** `Entity Technologies Ltd` (exact legal name — **no keyword stuffing**, which triggers suspension)
  - **Primary category:** `Security system installation service` *(or `Computer support and services` — test whichever aligns with highest-value local lead mix; security installer captures access control + CCTV Local Pack strongly)*
  - **Secondary categories:** `Computer networking service`, `Telecommunications contractor`, `Computer security service`, `Audio visual consultant`, `Information services` *(verify exact available GBP category labels at creation time)*
  - **Service areas (if SAB / confirmed coverage):** e.g., Birmingham, Solihull, West Midlands, Coventry, Wolverhampton, United Kingdom *(only regions Entity genuinely serves)*
  - **Phone:** `0121 314 1218`
  - **Website:** `https://www.entitytechnologiesltd.co.uk/`
  - **Opening hours:** *Client to confirm*
  - **Services & Products:** Add every core service with clear descriptions (Paxton Access Control, Door Entry Systems, Commercial CCTV, Microsoft 365 Migrations, SharePoint Consultancy, Business Wi-Fi, Structured Cabling, Interactive Screens)
  - **Photos:** Logo, branded van/engineer work (real only!), genuine installed doors/cabinets/screens (*zero stock photos*)
  - **Verification:** Complete video/phone/postcard verification directly by client owner (`Shazad1210@googlemail.com`).

---

## 4. External Profiles, UK Directories & Supplier Directories Audit

| Platform / Directory | Status (`2026-12-30`) | Priority | Recommended Action |
|---|---|---|---|
| **Google Business Profile** | **Not found** | **P0** | Create & verify under client account (SAB vs storefront per `B28 9LX` policy) |
| **Bing Places for Business** | **NOT_VERIFIED** (likely absent) | **P1** | Import directly from verified GBP once live (powers Bing/Copilot local answers) |
| **LinkedIn Company Page** | **Not found** | **P1** | Create official page matching legal name, logo, CRN, `0121 314 1218`, website URL; add to `sameAs` |
| **Apple Business Connect** | **NOT_VERIFIED** | **P2** | Claim once address/service-area & phone confirmed (powers Apple Maps/Siri) |
| **Paxton Installer Directory** (`paxton-access.com`) | **Not verified** | **P0** *(if eligible)* | Confirm official Paxton registration/partner tier; submit listing with website URL (high-trust UK citation + referral source!) |
| **Microsoft Partner Directory** | **Not verified** | **P2** *(if eligible)* | List only if client holds an active Microsoft Partner / Solutions Partner designation |
| **Other Hardware Partner Directories** | **Not verified** | **P2** *(if eligible)* | Hikvision / Axis / Ubiquiti / Aruba / Clevertouch / Promethean (only verified partner status) |
| **Greater Birmingham Chambers of Commerce** | **Not found** | **P2** | Evaluate membership for genuine local B2B trust, networking & editorial backlink |
| **UK B2B & Local Directories** (`Yell`, `Thomson Local`, `192.com`, `Bark`, `FreeIndex`, `Checkatrade` where relevant) | **Not found** | **P2** | Claim free consistent NAP listings (avoid spammy paid aggregator packages) |
| **B2B Review / IT Directories** (`Clutch.co`, `GoodFirms`, `Trustpilot`, `DesignRush`) | **Not found** | **P2** | Create Trustpilot & Clutch profiles as soon as inaugural clients can leave genuine verified reviews |
| **Trade Accreditation Directories** (`NSI`, `SSAIB`, `Cyber Essentials`, `SafeContractor`, `CHAS`, `NICEIC`, `BICSI`) | **Unknown** | **P1** *(if held)* | If client holds any certification, ensure live directory profile links back to `https://www.entitytechnologiesltd.co.uk/` |
| **Companies House** | **Active (`17415524`)** | Verified | Keep accurate; link inside `/about` footer if desired |
| **Endole.co.uk** | **Active mirror** | Verified | Update website link from legacy apex to `https://www.entitytechnologiesltd.co.uk/` if account claimable (optional; `301` already handles it) |

---

## 5. Local Landing Page Guidance (Zero Doorway Spam)

- **Justified now (Phase 02, Days 61–90):** **ONE** authentic regional page — `/locations/birmingham-west-midlands` — justified by the verified Birmingham `0121` phone number, Companies House `B28 9LX` presence, and adjacent Solihull commercial demand. Include genuine regional context (business parks, commercial estates, response coverage, real local projects when available).
- **NOT justified yet:** Do **not** auto-generate thin city pages (`/london`, `/manchester`, `/leeds`, `/bristol`, `/liverpool`, etc.) without real client offices, local engineers, or verified regional project case studies — Google treats thin cloned city pages as doorway spam.
