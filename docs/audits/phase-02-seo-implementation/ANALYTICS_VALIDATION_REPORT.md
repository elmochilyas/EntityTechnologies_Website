# Analytics & Conversion Validation Report — Phase 02

**Date:** 31 December 2026  
**GA4 Account / Property / Stream:** `421859515` / `571461018` (`Entity Technologies`) / `16612719112`  
**Measurement ID:** `G-JWKG5PX0XM`  
**Tag container observed:** `GTM-MBBVHJT8` (destination `G-JWKG5PX0XM`, **Version 2** published live `31 Dec 2026, 05:57`)

---

## 1. Root Cause & Fix of Phase 01 Consent Warning

- **Phase 01 finding:** Urgent `0%` consent rate warning (`100%` denied signals) and risk of duplicate `page_view` / `form_start` events.
- **Root cause:** `AnalyticsConsent.astro` blocked `gtag.js` pre-consent without executing a Consent Mode v2 `default -> update` handshake on accept, did not preserve UTM attribution across same-tab navigation, did not clear `_ga*` cookies on reject/withdrawal, and Enhanced Measurement `Form interactions` duplicated custom `enquiry_started`.
- **Phase 02 implementation (`src/components/website/AnalyticsConsent.astro`, commit `348ccec`):**
  1. Keeps `gtag.js` **100% blocked pre-consent** (zero cookies, zero requests to Google).
  2. On **Accept analytics**, explicitly emits `gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', ... security_storage: 'granted' })` **followed by** `gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })`.
  3. Sets `send_page_view: false` on `gtag('config', ...)` and fires **exactly one** controlled `page_view` event in both normal and `?ga_debug=1` modes.
  4. Captures campaign attribution (`utm_*`, `gclid`, `msclkid`, external referrer) in `sessionStorage` only when not rejected, clears it on reject/withdrawal, and strips PII query parameters (`email`, `name`, `fullname`, `phone`, `tel`, `message`, `company`, `address`) from `page_location`.
  5. Deletes `_ga`, `_ga_*`, `_gid`, `_gat*` cookies on reject and withdrawal.
  6. Tracks `phone_click`, `email_click`, `service_cta_click`, and backend-confirmed enquiry funnel events (`contact_page_viewed`, `enquiry_started`, `enquiry_service_selected`, `enquiry_step_1_completed`, `enquiry_step_2_reached`, `enquiry_submission_attempted`, `enquiry_created`, `enquiry_submission_failed`) without ever sending PII.

---

## 2. Deterministic Live Production Verification (`verify-prod-ga4.mjs`)

Tested live against `https://www.entitytechnologiesltd.co.uk/?utm_source=audit_test&utm_medium=organic&email=test@example.com` *(collector stubbed with HTTP `204` so zero synthetic hits polluted live GA4 metrics)*:

| State | Assertion | Verified Result |
|---|---|---|
| **Pre-consent** | Banner visible (`Help us improve this website`) | **PASS** (`true`) |
| **Pre-consent** | Network requests to Google / `_ga*` cookies | **PASS** (`0` / `0`) |
| **Reject** | `localStorage['entity-analytics-consent-v1'] === 'rejected'` | **PASS** |
| **Reject** | Session attribution cleared & pre-seeded `_ga` cookie deleted | **PASS** (`0` remaining) |
| **Reject** | Network requests after navigating to `/access-control` | **PASS** (`0`) |
| **Accept** | `gtag.js?id=G-JWKG5PX0XM` requested | **PASS** (`true`) |
| **Accept** | Consent Mode v2 order (`default` index `0` -> `update` index `1`) | **PASS** (`true`) |
| **Accept** | `ad_storage`/`ad_user_data`/`ad_personalization` stay `denied` | **PASS** |
| **Accept** | `analytics_storage` transitions to `granted` | **PASS** |
| **Accept** | `config.send_page_view === false`, `page_view` fired count | **PASS** (`1` exact) |
| **Accept** | `utm_source=audit_test` retained & `email=test@example.com` stripped | **PASS** (`true` / `true`) |
| **Accept** | Clicking `tel:` emits `phone_click`; `mailto:` emits `email_click` | **PASS** (`1` / `1`) |
| **Withdraw** | Clicking footer **Privacy choices** -> **Reject** sets `analytics_storage: 'denied'`, clears `_ga*`, blocks subsequent `phone_click` | **PASS** (`true`) |

---

## 3. GA4 Admin & Tag Manager Configuration Changes (`31 Dec 2026`)

| Setting | Before (Phase 01) | After (Phase 02) | Status |
|---|---|---|---|
| **Search Console Link** | Unlinked | `sc-domain:entitytechnologiesltd.co.uk` ↔ Web Stream `16612719112` (`LINK CREATED`) | `IMPLEMENTED_AND_VERIFIED` |
| **Enhanced Measurement `Form interactions`** | ON (duplicated `form_start`) | **OFF** (6 toggles remain ON: Page views, Scrolls, Outbound clicks, Site search, Video engagement, File downloads) | `IMPLEMENTED_AND_VERIFIED` |
| **Unwanted Referrals** | None | Added `Referral domain contains`: `entitytechnologiesltd.co.uk`, `entitytechnologiesltd.com`, `proud-pond-c695.cloudflareaccess.com` (published live via **GTM Version 2**) | `IMPLEMENTED_AND_VERIFIED` |
| **Data Redaction (PII)** | Email ON, query params OFF | Email **ON** + **7 URL query parameter keys**: `email`, `phone`, `tel`, `name`, `fullname`, `company`, `message` | `IMPLEMENTED_AND_VERIFIED` |
| **Key Events Cleanup** | `enquiry_created`, `close_convert_lead`, `qualify_lead`, `purchase` | Unmarked unused `close_convert_lead` & `qualify_lead`. Active custom Key Event: **`enquiry_created`** (`purchase` is permanent non-removable default) | `IMPLEMENTED_AND_VERIFIED` |
| **Live Realtime & DebugView** | 0% consent / no post-fix data | Active users `2`, `page_view` & `service_cta_click` confirmed live; `POST /g/collect` returned `HTTP 204` with **`gcs=G101`** (`ad_storage=0` denied, `analytics_storage=1` granted!) | `IMPLEMENTED_AND_VERIFIED` |
| **GA4 Consent Status Banner** | Urgent `0%` warning | Trailing historical window still displays warning (`0%` from Dec 2–30) — expected to clear automatically as `gcs=G101` signals accumulate over 24–72h | `IMPLEMENTED_PENDING_EXTERNAL_PROCESSING` |

---

## 4. Recommended Reporting Setup & Attribution Notes

- **Primary qualified conversion:** **`enquiry_created`** (fires ONLY on backend-confirmed D1 enquiry persistence — never on click or failed validation).
- **Secondary engagement events (do NOT mark as primary lead conversions):** `phone_click`, `email_click`, `service_cta_click`, `enquiry_started`, `enquiry_step_1_completed`, `enquiry_step_2_reached`.
- **Internal traffic filter:** Owner/team IP exclusion should be configured in GA4 Admin once the office static IP(s) are confirmed (avoid blocking shared mobile carrier IPs).
- **Client Admin invite (`Shazad1210@googlemail.com`):** Complete manually in standard Chrome under GA4 Admin → Property access management.
