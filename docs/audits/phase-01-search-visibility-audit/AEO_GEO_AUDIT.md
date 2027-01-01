# Bing, AEO & GEO (AI Search Visibility) Audit — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**Target website:** `https://www.entitytechnologiesltd.co.uk/`  
**Status:** Strictly read-only inspection. Zero robots, DNS, or account changes made.

---

## 1. Bing Ecosystem Status

| Component | Status (`2026-12-30`) | Evidence | Priority / Action |
|---|---|---|---|
| **Bing Webmaster Tools** | **`BLOCKED` (Not signed in)** | `https://www.bing.com/webmasters` redirected to unauthenticated `/webmasters/about`; no Bing TXT record in DNS; `/BingSiteAuth.xml` returns `404` | **P1:** Sign in (import directly from verified Google Search Console!) & verify `https://www.entitytechnologiesltd.co.uk/` |
| **Bing Sitemap Submission** | **`BLOCKED`** | Dependent on Bing WMT verification | **P1:** Submit `https://www.entitytechnologiesltd.co.uk/sitemap.xml` |
| **IndexNow Integration** | **Not implemented** | Zero IndexNow key file or API push in codebase | **P2:** Add IndexNow key file + trigger ping on CMS page publish (`src/server/admin/repository.ts`) |
| **Bing Places for Business** | **`NOT_VERIFIED`** | Zero directory footprint; dependent on GBP | **P1:** Import from verified GBP once created (feeds Bing Maps & Microsoft Copilot local citations) |
| **Bing AI Performance Report** | **`BLOCKED`** | Dependent on Bing WMT verification | **P2:** Review monthly once Bing WMT verified |

---

## 2. Search Crawlers vs AI Training Crawlers (Cloudflare Live Test)

**Important distinction:** Search/retrieval crawlers power **live AI citations and referral clicks** (e.g. ChatGPT Search, Perplexity, Claude search, Google AI Mode, Copilot). Model training crawlers harvest content for future base-model weights. Do **not** blindly block search crawlers while trying to limit training crawlers.

| Crawler User-Agent | Category | Live `/` Status | Live `/robots.txt` | Latency | `robots.txt` Rule | Policy Recommendation |
|---|---|---:|---:|---:|---|---|
| `Googlebot` | Traditional + AI Search | `200` (`76,505 B`) | `200` | `185ms` | `Allow: /` | **Keep Allow** |
| `Googlebot-Mobile` | Traditional + AI Search | `200` (`76,505 B`) | `200` | `190ms` | `Allow: /` | **Keep Allow** |
| `Bingbot` | Traditional + Copilot Search | `200` (`76,505 B`) | `200` | `183ms` | `Allow: /` | **Keep Allow** |
| `OAI-SearchBot` | **AI Search / Retrieval** (ChatGPT Search) | `200` (`76,505 B`) | `200` | `190ms` | `Allow: /` | **Keep Allow** (critical for ChatGPT citations) |
| `ChatGPT-User` | **AI Search / User-triggered Browse** | `200` (`76,505 B`) | `200` | `189ms` | `Allow: /` | **Keep Allow** |
| `PerplexityBot` | **AI Search / Retrieval** | `200` (`76,505 B`) | `200` | `177ms` | `Allow: /` | **Keep Allow** (critical for Perplexity citations) |
| `Claude-SearchBot` | **AI Search / Retrieval** | `200` (`76,505 B`) | `200` | `203ms` | `Allow: /` | **Keep Allow** |
| `Applebot` | Search / Siri / Apple Intelligence | `200` (`76,505 B`) | `200` | `203ms` | `Allow: /` | **Keep Allow** |
| `GPTBot` | **AI Model Training** (OpenAI) | `200` (`76,505 B`) | `200` | `189ms` | `Allow: /` (wildcard) | **Client policy decision** (Allow for brand recall vs Disallow to restrict training) |
| `ClaudeBot` | **AI Model Training** (Anthropic) | `200` (`76,505 B`) | `200` | `188ms` | `Allow: /` (wildcard) | **Client policy decision** |
| `Google-Extended` | **AI Model Training** (Gemini grounding control) | `200` (`76,505 B`) | `200` | `195ms` | `Allow: /` (wildcard) | **Client policy decision** (note: separate from Google Search / AI Overviews!) |

- **GSC AI Controls setting:** Confirmed **`Include`** on `sc-domain:entitytechnologiesltd.co.uk`.
- **Cloudflare Bot Protection:** Zero blocks or challenges observed across all 11 tested bots.
- **Note on `/llms.txt`:** Returns `404`. Adding `/llms.txt` is **P3 optional** (not currently a guaranteed ranking factor; useful only as a clean curated index once Phase 02 dedicated service pages and guides exist).

---

## 3. Dated AI Search & Citation Benchmark (30 December 2026)

### 3.1 Verified GSC Generative AI Features Report (Beta)
- Period: `2026-12-22` to `2026-12-28`
- Result: **`0` clicks, `3` impressions, `0.0%` CTR** (`https://www.entitytechnologiesltd.co.uk/` = `2` impr; legacy apex `https://entitytechnologiesltd.co.uk/` = `1` impr).

### 3.2 Branded & Non-Branded Test Query Matrix (`10` Consistent Prompts)

*Direct logged-in web UI tests in ChatGPT Search, Perplexity, Gemini web app, and Microsoft Copilot were not authenticated in Phase 01 and are explicitly recorded as `NOT_VERIFIED` below. Google grounded synthesis results were captured live on `2026-12-30`.*

| # | Query Type | Exact Test Query | Google Grounded Synthesis (`2026-12-30`) | Competitors Cited | ChatGPT Search UI | Perplexity UI | Gemini UI | Copilot UI |
|---|---|---|---|---|---|---|---|---|
| 1 | Branded | `"Entity Technologies Ltd"` | **CITED** (`entitytechnologiesltd.co.uk`, `service.gov.uk`) — UK tech partner | `entityuk.co.uk` (confusion risk) | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 2 | Branded | `"who is Entity Technologies Ltd"` | **CITED** (`entitytechnologiesltd.co.uk`) — notes confusion vs `entityuk.co.uk` | `entityuk.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 3 | Branded | `"Entity Technologies" "0121 314 1218"` | **CITED** (`entitytechnologiesltd.co.uk`, `service.gov.uk` `108 Solihull Lane, B28 9LX`) | None | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 4 | Non-branded | `"Paxton Net2 installer UK"` | **NOT CITED (`0`)** | `paxton-access.com`, `ipsfs.co.uk`, `fullcircuitfiresecurity.co.uk`, `hawthorne-systems.co.uk`, `satfocussecurity.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 5 | Non-branded | `"Paxton access control installer Birmingham"` | **NOT CITED (`0`)** | `paxton-access.com`, `synergitech.co.uk`, `ipsfs.co.uk`, `digilecsecurity.co.uk`, `netcomsw.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 6 | Non-branded | `"commercial CCTV and access control installation Birmingham"` | **NOT CITED (`0`)** | `safefireandsecurity.co.uk`, `jmsecuritysystems.co.uk`, `activecomms.co.uk`, `telecentric.co.uk`, `watchsystems.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 7 | Non-branded | `"Microsoft 365 migration services UK"` | **NOT CITED (`0`)** | `it-h.co.uk`, `intelogy.co.uk`, `inspizer.com`, `ejkconsultancy.co.uk`, `sharegate.com`, `service.gov.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 8 | Non-branded | `"business Wi-Fi survey and structured cabling UK"` | **NOT CITED (`0`)** | `yellowcom.co.uk`, `datacat.co.uk`, `hgipnetworks.com`, `viking-comms.co.uk`, `network-data-cabling.co.uk`, `smartltd.com` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 9 | Non-branded | `"interactive screen installation for meeting rooms UK"` | **NOT CITED (`0`)** | `1install.co.uk`, `newlandmedia.co.uk`, `interactiveinstalls.co.uk`, `viewsonic.com`, `displays.co.uk`, `tecinteractive.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| 10 | Non-branded | `"door entry system installation for offices UK"` | **NOT CITED (`0`)** | `wls.ltd`, `midlandfiresecurity.co.uk`, `mooresecure.co.uk`, `prestigesecuritysystems.co.uk`, `lockedandsecure.co.uk`, `vmsltd.co.uk` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |

- **Branded citation rate:** `3 / 3` (with entity disambiguation warning vs `entityuk.co.uk`).
- **Non-branded commercial citation rate:** **`0 / 7` (`0%`)**.

*Monthly re-test protocol:* Run these exact 10 prompts in incognito/fresh UK-geolocated sessions across Google AI Mode, ChatGPT Search, Perplexity, Gemini, and Copilot on the 1st of each month; log citation URL, position, sentiment, and cited competitors.

---

## 4. Entity Disambiguation Plan — **[P1 High]**

Why AI engines hesitate on Entity Technologies Ltd.:
- Google Maps shows a permanently closed *Entity Technologies Private Limited* (Hyderabad, India, `entitytechnologies.com`).
- UK search results contain *ENTITY* (`entityuk.co.uk`, laptop/hardware brand), *Entity* (`entityltd.com`), and *Entity Tech Solutions Ltd*.
- Entity Technologies Ltd. (`CRN 17415524`) is only 4 months old with no GBP, no LinkedIn, and `1` external link.

**Concrete disambiguation fixes:**
1. Set `Organization.name: "Entity Technologies Ltd"` + `legalName: "Entity Technologies Ltd"` + `identifier` (`Companies House 17415524`) + `foundingDate: "2026-08-24"` in JSON-LD (`src/server/seo.ts`).
2. Add verified `sameAs` array (Companies House URL, LinkedIn Company Page, GBP link, Paxton Directory URL once verified).
3. Display consistent legal name, CRN `17415524`, `0121 314 1218`, and `enquiry@entitytechnologiesltd.co.uk` in website footer & `/about`.
4. Fix homepage `<h1>` 3× duplication so AI crawlers extract one crystal-clear brand proposition.

---

## 5. AEO / GEO Content & Schema Blueprint

1. **Answer-First Service Definitions:** Open every dedicated service page with a concise, factual 40–60 word definition stating *what* Entity installs, *which systems/brands* (verified only), *for which UK premises*, and *how projects are delivered*.
2. **Replace Hedged FAQs with Concrete Facts:** Rewrite all 19 existing FAQs (and add 4–6 targeted FAQs per new service page) naming real systems (`Net2`, `Paxton10`, `PaxLock Pro`, `Entra ID`, `Exchange Online`, `Cat6`/`Cat6A`, `PoE+`, `Teams Rooms`) + compliance standards (`UK GDPR`, `BS EN 179/1125` where verified).
3. **Structured Comparison Tables (High AI-Extraction Value):**
   - *Paxton Net2 vs Paxton10 vs PaxLock Pro*
   - *Cat6 vs Cat6A vs Fibre Backbones*
   - *Interactive Screen Sizes by Room Capacity (Huddle / 6–8 / 10–14 / Boardroom)*
   - *Google Workspace / File Server / On-Prem Exchange → Microsoft 365 Migration Options*
4. **JSON-LD Upgrades:** Add `FAQPage`, `AboutPage`, `Article` (with author/dateModified), `LocalBusiness` (pending address policy), `OfferCatalog`, E.164 phone `+441213141218`, and `sameAs`.
5. **Third-Party Citation Footprint:** AI engines rely heavily on consensus across external authoritative sources (Paxton directory, GBP, LinkedIn, Chambers, reviews, trade press) — executing [LOCAL_SEO_AUDIT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/LOCAL_SEO_AUDIT.md) and [BACKLINK_AUDIT.md](file:///c:/Users/elmoc/Desktop/entity%20technologies%20website/docs/audits/phase-01-search-visibility-audit/BACKLINK_AUDIT.md) directly lifts AI citations.
6. **Optional `/llms.txt` [P3]:** Add once Phase 02 dedicated service pages and guides are published, summarising canonical routes, CRN `17415524`, verified services, UK coverage, and contact details.
