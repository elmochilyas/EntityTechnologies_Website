# Content & AEO Gap Analysis — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Scope:** Evaluation of all 6 live public URLs (`/`, `/access-control`, `/cloud-solutions`, `/it-infrastructure`, `/contact`, `/privacy-policy`) against search intent, commercial relevance, technical depth, direct-answer quality, FAQs, E-E-A-T, conversion, internal linking, and structured data.  
**Design guardrail:** Recommendations preserve the approved visual identity and existing typography-only homepage hero (`HomeHero.astro`).

---

## 1. Page-by-Page Audit Scorecard

| Page URL | Words (main) | Intent Alignment | Commercial Depth | Direct-Answer / AEO Quality | E-E-A-T & Proof | Conversion Clarity | Internal Linking | Schema Accuracy |
|---|---:|---|---|---|---|---|---|---|
| `/` | `529` | Moderate — strong brand framing, weak non-branded anchors | Low–Moderate (broad overview only) | Low (3× duplicated H1; generic copy) | Low (no CRN, no accreditations, no proof, no address) | Good (clear hero/dock CTAs) | Good to 3 hubs, missing dedicated spokes | Needs `legalName`, `sameAs`, E.164 phone |
| `/access-control` | `1,185` | Moderate — keyword-free H1, bundles 3 services | Moderate (names Paxton, locks, handles, CCTV) | Low (7 hedged FAQs; omits Net2/Paxton10/PaxLock) | Low (no partner tier, no NSI/SSAIB, no real project photos) | Good (contextual `?capability=` CTAs; missing visible phone) | Moderate (links to `/contact` variants — triggers param indexing!) | Missing `FAQPage` |
| `/cloud-solutions` | `1,310` | Moderate — keyword-free H1, bundles 5 services | Low–Moderate (omits Entra ID, Intune, Exchange Online, MFA) | Low (6 hedged FAQs; 14 duplicate H3s) | Low (no Microsoft Partner status, no case studies) | Good (missing visible phone) | Moderate (links to `/contact` variants) | Missing `FAQPage` |
| `/it-infrastructure` | `1,437` | Low–Moderate — keyword-free H1, mixes cabling + Wi-Fi + CCTV + screens | Low–Moderate (omits Cat6/Cat6A, PoE, Ekahau, Wi-Fi 6E/7, Teams Rooms) | Low (6 hedged FAQs; CCTV cannibalisation; 8 duplicate H3s) | Low (no CNCI/BICSI/warranties/brands) | Good (missing visible phone) | Moderate (links to `/contact` variants) | Missing `FAQPage` |
| `/contact` | `199` | High (clean 2-step quotation form) | Appropriate for conversion route | N/A | Good (`01213141218` + email visible) | Strong (clear Turnstile + 2-step flow) | Clean (needs param `noindex`) | `ContactPage` OK |
| `/privacy-policy` | `205` | Legal utility | Adequate provisional summary | N/A | Needs formal client legal sign-off + CRN/registered address | Clear contact email/phone | Minimal | Missing `WebPage` |

---

## 2. Why Current Live Copy & FAQs Underperform for SEO and AI Citations

### 2.1 Hedged, Non-Answer FAQ Audit (All `19` Live FAQs)

AI answer engines (Google AI Mode, ChatGPT Search, Perplexity, Copilot) extract **direct, factual, entity-rich answers** (~40–80 words each). Current live FAQs systematically avoid giving concrete answers:

| Page | Actual Live FAQ Question | Actual Live Answer Excerpt (Too Generic) | Recommended Direction (Pending Client Technical Confirmation) |
|---|---|---|---|
| `/access-control` | *What type of access control system is suitable?* | *"The right approach depends on your entrances, users, credentials and working patterns. An assessment gives those decisions a clear starting point."* | Define the actual UK options directly: **Paxton Net2** (PC-based networked sites), **Paxton10** (combined access & video, web-based, smartphone keys), and **PaxLock Pro** (wireless smart handles for retrofit doors) — then note when a site survey confirms fit. |
| `/access-control` | *Can existing doors be considered?* | *"Existing doors and entrance equipment can be reviewed as part of the assessment. Compatibility is considered before a solution is proposed..."* | Directly explain fire-door compliance considerations (maglocks vs electric strikes, fail-safe release tied to fire alarms, BS EN 179/1125) and wireless handle retrofits where running new cable is disruptive. |
| `/access-control` | *Can multiple entrances be managed?* | *"Multiple entrances can be discussed as part of one access-management requirement..."* | State real platform capabilities: central browser/PC administration, user groups, time zones, instant lost-fob revocation, multi-site scaling. |
| `/cloud-solutions` | *How should a cloud migration begin?* | *"Begin by understanding the current services, information, dependencies and working requirements."* | Outline concrete UK B2B migration steps: (1) tenant & mailbox/file audit, (2) licence mapping (e.g. Business Standard vs Business Premium), (3) DNS/SPF/DKIM/DMARC & Entra ID readiness, (4) phased pilot & cutover wave, (5) post-migration MFA & governance. |
| `/cloud-solutions` | *Why does identity management matter?* | *"Identity management helps connect people, permissions and services into an approach that is easier to understand and review."* | Name real entities: **Microsoft Entra ID**, **Multi-Factor Authentication (MFA)**, **Conditional Access**, role-based permissions, and **Microsoft Intune** (only if confirmed offered). |
| `/it-infrastructure` | *Why does structured cabling matter?* | *"Structured cabling creates an organised technical base for the network and connected equipment."* | Specify concrete cabling tiers (Cat6 vs Cat6A for 10 Gbps / PoE++ APs, fibre uplinks between comms cabinets, Fluke testing & certification, tidy patching). |
| `/it-infrastructure` | *How should business Wi-Fi be planned?* | *"Coverage, capacity, building layout and the way people use the space should all be considered..."* | Describe predictive & on-site RF surveys (e.g. Ekahau if used), ceiling AP placement, 2.4/5/6 GHz planning, VLAN segmentation for staff/guest/IoT/CCTV, roaming handoff. |

### 2.2 Keyword & Entity Vocabulary Missing from Live Site

| Cluster | High-Value Entities Present in UK Competitor Pages / SERPs | Present on Entity Live Site? |
|---|---|---|
| Paxton | `Net2`, `Net2 Plus`, `Paxton10`, `PaxLock Pro`, `Paxton Entry`, `Paxton Key app`, `partner tier` | **No** (only generic `"Paxton"`) |
| Door Entry / Locks | `IP intercom`, `audio/video entry`, `fail-safe`, `fire alarm release`, `BS EN 179/1125` | **No** (only `"magnetic locks"`, `"door entry systems"`) |
| Commercial CCTV | `IP CCTV`, `NVR`, `PoE`, `ANPR`, `4K`, `UK GDPR`, `privacy masking`, `ARC monitoring` | **No** (only generic `"indoor/outdoor monitoring"`) |
| Microsoft 365 | `Exchange Online`, `OneDrive`, `Teams`, `Business Premium`, `Google Workspace migration`, `tenant-to-tenant`, `ShareGate` / `BitTitan` | **No** (only generic `"Microsoft 365"`, `"SharePoint"`) |
| Identity | `Microsoft Entra ID`, `MFA`, `Conditional Access`, `Microsoft Intune`, `MDM/MAM`, `SSO` | **No** (only `"identity management"`) |
| Networking & Wi-Fi | `Cat6`, `Cat6A`, `OM3/OM4 fibre`, `PoE/PoE+`, `Wi-Fi 6/6E/7`, `VLAN`, `RF heatmap / Ekahau`, `BS EN 50173`, `Fluke test` | **No** (only generic `"structured cabling"`, `"business Wi-Fi"`) |
| Interactive Screens | `65"/75"/86"`, `4K touch`, `Microsoft Teams Rooms`, `Zoom Rooms`, `Clevertouch/Promethean/SMART/ViewSonic`, `motorised mount` | **No** (only `"interactive displays"`) |
| Local / Entity | `Birmingham`, `West Midlands`, `Solihull`, `Company No. 17415524` | **No** (only `"United Kingdom"` and `01213141218`) |

### 2.3 E-E-A-T & First-Hand Evidence Gaps — **[P1 High]**

- **Experience:** `0` real project case studies, `0` verified client installation photos (existing imagery is manufacturer product photography / Pexels stock / illustrations — note: never falsely claim stock photos are Entity installations!).
- **Expertise:** `0` named technical guides, `0` comparison tables, `0` named engineer/director bios (`Mohammed Shahzad` verified at Companies House but no `/about` page).
- **Authoritativeness:** `0` accreditation badges, `0` manufacturer partner tiers displayed, `1` external link (`endole.co.uk`).
- **Trust:** `0` reviews, no company registration number (`17415524`) in footer/legal pages, no registered/trading address disclosure (subject to client decision), no response-time or warranty commitments.

### 2.4 Contextual Internal Linking Gaps

- Existing pages link only to each other via Header/Footer + `/contact?...` CTAs.
- There are **zero** inline contextual links inside body copy connecting related solutions (e.g., `/access-control` body → `/structured-cabling` for PoE door controllers; `/interactive-screens` → `/cloud-solutions` for Microsoft Teams Rooms).
- Once dedicated pages launch, implement clean hub-and-spoke internal linking (see [PROPOSED_SITE_ARCHITECTURE.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/PROPOSED_SITE_ARCHITECTURE.md)).

---

## 3. Content Requiring Client-Provided Facts or Technical Validation

Per repository operating rules, **no facts, certifications, pricing, or geographic claims may be invented**. The following table lists every content input the client must confirm before Phase 02 drafting:

| # | Required Client Fact / Proof | Unlocks Which Pages / Sections | Priority |
|---|---|---|---|
| 1 | Official **Paxton partner status / tier** (`Partner`, `Silver`, `Gold`, `Platinum`, or `Registered installer`) | `/paxton-access-control`, `/access-control`, `/about`, Paxton directory listing | **P0** |
| 2 | Which exact **Paxton systems** are installed (`Net2`, `Paxton10`, `PaxLock Pro`, `Entry`) | `/paxton-access-control`, Net2 vs Paxton10 guide | **P0** |
| 3 | **Public address / service-area policy** for `108 Solihull Lane, Birmingham, B28 9LX` & actual UK regions covered | Footer, `/about`, `/locations/birmingham-west-midlands`, GBP, `LocalBusiness` schema | **P0** |
| 4 | **Security / IT / H&S accreditations actually held** (`NSI`, `SSAIB`, `NICEIC`, `ISO 9001`, `ISO 27001`, `Cyber Essentials`, `SafeContractor`, `CHAS`, `CNCI`, `BICSI`, `DBS` checks) | Trust strip, all commercial service pages, `/sectors/education-schools` | **P1** |
| 5 | **Microsoft Partner status** & cloud scope (`M365`, `Google Workspace` migrations, `tenant-to-tenant`, `Intune`, `Entra ID`, `Copilot`) | `/cloud-solutions`, `/cloud-migrations`, `/sharepoint-consultancy`, `/microsoft-entra-identity-management` | **P1** |
| 6 | **Hardware brands supplied/installed** for CCTV (Hikvision/Hanwha/Axis/Avigilon/UniFi Protect), Wi-Fi (UniFi/Aruba/Meraki/Ruckus), Cabling (Excel/Connectix/Panduit), Interactive Screens (Clevertouch/Promethean/SMART/ViewSonic/Samsung) | Dedicated service pages & FAQ accuracy | **P1** |
| 7 | **Surveying, testing & warranty standards** (Ekahau Wi-Fi surveys? Fluke cabling test certs? 15/25-year cabling warranties? Free site surveys?) | `/business-wifi-installation`, `/structured-cabling`, CTAs | **P1** |
| 8 | **Real installation photos** (rights-cleared) + **3–5 project case-study notes** (sector, location/city, scope, equipment, outcome — client anonymised if preferred) | `/case-studies`, service hubs, GBP photos, E-E-A-T | **P1** |
| 9 | **Ongoing support / SLA / maintenance offerings** & **opening hours** | Service FAQs, `/contact`, GBP, `OpeningHoursSpecification` schema | **P2** |
| 10 | **Indicative UK project price ranges** (if willing to publish ranges/factors) | `/guides/access-control-cost-uk`, `/guides/commercial-cctv-installation-cost-uk` | **P2** |
| 11 | **Company bio / years of combined engineering experience** (factual only) | `/about`, `Person` / author E-E-A-T attribution on guides | **P2** |
| 12 | **Formal legal sign-off on Privacy Policy** (incl. CRN `17415524` & registered office disclosure) | `/privacy-policy` compliance | **P1** |
