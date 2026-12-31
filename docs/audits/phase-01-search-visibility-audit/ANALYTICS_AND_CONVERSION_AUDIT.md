# Analytics & Conversion Measurement Audit — Entity Technologies Ltd.

**Audit date:** 30 December 2026 (UTC)  
**GA4 Account:** `Entity Technologies` (`421859515`)  
**GA4 Property:** `Entity Technologies` (`571461018`)  
**Web Data Stream:** `Entity Technologies Website` (`16612719112`)  
**Measurement ID:** `G-JWKG5PX0XM` (`https://www.entitytechnologiesltd.co.uk`)  
**Google Tag Manager / Google Ads:** **Not present** (`0` containers / `0` linked Ads accounts)  
**Status:** Read-only audit across GA4 UI and codebase (`src/components/website/AnalyticsConsent.astro`).

---

## 1. Configuration & Integration Summary

| Setting | Verified Value | Status / Issue |
|---|---|---|
| Country / Timezone / Currency | United Kingdom / `Europe/London` (GMT) / `GBP (£)` | PASS |
| Industry / Size | Computers & Electronics / Small (`1–10` employees) | PASS |
| Business Objectives | Generate leads, Understand web/app traffic | PASS |
| Stream Health | Receiving traffic (last 48 hrs); Diagnostics: No issues | PASS |
| Admin Route Exclusion | `/admin*` explicitly guarded in `AnalyticsConsent.astro` | PASS |
| PII Protection | Email address redaction **ON**; zero PII sent by custom events | PASS |
| Pre-Consent Loading | Verified live via Playwright: **0 GA4 requests before clicking Accept** | PASS |
| **Consent Rate Diagnostic** | **URGENT WARNING: `0%` consent rate (`100%` denied signals)** | **[P0 Critical]** |
| URL Query Parameter Redaction | **Inactive** | **[P2 Medium]** |
| Enhanced Measurement | All 7 toggles **ON** (incl. `Form interactions`) | **[P1 High] (Duplicate `form_start`)** |
| Search Console Product Link | **`0` linked** | **[P1 High]** |
| Google Ads / GBP Links | **`0` linked** | **[P2 Medium] / [P0 GBP missing]** |
| Client Admin Access (`Shazad1210@googlemail.com`) | **BLOCKED** (HTTP `401` in embedded browser) | **[P1 High — Client Action]** |

---

## 2. Live Traffic & Events Baseline

### 2.1 Historical Period (2–29 December 2026)
- Active users: **`0`**
- Sessions: **`0`**
- Page views: **`0`**
- Events / Key events: **`0` / `0`**
- *(Analytics was enabled in production on 30 December 2026; prior period expectedly empty.)*

### 2.2 Partial Day Live Data (30 December 2026)
- **Traffic acquisition:** `2` sessions (`100%` **Direct**), `2` engaged sessions (`100%` engagement rate), `18s` avg engagement time/session, `14.00` events/session, `28` total events, `0` key events.
- **Realtime overview (at audit moment):** `0` active users (last 30m / 5m).
- **Pages and screens (`11` views, `1` active user, `36s` avg engagement):**
  - `/` — `5` views (`45.45%`), `1` user, `23s`, `12` events
  - `/contact` — `5` views (`45.45%`), `1` user, `10s`, `14` events
  - `/access-control` — `1` view (`9.09%`), `1` user, `3s`, `2` events
  *(Note: likely reflects internal acceptance testing rather than organic B2B visitors.)*
- **Events captured (`28` total across `12` names):**
  `page_view` (`11`), `scroll` (`3`), `user_engagement` (`3`), `contact_page_viewed` (`2`), `session_start` (`2`), `enquiry_service_selected` (`1`), `enquiry_started` (`1`), `enquiry_step_1_completed` (`1`), `enquiry_step_2_reached` (`1`), `first_visit` (`1`), `form_start` (`1`), `service_cta_click` (`1`).

---

## 3. Event Tracking Verification (Codebase vs Live GA4)

| Event / Interaction | Wired in Code? | File Reference | Live in GA4 (`2026-12-30`)? | Notes / Gap |
|---|---|---|---|---|
| `page_view` | Yes (post-consent) | `AnalyticsConsent.astro` | Yes (`11`) | Zero hits before consent |
| `service_cta_click` | Yes | `HomeHero.astro`, `ServiceCards.astro` | Yes (`1`) | Captures `link_location` |
| `contact_cta_click` | Yes | `Header.astro`, `Footer.astro` | Not yet triggered | Test post-consent in QA |
| `offer_enquiry_click` | Yes | `OfferGrid.astro` | Not yet triggered | `0` published offers currently |
| `phone_click` (`tel:`) | Yes (auto listener) | `AnalyticsConsent.astro` L156–163 | Not yet triggered | **Verify live post-consent**; note `Footer.astro` also sets `data-analytics-event="phone_click"` which early-returns at L150–153 (`link_location` preserved) |
| `email_click` (`mailto:`) | Yes (auto listener) | `AnalyticsConsent.astro` L160–163 | Not yet triggered | **Verify live post-consent** |
| `contact_page_viewed` | Yes (deduped) | `AnalyticsConsent.astro` | Yes (`2`) | Tracks `services`, `has_context`, `has_capability`, `has_offer` |
| `enquiry_started` | Yes | `EnquiryForm.astro` → `AnalyticsConsent.astro` | Yes (`1`) | Overlaps Enhanced Measurement `form_start` (`1`)! |
| `enquiry_service_selected` | Yes | `EnquiryForm.astro` | Yes (`1`) | Service interest breakdown |
| `enquiry_step_1_completed` | Yes | `EnquiryForm.astro` | Yes (`1`) | Funnel step 1 completion |
| `enquiry_step_2_reached` | Yes | `EnquiryForm.astro` | Yes (`1`) | Funnel step 2 reach |
| `enquiry_submission_attempted` | Yes | `EnquiryForm.astro` | Not yet triggered (30 Dec reports) | Fired in acceptance tests |
| `enquiry_created` | Yes (Key Event) | `EnquiryForm.astro` | `0` in 28d summary | Registered as Key Event in Admin |
| `enquiry_submission_failed` | Yes | `EnquiryForm.astro` | Not yet triggered | Captures `error_code` only |

---

## 4. Critical & High-Priority Analytics Findings

### ANA-01 — **[P0 Critical]** GA4 Urgent Warning: `0%` Consent Rate / Inactive Signals
- **Evidence:** GA4 Diagnostics on `Entity Technologies Website` (`16612719112`) shows an **Urgent** alert: `0% consent rate detected` (`100%` of consent signals marked denied, including outside the EEA), and `analytics_storage`, `ad_storage`, `ad_user_data`, and `ad_personalization` are all reported **inactive**.
- **Root cause:** In `src/components/website/AnalyticsConsent.astro` (lines 110–137), `gtag.js` is **never loaded** until a visitor explicitly clicks `"Accept analytics"`. When a user accepts, `gtag('consent', 'default', ...)` runs *without* an explicit `gtag('consent', 'update', ...)` for initial loads, and visitors who ignore or reject the banner never generate cookieless Consent Mode pings (plus `ad_storage` / `ad_user_data` / `ad_personalization` remain permanently denied even when analytics is accepted).
- **Business Impact:** GA4 cannot perform Consent Mode behavioural modelling, significantly under-reporting real organic B2B sessions, landing-page performance, and enquiry attribution.
- **Recommended Corrective Action:** Review with the client's legal/privacy advisor:
  - **Option A (Strict UK PECR Opt-In — Current posture):** Keep zero scripts loading pre-consent, **fix** the `gtag('consent', 'default', ...)` call on load to send `'denied'` defaults before `'update'` `'granted'` upon acceptance, and document clearly that only consenting visitors are measured (expect ~30–60% measurement loss vs true traffic, compensated by server-side D1 enquiry logs + Cloudflare Web Analytics/Workers logs if desired).
  - **Option B (Consent Mode v2 Basic/Advanced):** Only with legal approval under UK PECR/ICO guidance, evaluate whether cookieless pings for non-personalised measurement are acceptable. Do **not** weaken privacy compliance without formal client sign-off.

### ANA-02 — **[P1 High]** Search Console Not Linked to GA4
- **Evidence:** GA4 Admin → Product Links shows `0` Search Console links; GA4 Home recommends linking `sc-domain:entitytechnologiesltd.co.uk`.
- **Business Impact:** Cannot view organic Search Console queries and landing pages alongside GA4 engagement and `enquiry_created` conversions in one place.
- **Recommended Corrective Action:** Link `sc-domain:entitytechnologiesltd.co.uk` to GA4 Property `571461018` in a standard signed-in Chrome tab.

### ANA-03 — **[P1 High]** Duplicate Form Tracking & Unused Template Key Events
- **Evidence:** Enhanced Measurement has all 7 toggles enabled, emitting automatic `form_start` (`1` event on 30 Dec) alongside custom `enquiry_started` (`1` event). In GA4 Admin (`admin/events/hub`), **4 Key Events** are configured: `enquiry_created`, plus unused default/template events **`close_convert_lead`**, **`purchase`**, and **`qualify_lead`** (all `0` triggers).
- **Business Impact:** Risks double-counting form starts and cluttering conversion rate reporting with e-commerce/CRM events that do not exist on this B2B lead-generation site.
- **Recommended Corrective Action:** Disable **Form interactions** inside GA4 Enhanced Measurement (rely on our cleaner custom funnel events), remove `purchase` from Key Events, and either disable `close_convert_lead` / `qualify_lead` until offline CRM feedback is introduced or document them clearly as inactive. Consider marking `phone_click` and `email_click` as Key Events (micro-conversions) once verified live.

### ANA-04 — **[P1 High]** Client Admin Access Blocked & Internal Traffic Filtering Missing
- **Evidence:** Inviting `Shazad1210@googlemail.com` as GA4 Administrator returned HTTP `401` on `analyticssuitefrontend-pa.clients6.google.com` in the embedded browser (`docs/INFRASTRUCTURE.md`). In addition, today's `2` Direct sessions (`11` page views) are very likely developer/acceptance-test hits polluting the tiny baseline.
- **Business Impact:** Client does not yet have confirmed independent ownership/admin access, and small-volume baseline reports mix test traffic with real prospects.
- **Recommended Corrective Action:** Client/developer opens GA4 Admin in standard Chrome to send/confirm Administrator invite for `Shazad1210@googlemail.com`, and configures an Internal Traffic IP/filter rule + excludes test sessions using `?ga_debug=1`.

### ANA-05 — **[P2 Medium]** URL Query Parameter Redaction & Phone Formatting
- **Evidence:** GA4 Data Redaction has email redaction ON, but URL query parameter key redaction is **inactive**. Note: `/contact` accepts `service`, `capability`, `type`, and `offer` query parameters (non-PII), but enabling redaction for any accidental PII keys (`email`, `name`, `phone`, `tel`, `firstName`, `lastName`) is best practice.
- **Recommended Corrective Action:** Add defensive query-parameter redaction keys inside GA4 Web Stream settings.

### ANA-06 — **[P2 Medium]** Conversion Attribution Gap: Service Pages → Enquiry & Off-Line Tracking
- **Evidence:** Currently `phone_click` and `email_click` are tracked in JS, and `enquiry_created` captures `notification_pending` — but there is **no server-side Measurement Protocol fallback** for enquiries submitted by users who rejected cookies, and no **landing page / source attribution** saved in D1 (e.g., first-touch `utm_source` / referrer category, privacy-safe without cookies).
- **Business Impact:** On a B2B site where 40–70% of visitors may reject optional analytics cookies, D1 holds the **only true count of enquiries**, while GA4 will under-report lead volume.
- **Recommended Corrective Action:** Cross-reference GA4 `enquiry_created` monthly against D1 `enquiries` row counts as the source of truth for lead generation KPIs. Optionally consider storing a privacy-safe, non-PII `referrer_host` or `entry_service` label in D1 (with legal/privacy review).

### ANA-07 — **[P2 Medium]** Missing Contextual Conversion Elements on Service Pages
- **Evidence:** `/access-control` (`1,185` words), `/cloud-solutions` (`1,310` words), and `/it-infrastructure` (`1,437` words) route enquiries solely to `/contact?...`. Direct telephone (`0121 314 1218`) is hidden in the footer on service pages rather than visible in the hero/mid-page CTA band for high-intent mobile B2B buyers.
- **Recommended Corrective Action:** Add non-intrusive click-to-call (`tel:01213141218`) / direct enquiry micro-copy near mid-page and closing CTAs on mobile service pages (and future dedicated service pages) while preserving visual design balance.
