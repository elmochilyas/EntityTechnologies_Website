# User stories and acceptance criteria

All P0 stories must pass before public launch. Each story is linked to a phase in TASKS.md. Acceptance is observable, not simply code completion. P1 stories are deliberately deferred unless P0 is finished.

| ID | Priority | As a... I want... so that... | Acceptance criteria |
|---|---|---|---|
| US01 | P0 | Visitor: see a clear homepage and understand the business | H1 and three service links visible; no hero photograph; layouts match current reference; no fabricated statistics; all nav/footer links valid. |
| US02 | P0 | Visitor: explore Access Control | Four confirmed capabilities, conceptual explanation, approved FAQs and quote CTA visible; no false installation/compatibility claims. |
| US03 | P0 | Visitor: explore Cloud Solutions | Five confirmed cloud capabilities rendered in HTML; selection works with keyboard/mobile or all shown as static fallback; contextual quote link. |
| US04 | P0 | Visitor: explore IT Infrastructure | Four services, conceptual floor plan and new/upgrade enquiry paths; diagram readable without JS; no coverage guarantees. |
| US05 | P0 | Visitor: discover commercial offers | Only published offers shown, correct category and order, featured layout handles varying counts, zero offers hides section; homepage/service copies share record. |
| US06 | P0 | Visitor: enquire about a service/offer | All relevant CTAs open `/contact` with validated context; prefill editable; invalid/expired offer cannot silently submit wrong context; direct entry no fake selection. |
| US07 | P0 | Visitor: submit an enquiry without account | Required fields and errors accessible; spam/invalid data rejected; valid submit creates one durable record, returns reference, success only after commit; retry does not duplicate. |
| US08 | P0 | Company: receive enquiry notification | Verified From, customer Reply-To, correct recipient and escaped content; accepted provider ID stored; if email fails enquiry survives, admin can investigate/retry without duplicate record. |
| US09 | P0 | Staff: sign in securely | Only allowlisted valid Access identities may open admin/preview or mutate APIs; invalid issuer/audience/expired/forged token, cross-origin request and alternate host denied. |
| US10 | P0 | Staff: edit website text | All five pages have typed section editors; saving draft does not change public; preview shows draft; publish changes immediately without deployment; stale edit 409, no partial write. |
| US11 | P0 | Staff: update images | Valid approved JPEG/PNG/WebP upload and selection; meaningful alt required unless decorative; replacement gets new key; old public remains until publish; invalid files rejected, used image cannot archive; draft private. |
| US12 | P0 | Staff: manage offers | Create, save draft, publish, edit, unpublish/archive, reorder and feature; draft isolated; single featured; shared record appears everywhere; historic enquiries retain snapshot. |
| US13 | P0 | Staff: manage company details and SEO | Edit approved contacts/settings; footer updates consistently; metadata preview/publish follows page revision; sitemap/canonical correct; optional unconfirmed values omitted. |
| US14 | P0 | Staff: manage enquiries | Protected list/detail/status updates; provider status visible; safe manual retry and confirmed deletion; no PII in public route/cache/logs. |
| US15 | P0 | Visitor: browse accessibly on device of choice | 360–1440 layouts without overflow; mobile menu, focus, keyboard, reduced motion, valid labels and contrast; no broken interactions. |
| US16 | P0 | Search crawler: discover public service information | Direct HTML contains meaningful service text, titles/meta and links; valid robots/sitemap/canonical/schema; admin/staging excluded and protected. |
| US17 | P0 | Owner: operate and restore website | Owner can edit/publish, access enquiry, run deployment and rollback using documented steps; production resources verified; backup/restore tested on disposable env; real email smoke test. |
| US18 | P1 | Visitor: explore polished custom animated diagrams | Detailed accessible architectural visuals, meaningful selection and reduced motion; no effect on content accessibility. |
| US19 | P1 | Staff: richer management conveniences | Offer scheduling/duplicate, revision history, advanced filters/media transforms after measured demand. |
| US20 | P1 | Owner: measure leads and traffic | Privacy-reviewed analytics and event reporting only after approval; no launch dependency. |

## Required edge cases
- Network failure during submit: preserve fields and submission UUID; safe replay if stored; no duplicate notification claim.
- Offer removed after page load: form submission validates against current public state and provides field-level correction; user can remove offer.
- Two tabs save same section: exactly one expected revision succeeds; stale write changes neither section nor audit nor public.
- Media references invalid/archived: publish rejected, old page intact; no public partial change.
- Missing admin configuration: fail closed, no default allow. Missing email config: release gate fails; durable staging enquiry can be tested with mock provider.
- No photos/approved offers: remove optional sections; required core images must use approved licensed assets or intentional safe design variant, not broken external URLs.
