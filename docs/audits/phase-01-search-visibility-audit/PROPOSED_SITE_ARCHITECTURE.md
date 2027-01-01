# Proposed Future Site Architecture — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Design guardrail:** Preserves the approved visual identity, common header/footer, and existing homepage hero (`HomeHero.astro`). Expands cleanly inside the **single Astro SSR + Cloudflare Workers + D1** stack (no parallel framework or page builder).

---

## 1. Why the Current 5-Page Architecture Limits Growth

- **Current state:** `5` indexable URLs (`/`, `/access-control`, `/cloud-solutions`, `/it-infrastructure`, `/contact`) + `/privacy-policy`.
- **Competitor benchmark:** `14` to **`508`** URLs (`ACCL`: 7 sitemaps; `SEGwifi`: 65 URLs; `ThinkShare`: 197 URLs; `Valto`: 508 URLs).
- **Structural failures:**
  - `13+` distinct UK B2B buying intents compete on only `3` broad service hubs.
  - **CCTV is cannibalised** across `/access-control` and `/it-infrastructure`.
  - High-ROI exact commercial intents (`Paxton installer`, `Door entry`, `Interactive screens`, `Structured cabling`, `Business Wi-Fi`, `SharePoint consultancy`, `Entra ID`, `Microsoft 365 migration`) have **zero dedicated URLs**.
  - Zero trust/proof pages (`/about`, `/case-studies`), zero informational AEO guides (`/guides/`), and zero justified regional landing page (`/locations/birmingham-west-midlands`).

---

## 2. Target Site Tree (Phased, Lean & High-Intent — ~30 URLs Total)

```text
https://www.entitytechnologiesltd.co.uk/
│
├── /                                      [EXISTING - P0] Core Hub (keep visual hero, fix H1 semantics)
├── /about                                 [NEW - P1] Entity, CRN 17415524, team, verified accreditations
├── /contact                               [EXISTING - P0] Conversion (noindex,follow on ?query= variants)
├── /privacy-policy                        [EXISTING - P2] Legal notice (align robots + sitemap + CRN)
│
├── /access-control                        [EXISTING - P0] Pillar Hub: Commercial Access Control
│   ├── /paxton-access-control             [NEW - P0] Paxton Net2, Paxton10, PaxLock Pro, Entry
│   ├── /door-entry-systems                [NEW - P1] Commercial video/audio intercoms & entry panels
│   └── /cctv-installation                 [NEW - P0] Commercial IP CCTV (RESOLVES CANNIBALISATION)
│
├── /cloud-solutions                       [EXISTING - P0] Pillar Hub: Microsoft 365 & Cloud Solutions
│   ├── /cloud-migrations                  [NEW - P0] M365, Google Workspace, Email & Tenant migrations
│   ├── /sharepoint-consultancy            [NEW - P1] SharePoint intranets, document mgmt & migrations
│   └── /microsoft-entra-identity-management [NEW - P1] Entra ID, MFA, Conditional Access, Intune*
│
├── /it-infrastructure                     [EXISTING - P0] Pillar Hub: Networking & IT Infrastructure
│   ├── /business-wifi-installation        [NEW - P0] Commercial Wi-Fi design, surveys & installs
│   ├── /structured-cabling                [NEW - P0] Cat6, Cat6A, comms cabinets & fibre*
│   └── /interactive-screens               [NEW - P0] Meeting room, boardroom & classroom touchscreens
│
├── /case-studies                          [NEW - P1*] Proof Hub (GATED on client real project data)
│   └── /case-studies/[slug]               [NEW - P1*] Individual installation stories (real photos only)
│
├── /sectors                               [NEW - P2*] Justified B2B Industry Pages (client-confirmed)
│   ├── /sectors/offices                   [NEW - P2] Multi-discipline office fit-outs
│   ├── /sectors/education-schools         [NEW - P2*] Access, CCTV & screens (verify DBS first)
│   ├── /sectors/warehouses-industrial     [NEW - P2] Warehouse CCTV, Wi-Fi & multi-site access
│   └── /sectors/commercial-property       [NEW - P2] Multi-tenant door entry & landlord security
│
├── /locations                             [NEW - P2*] Evidence-Led Regional Coverage (ZERO doorway spam)
│   └── /locations/birmingham-west-midlands [NEW - P0*] Anchored by 0121 + B28 9LX (client-confirmed)
│
└── /guides                                [NEW - P1] AEO Knowledge Hub & Decision Guides
    ├── /guides/paxton-net2-vs-paxton10                    [NEW - P1]
    ├── /guides/commercial-cctv-uk-gdpr-checklist          [NEW - P1]
    ├── /guides/cat6-vs-cat6a-structured-cabling           [NEW - P1]
    ├── /guides/file-server-to-sharepoint-migration        [NEW - P1]
    ├── /guides/meeting-room-interactive-screen-guide      [NEW - P2]
    ├── /guides/business-wifi-survey-guide                 [NEW - P2]
    ├── /guides/access-control-cost-uk                     [NEW - P2*] (requires client price bands)
    └── /guides/commercial-cctv-installation-cost-uk       [NEW - P2*] (requires client price bands)
```
*\*Gated on client confirmation / real assets — do NOT publish placeholder or unverified pages.*

**URL design note:** Flat root slugs (`/paxton-access-control`, `/cctv-installation`, `/interactive-screens`, etc.) are chosen over deeply nested paths to keep URLs concise, match the existing `/access-control`, `/cloud-solutions`, `/it-infrastructure` pattern, and stay compatible with the existing D1 `pages` / CMS slug model (`BreadcrumbList` conveys hierarchy cleanly).

---

## 3. Header & Footer Navigation (Minimal Visual Disruption)

- **Desktop Header:** Keep clean 5-link top navigation (`Home`, `Access Control`, `Cloud Solutions`, `IT Infrastructure`, `About`) + `Get in touch` button. Add lightweight accessible **dropdown menus** under the 3 service pillars on hover/click/keyboard to expose the Tier 1 dedicated service pages within 1 click (zero clutter).
- **Footer:** Expand the `Services` column cleanly (or split into `Security`, `Cloud & IT`, `Company & Resources`) so every dedicated service page, `/about`, `/case-studies`, `/guides`, and `/locations/birmingham-west-midlands` receives sitewide crawlable internal link equity (zero orphan pages).

---

## 4. Internal Linking & Hub-and-Spoke Map

| Source Page | Contextual Inline Links Required | Target Anchor Intent |
|---|---|---|
| `/` | 3 Pillar Hubs + Featured links to `/paxton-access-control`, `/cctv-installation`, `/interactive-screens` + `/about` | Exact service labels |
| `/access-control` | Spoke links → `/paxton-access-control`, `/door-entry-systems`, `/cctv-installation`; cross-link → `/structured-cabling` (PoE/door cabling) | Natural in-sentence anchors |
| `/cctv-installation` | Cross-link → `/access-control` (integrated security), `/structured-cabling` (PoE camera runs), `/guides/commercial-cctv-uk-gdpr-checklist` | Compliance & integration |
| `/cloud-solutions` | Spoke links → `/cloud-migrations`, `/sharepoint-consultancy`, `/microsoft-entra-identity-management`; cross-link → `/interactive-screens` (Teams Rooms) | Workflow connections |
| `/it-infrastructure` | Spoke links → `/business-wifi-installation`, `/structured-cabling`, `/interactive-screens`; cross-link → `/cctv-installation` (only 1 short link — remove duplicate CCTV section!) | Clean topical ownership |
| Every `/guides/*` | 2–3 contextual links back to matching Tier 1 commercial service page + `/contact` CTA | Funnel progression |
| `/locations/birmingham-west-midlands` | Links to all Tier 1 commercial service pages + Birmingham/West Midlands case studies | Local → service authority |

---

## 5. CMS & Technical Implementation Path (Single Worker + D1)

Without violating the repository's single-app/no-page-builder rule:
1. **Do NOT touch `home` hero design.** Preserve `.stable-stack` interactive stability rules.
2. **Option recommended:** Add ONE clean reusable template family (`ServiceSpokePage.astro`, `GuidePage.astro`, `CaseStudyPage.astro`) backed by additive D1 migrations (`0004_seo_expansion.sql`) introducing typed `content_pages` (or extending `pageSlugSchema` cleanly in `contracts.ts` + `canonicalRoutes` in `seo.ts`).
3. **Reuse existing admin CMS security:** Same Cloudflare Access JWT middleware, draft/preview/publish workflow, CAS revision checks, private R2 media picker, and Zod plain-text validation.
4. **Automatic sitemap inclusion:** Update `src/pages/sitemap.xml.ts` and `getSitemapRecords()` to pull all published, indexable service spokes, guides, case studies, sectors, and regional pages with **accurate per-page `lastmod`**.

---

## 6. Explicit Guardrail: What NOT to Build
- **NO** mass-generated city/postcode doorway pages (`/access-control-london`, `/access-control-manchester`, etc.).
- **NO** AI-generated fluff blog posts targeting irrelevant informational traffic.
- **NO** fake case studies, invented reviews, stock photos claimed as real installations, or unverified accreditation pages.
