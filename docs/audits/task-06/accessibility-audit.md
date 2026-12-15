# Accessibility and browser audit

## Automated results

- The Task 07 Stage 07A rerun used release candidate `fdd3d45`; the full suite completed with the same 126 passed and four intentional skips after the mobile text-zoom grid correction.
- `@axe-core/playwright` checks the five public routes with zero violations in the five configured projects: 360px, 390px, 768px, 1024px and 1440px viewport coverage. The final full run completed with 126 passed and four intentional skips; the skips are the single mobile-only 200% text-zoom test repeated in the other projects.
- The final full suite is recorded in `TASKS.md`; targeted reruns included 5/5 desktop axe passes after fixing contrast, ARIA tabpanel semantics, the nested complementary landmark and link distinction.
- JavaScript-disabled checks confirm a visible H1, header, footer, skip link, canonical metadata and no horizontal overflow on every public route. Contact continues to show an honest unavailable-submission message without sending or storing details.
- Existing keyboard checks cover mobile navigation Escape handling, Cloud capability arrow-key navigation and native FAQ/details interaction. Reduced-motion CSS remains enabled through the global `prefers-reduced-motion` rule.

## Manual review

Screenshots were inspected for the homepage at 1440px and Contact at the mobile project size. The visual review found and fixed the mobile form control sizing defect caused by applying full-width text-input dimensions to checkbox/radio controls. Meaningful images retain explicit dimensions, alt text or a deliberate approved-media fallback; decorative SVG/icons are hidden from assistive technology.

Admin and draft-preview browser review remains blocked by the same intentional server-side Cloudflare Access requirement. Service-level auth tests and unauthorised Worker responses remain the available local evidence; no development identity bypass was added.

## Remaining owner/staging checks

Keyboard walkthrough of the authenticated dashboard, authenticated preview/publish flow, real Turnstile challenge, real Resend mailbox, alternate-host behaviour and real-device/assistive-technology review require staging configuration and owner participation.
