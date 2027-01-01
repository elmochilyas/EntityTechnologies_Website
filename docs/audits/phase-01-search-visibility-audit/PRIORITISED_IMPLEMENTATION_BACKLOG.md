# Prioritised Implementation Backlog & 30/60/90-Day Roadmap

**Audit date:** 30 December 2026 (UTC)  
**Target website:** `https://www.entitytechnologiesltd.co.uk/`  
**Classification:** **P0** Critical · **P1** High · **P2** Medium · **P3** Optional  
**Status:** Proposal only — **NO implementation started pending explicit Phase 02 authorisation.**

---

## 1. Master Prioritised Backlog

| ID | Priority | Workstream | Action Item | Evidence Ref | Owner | Effort | Dependency / Blocker | Expected Impact | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|---|
| **B-01** | **P0** | Technical SEO | Emit `noindex, follow` (meta + `X-Robots-Tag`) on `/contact` whenever query params exist | `GSC-03`, `TECH-01` | Eng | S | None | Stops duplicate `/contact?...` indexing (`3` indexed, `9` canonicalised) | Clean `/contact` = `index, follow`; `/contact?service=x` = `noindex, follow` |
| **B-02** | **P0** | On-Page / A11y | Fix 3× duplicated homepage `<h1>` text & mid-word typing truncation in `HomeHero.astro` *(preserve visual design!)* | `TECH-02` | Eng | S | Coordinate w/ UI agent | Clean primary `<h1>` for Google, AI & screen readers | Single semantic `<h1>` in DOM; hero looks/animates identically; layout-stability E2E passes |
| **B-03** | **P0** | Analytics | Resolve GA4 Urgent `0%` consent rate warning (fix `gtag('consent','default'/'update')` order; legal review of Consent Mode v2) | `ANA-01` | Eng + Client | S–M | Client legal stance | Accurate organic attribution & behavioural modelling | GA4 Urgent warning cleared or formally documented; zero pre-consent PII/cookies |
| **B-04** | **P0** | Local SEO | Confirm address policy (`108 Solihull Lane, B28 9LX` storefront vs SAB) & create/verify **Google Business Profile** | `GSC-A2`, `LOCAL` | Client + SEO | M | Client verification | Unlocks Local Pack / Maps visibility & resolves entity collision | Verified GBP live with `0121 314 1218`, legal name, categories & services |
| **B-05** | **P0** | Off-Page / Entity | Collect Client Fact Pack (Paxton tier, accreditations, hardware brands, real photos, service radius, privacy legal sign-off) | `CONTENT`, `BLOCKERS` | Client | S | None | Unlocks accurate E-E-A-T, schema & Tier 1 pages | Written sign-off recorded in `docs/` |
| **B-06** | **P0** | Content / Arch | Build & launch `/cctv-installation` and remove competing primary CCTV copy from `/it-infrastructure` | `KEYWORD`, `CONTENT` | Eng + SEO | M | `B-05`, `B-15` | Eliminates CCTV cannibalisation; targets commercial CCTV cluster | Live 200, in sitemap, `FAQPage` + `Service` schema, contextual links |
| **B-07** | **P0** | Content / Arch | Build & launch `/paxton-access-control`, `/interactive-screens`, `/business-wifi-installation`, `/structured-cabling`, `/cloud-migrations` | `KEYWORD`, `COMPETITOR` | Eng + SEO | L | `B-05`, `B-15` | Captures highest-value commercial UK B2B queries | Each page >=800 words, verified specs, comparison table, FAQs, schema, in sitemap |
| **B-08** | **P1** | Technical SEO | Add `301` trailing-slash removal redirect (Cloudflare Redirect Rule or middleware) preserving query strings | `TECH-03` | Eng | S | None | Eliminates 5 duplicate `200` trailing-slash URLs | `/access-control/` → `301 /access-control` |
| **B-09** | **P1** | Technical SEO | Fix Astro streaming SSR dropped headers (`Cache-Control`, `X-Robots-Tag`) on `/privacy-policy` & `404` | `TECH-04` | Eng | S | None | Ensures `404` sends `X-Robots-Tag: noindex, nofollow` & proper cache | Headers verified via live `curl`/`fetch` |
| **B-10** | **P1** | Performance | Re-encode `photo-infra-hero.webp` (`324.3 KB` → `<=90 KB`), `cctv-outdoor-perimeter.webp` (`211.6 KB`), add hero preload on `/access-control` | `TECH-05` | Eng | S | None | Drops `/it-infrastructure` mobile 4G LCP below `2,500ms` | All 5 routes `<2.5s` throttled mobile 4G LCP |
| **B-11** | **P1** | Technical SEO | Fix `sitemap.xml` `sharedLastMod` overwrite in `src/server/seo.ts` to emit true per-page `lastmod` | `TECH-06` | Eng | S | None | Restores Google's trust in sitemap freshness | Editing settings does not bump untouched pages |
| **B-12** | **P1** | Technical SEO | Fix no-JS broken `<img>` tags (`5` on `/cloud-solutions`, `3` on `/it-infrastructure`) | `TECH-07` | Eng | S | None | 100% crawler/no-JS visual reliability | `0` broken imgs with JS disabled across all pages |
| **B-13** | **P1** | On-Page / A11y | Deduplicate SSR headings (`ServiceCards`, `CloudEcosystem`, `InfrastructureFloorplan`); replace footer/banner `<h2>` with `<p>` | `TECH-08` | Eng | S | Coordinate w/ UI agent | Clean semantic outline across all routes | Zero duplicate H3s; valid heading hierarchy |
| **B-14** | **P1** | On-Page / Schema | Shorten titles (`/access-control`, `/it-infrastructure` <=60 chars), align H1s/subheadings, add `legalName`, CRN `17415524`, E.164 phone `+441213141218`, `sameAs`, `FAQPage` JSON-LD | `TECH-09`, `AEO` | Eng + SEO | S–M | `B-05` for `sameAs` | Higher CTR, entity disambiguation & AI extraction | Validated in Rich Results / Schema validator |
| **B-15** | **P1** | Architecture | Extend CMS/D1 schema (`0004_seo_expansion.sql`) for reusable service spokes, guides, case studies, sectors & regional hub | `ARCH` | Eng | M | Approval of `PROPOSED_SITE_ARCHITECTURE.md` | Enables Phase 02 publishing without redeploys | Draft/preview/publish/CAS/sitemap working |
| **B-16** | **P1** | Analytics | Link GSC `sc-domain:entitytechnologiesltd.co.uk` → GA4 Property `571461018`; invite `Shazad1210@googlemail.com` as GA4 Admin (standard Chrome) | `GSC-01`, `ANA-02`, `ANA-04` | Client / Dev | S | Chrome login | Unlocks organic query → enquiry reporting & client ownership | Linked in both GSC & GA4 Admin |
| **B-17** | **P1** | Analytics | Disable Enhanced Measurement `Form interactions` (duplicate `form_start`), remove unused Key Events (`purchase`, `close_convert_lead`, `qualify_lead`), test `phone_click`/`email_click`, filter internal IP | `ANA-03`, `ANA-04` | SEO / Client | S | `B-16` | Clean conversion reporting | Only genuine funnel/lead Key Events active |
| **B-18** | **P1** | Bing / AI | Verify **Bing Webmaster Tools** (import from GSC), submit `sitemap.xml`, claim **Bing Places** (post-GBP) | `AEO` | Client + SEO | S | Bing login + `B-04` | Unlocks Bing, Copilot & ChatGPT/AI retrieval parity | Verified in Bing WMT & Places |
| **B-19** | **P1** | Content / Arch | Build & launch `/door-entry-systems`, `/sharepoint-consultancy`, `/microsoft-entra-identity-management`, `/about`, and rewrite all 19 existing FAQs | `CONTENT`, `AEO` | SEO + Eng | L | `B-05`, `B-15` | Full commercial service coverage + credible E-E-A-T | Live, direct-answer FAQs, schema valid |
| **B-20** | **P1** | Local / Off-Page | Create **LinkedIn Company Page** & claim **Paxton Installer Directory** listing (if eligible) + verified accreditation directories | `LOCAL`, `BACKLINK` | Client + SEO | M | `B-05` | High-trust UK entity links & referral leads | Live canonical links → `www.entitytechnologiesltd.co.uk` |
| **B-21** | **P1** | Conversion | Add visible click-to-call (`0121 314 1218`) near mobile mid-page/closing CTAs on service pages | `ANA-07` | Eng | S | Coordinate w/ UI agent | Lifts mobile B2B enquiry conversion rate | `phone_click` fires cleanly on tap |
| **B-22** | **P2** | Regional SEO | Build & launch `/locations/birmingham-west-midlands` (single authentic regional hub) | `LOCAL` | SEO + Eng | M | `B-04`, `B-05` | Captures `0121`/West Midlands commercial queries | Real regional details + local schema |
| **B-23** | **P2** | Content / AEO | Launch `/case-studies` hub + first 3–5 real project stories (rights-cleared photos only) | `CONTENT` | Client + SEO | M | Real client projects | Strongest E-E-A-T & B2B conversion driver | No stock photos claimed as real installs |
| **B-24** | **P2** | Content / AEO | Publish first 4 AEO guides: `Net2 vs Paxton10`, `Commercial CCTV UK GDPR`, `Cat6 vs Cat6A`, `File Server to SharePoint Migration` | `AEO`, `KEYWORD` | SEO + Client review | L | `B-05`, `B-15` | Captures research buyers & earns AI citations | Comparison tables + `Article`/`FAQPage` schema |
| **B-25** | **P2** | Technical SEO | Align `/privacy-policy` indexability vs `sitemap.xml`, expand description, add CRN `17415524` + `WebPage` schema | `TECH-10` | Eng + Client | S | Legal sign-off | Clean legal/indexability consistency | Consistent meta + sitemap + schema |
| **B-26** | **P2** | Technical SEO | Add Cloudflare Cache Rule for anonymous public HTML (`max-age=60, s-maxage=300`) + purge-on-publish or short TTL | `TECH-12` | Eng | S | Test `/admin` & `/contact` bypass! | Cuts TTFB from `~200–385ms` to `<50ms` edge | `cf-cache-status: HIT` on public HTML; `/admin` uncached |
| **B-27** | **P2** | Technical / DNS | Enable **DNSSEC** & add **CAA** records on `.co.uk` and `.com`; make `og:image:alt` page-specific; add URL query-param redaction in GA4 | `TECH-11`, `TECH-13`, `ANA-05` | Eng | S | None | Security hygiene & cleaner social previews | DoH confirms `DS` + `CAA` |
| **B-28** | **P2** | Bing / AEO | Implement **IndexNow** key + ping on CMS publish; set explicit AI search vs training crawler policy in `robots.txt` | `TECH-14`, `AEO` | Eng + Client | S | Client AI bot preference | Faster Bing/AI indexing + clear governance | Live IndexNow key & verified `robots.txt` |
| **B-29** | **P2** | Sector Pages | Launch justified sector pages (`/sectors/offices`, `/sectors/warehouses-industrial`, `/sectors/commercial-property`, `/sectors/education-schools` if DBS) | `ARCH` | SEO + Eng | L | `B-05` | Multi-discipline commercial fit-out queries | Unique case/requirement copy per sector |
| **B-30** | **P2** | Off-Page | Claim free consistent UK directories (`Yell`, `Clutch`, `Trustpilot`, `Apple Business Connect`, `Birmingham Chamber`), gather initial Google Reviews | `LOCAL`, `BACKLINK` | Client + SEO | M | `B-04` | Lifts local rankings, trust & AI consensus | Consistent NAP & live canonical URLs |
| **B-31** | **P3** | Content / AEO | Publish `/guides/meeting-room-interactive-screen-guide`, `/guides/business-wifi-survey-guide`, and cost guides (if client shares bands) | `ARCH` | SEO | M | Client pricing bands (cost guides) | Captures remaining informational funnel | Published with `Article` schema |
| **B-32** | **P3** | AEO | Add `/llms.txt` summarising canonical routes, services, CRN `17415524` & contact details | `TECH-15` | Eng | S | Phase 02 routes live | Optional convenience index for LLM agents | `200 text/plain` valid markdown |

---

## 2. 30-, 60- and 90-Day UK B2B Organic Growth Roadmap

### Days 1–30: Technical Hygiene, Measurement & Entity Foundation
- **Engineering sprint:** `B-01`, `B-02`, `B-08`, `B-09`, `B-10`, `B-11`, `B-12`, `B-13`, `B-14` (base schema/titles), `B-21`, `B-25`, `B-27`.
- **Analytics & Search Console:** `B-03`, `B-16`, `B-17`, `B-18` (Bing WMT verification + sitemap).
- **Client & Local:** `B-05` (Client Fact Pack), `B-04` (GBP creation & verification), `B-20` (LinkedIn + Paxton directory check).
- **Day 30 Milestone KPIs:** `0` parameterised `/contact` URLs indexed; `0` trailing-slash `200` duplicates; all `5` pages `<2.5s` mobile 4G LCP; clean semantic `<h1>` on `/`; GSC ↔ GA4 linked; GBP & Bing WMT verified; client fact pack signed off.

### Days 31–60: Commercial Architecture Expansion & Proof
- **Engineering + Content sprint:** `B-15` (CMS/D1 expansion), `B-06` (`/cctv-installation` — kills cannibalisation), `B-07` (5 core Tier 1 service pages), `B-19` (remaining 3 spokes + `/about` + rewritten FAQs w/ `FAQPage`), `B-23` (initial `/case-studies` once client supplies projects), `B-26` (Cloudflare Cache Rule).
- **Off-page:** Bing Places import, accreditation directory links, first review outreach to existing completed customers.
- **Day 60 Milestone KPIs:** `15+` high-intent indexable commercial pages submitted & indexed; `0` keyword cannibalisation across CCTV/access/infrastructure; first non-branded clicks/impressions in GSC on Paxton, CCTV, cabling, Wi-Fi, and interactive screens; first genuine Google Reviews live.

### Days 61–90: Authority, AEO Guides, Regional Hub & Re-Audit
- **Content & Local sprint:** `B-22` (`/locations/birmingham-west-midlands`), `B-24` (4 flagship AEO comparison/compliance guides), `B-29` (2–4 confirmed sector pages), `B-28` (IndexNow + AI bot policy), `B-30` (UK directories + Chamber + partner co-marketing), `B-31`/`B-32` (optional guides + `/llms.txt`).
- **Day 90 Re-Audit & Benchmark:** Compare against `SEO_BASELINE_METRICS.json`: GSC impressions/clicks/positions across non-branded clusters, GA4 + D1 enquiry volume by service, CrUX field CWV (if traffic threshold reached), referring domains growth, GBP impressions/calls/directions, and re-run the 10-prompt AI citation matrix across Google AI Mode, ChatGPT Search, Perplexity, Gemini, and Copilot.

---

## 3. Target Success Indicators (Directional — No Guaranteed Projections)

*Because the domain is 4 months old with minimal authority, avoid unrealistic vanity promises. Track concrete leading and lagging indicators:*
- **Leading (Days 1–60):** Technical cleanliness (`0` P0/P1 defects), indexed page expansion (`5 → 18–25` high-intent pages), GBP live & verified, referring domains (`1 → 10+` genuine directories/partners), GA4/D1 attribution accuracy.
- **Lagging (Days 61–180):** Non-branded UK impressions & top-20 rankings in Birmingham/West Midlands and specialist national niches (Paxton, structured cabling, Wi-Fi surveys, interactive screens), first non-branded AI citations (`0/7 → 2+/7` test queries), qualified organic quotation enquiries tracked in D1 (`enquiries`) and GA4 (`enquiry_created`).
