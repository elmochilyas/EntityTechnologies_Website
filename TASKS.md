# Seven-day delivery tracker

**Start:** 15 Dec 2026 (if kickoff today) · **Target:** end of Day 7, 21 Dec 2026. Shift dates if actual kickoff differs. This is an execution plan whose checkboxes are updated only when the evidence log records completion. P0 launch requirements; P1 deferred unless all P0 gates pass. Suggested sequence assumes one primary developer/agent with owner feedback in parallel. Seven days is aggressive; protect scope. Read AGENTS.md before starting.

Status conventions: `[ ]` not done; `[x]` done only with evidence in log. Add `IN PROGRESS` or `BLOCKED: reason / owner / next action` inline. Never tick on generated code alone. Each day ends with a working increment and commit.

## Day 1 — Foundation and vertical slice (15 Dec)
- [x] D1-01 P0 Inspect repository/Git status; read handoff and five designs; identify existing work; agree canonical tokens; record decisions. (D01–15)
- [x] D1-02 P0 Initialise compatible Astro/Cloudflare Worker + TypeScript/Tailwind; pin Node/dependencies, commit lockfile, Cloudflare `cf` config, ignored secrets, environment sample, test/CI scripts. Confirm real workerd local build/preview. (02/10)
- [ ] D1-03 P0 Owner checklist requested; resolve domain, Access users, Resend recipient/domain, privacy, assets/offer approval in parallel. **BLOCKED: owner inputs remain outstanding; local build is not blocked.** (12)
- [x] D1-04 P0 D1 migration for seven tables, constraints, CAS marker, content registry for fixed pages; seed confirmed minimal draft/published content locally, separate test fixtures. Test migration/seed. (05)
- [x] D1-05 P0 Shared tokens, PublicLayout/Header/Footer/Button/SectionHeading, responsive nav skeleton; use logo, local assets plan. (03/11)
- [x] D1-06 P0 Server auth contract + test identity injection, protected one-section editor; complete vertical slice home hero draft/save/preview/publish -> SSR public updated without rebuild; CAS test. (US09/10)
- [x] D1-GATE P0 Build/check/tests pass and vertical slice works; commit/evidence. **Do not build five hardcoded pages before this.**

## Day 2 — Home and Access Control (16 Dec)
- [x] D2-01 P0 Implement Home all sections with typed published content; three deliberate hero lines, no image, capability strip, about, service cards, offers data reader, verified structural counters, process, optional gallery, CTA. (US01/05) Evidence: `src/pages/index.astro`, typed section registry/contracts, safe local seed, and Home E2E assertions.
- [x] D2-02 P0 Implement Access Control sections; 4 capabilities, conceptual SVG + visible explanation, optional environments, offer, process, FAQ, CTA; merge repetition if needed. (US02) Evidence: `src/pages/access-control.astro`, `src/components/access/SystemDiagram.astro`, safe local seed, and Access Control E2E assertions.
- [x] D2-03 P0 Build reusable FAQ, timeline, service/offer feature, image and contact CTA components; wire all existing route/anchor targets correctly; avoid duplicate markup. (03/11) Evidence: shared `src/components/shared/` primitives and route/anchor/browser checks.
- [x] D2-04 P0 Replace mock logo, CDN fonts/icons/styles; use approved local licensed assets, inventory missing images and owner requests. No external hotlink. (11) Evidence: supplied local logo in `public/brand/`, inline Lucide icons, system font fallback pending licensed files, and `docs/ASSET-IMPLEMENTATION-INVENTORY.md`; no production remote asset references.
- [x] D2-GATE P0 Desktop/mobile home/access smoke, no JS-required core text, no placeholder contact info; compare screenshots, check/build, commit. Evidence: `npm run test:e2e` 15/15 across 1440/1024/768/390/360, `npm run check` 0 errors, `npm run lint`, `npm test` 14/14, `npm run build`, and inspected Home/Access screenshots under `test-results/`.

## Day 3 — Cloud, infrastructure, contact UI (17 Dec)
- [x] D3-01 P0 Implement Cloud Solutions: 5 capabilities in HTML, accessible tabs/details or static fallback, conceptual ecosystem, offer, process and FAQ. (US03) Evidence: typed published sections, progressive-enhanced keyboard tabs with all five panels server-rendered, conceptual ecosystem SVG/HTML, shared offer/process/FAQ/CTA and Cloud E2E assertions.
- [x] D3-02 P0 Implement Infrastructure: 4 capabilities, asymmetric gallery, conceptual floor plan, new/upgrade CTA context, quality, offer, process, FAQ. (US04) Evidence: four anchored capability cards, conceptual floor plan with eight visible explanations, new-installation/upgrade context links, quality/offer/process/FAQ/CTA and Infrastructure E2E assertions.
- [x] D3-03 P0 Implement Contact: compact hero, form fields/state, service/type selection, contextual published offer prefill, contact panel, next steps, service links, FAQ. No fake success; connect actual endpoint on Day 5. (US06/07) Evidence: context resolver unit tests, validated form state and honest unavailable message, optional verified company settings reader, direct-contact fallback and Contact E2E assertions. No submission endpoint, D1 write, Turnstile or Resend call was added.
- [x] D3-04 P0 Implement legal privacy route with owner-reviewed draft, real 404, shared footer and mobile nav; all five pages read published content, navigation and CTA smoke. (US15) Evidence: `/privacy-policy` is a provisional `noindex, nofollow` route pending owner/legal review, `/404` returns status 404, shared footer/nav links and cross-page E2E smoke pass.
- [x] D3-GATE P0 All five layouts render on 390/1440; all known CTA targets resolve; document missing approved media/copy and visual P1; check/build, commit. Evidence: `d493d3a`, full five-viewport browser gate and local checks recorded below.

## Day 4 — CMS and offers (18 Dec)
- [x] D4-01 P0 Admin layout/overview/page list/section editor all five pages, typed controls and repeaters, unsaved state, validation and revision. (US10) Evidence: protected overview, fixed five-page list, shared structured section editor generated from the typed section registry, FAQ repeater, mobile drawer and CAS section API; seeded all-page editor/publication test.
- [x] D4-02 P0 Whole-page preview/publish/discard and SEO metadata same revision, protected draft preview and noindex; atomic media promotion/guarded CAS. (US10/13) Evidence: `/admin/preview/[slug]`, generic page SEO/save/publish/discard endpoints, draft/public isolation and five-page representative publication test; approved-media references are rejected at save/publish until Day 5 media is available.
- [x] D4-03 P0 Offers CRUD draft, publish, unpublish/archive, order, single featured, shared public record, empty state; historical enquiry snapshot contract. (US05/12) Evidence: offer list/editor/API, lifecycle tests, partial unique featured constraint, shared `getPublishedOffers` reader and historical enquiry snapshot preservation test.
- [x] D4-04 P0 Company settings editor and public reads; SEO editor; minimal audit logs, no secrets/PII. (US13) Evidence: `/admin/settings`, `/admin/seo`, CAS settings/SEO services, approved social-host validation, public Footer/Contact readers and minimal audit activity overview.
- [ ] D4-GATE P0 Text and offer updates demonstrated end-to-end; draft isolation, stale revision and invalid publish tests; check/build, commit. **BLOCKED: authenticated browser screenshots/manual interaction against `/admin` require an owner-configured Cloudflare Access identity; production auth is intentionally fail-closed. Local service and route evidence is complete, but no test bypass will be added.**

## Day 5 — Media, contact, admin protection (19 Dec)
- [ ] D5-01 P0 R2 media upload/validation, metadata, approval, picker and alt, private preview, controlled public bytes, immutable replacement, used asset archive protection. (US11)
- [ ] D5-02 P0 Contact API: validation, same-origin, body cap, rate limit, honeypot, Turnstile, durable D1 insert and idempotency, no PII logs. (US07)
- [ ] D5-03 P0 Resend adapter, verified From/Reply-To contract, notification claim, accepted/failed/unknown handling, safe retry; mock local tests, real staging test later. (US08)
- [ ] D5-04 P0 Admin inbox detail/status/delete, safe retry; no public personal data. (US14)
- [ ] D5-05 P0 Full auth and security review: every admin handler, preview/media, Access JWT signature/issuer/aud/expiry, CSRF, alternative host, CSP/headers, private caches, upload and secret checks. (US09)
- [ ] D5-GATE P0 Photo replacement/publication, real durable contact flow with mock provider and failure, duplicate/concurrency/auth negative tests; check/build, commit.

## Day 6 — SEO, QA, staging (20 Dec)
- [ ] D6-01 P0 Metadata/canonical/OG, dynamic sitemap/robots, schema, noindex private/stage, SEO validation, visible service content with JS disabled. (US16)
- [ ] D6-02 P0 Cross-page E2E suite and screenshots 360/390/768/1024/1440, keyboard/axe/zoom/reduced motion, form states, links, no unapproved claims. Fix critical issues, not aesthetic redesign. (US01–16)
- [ ] D6-03 P0 Optimise approved media, fonts, JS, query counts; Lighthouse actual mobile metrics and Worker CPU measurement, record budget blockers. (07/09)
- [ ] D6-04 P0 Owner-authorised staging D1/R2/Worker, Access policy, secrets, Turnstile, Resend test config; migrations and approved baseline, deploy exact SHA. (10)
- [ ] D6-05 P0 Staging actual Access sign-in, alternate-host tests, approved test email receipt, publish/preview, backup and restore on disposable env. Owner content review. (US17)
- [ ] D6-GATE P0 CI exact SHA, release candidate meets G1–G6 prelaunch; unresolved P0 issues block release; record evidence.

## Day 7 — Production release and handover (21 Dec)
- [ ] D7-01 P0 Confirm owner approvals/contact/recipient/domain/privacy/assets/budget; no mock data or hidden P0 blockers; final backup/rollback plan. (12)
- [ ] D7-02 P0 Approved production resource setup, additive migrations/seed approved data, Worker deploy exact tested SHA, DNS/HTTPS/canonical and alternate origin protections. (10)
- [ ] D7-03 P0 Live smoke all public routes, metadata/sitemap/robots/404/media, actual admin sign-in and negative tests, enquiry record + approved inbox receipt, reversible content publish and restore. (US17)
- [ ] D7-04 P0 Search Console verified property/sitemap submit once if access granted; document remaining external verification. Do not promise indexing; if owner access pending, document action separately. (07)
- [ ] D7-05 P0 Client walkthrough (edit text/photo/offer, preview/publish, enquiry/status/retry), operational runbook, resource ownership, backup/retention/support, final approvals and known limitations. (12)
- [ ] D7-GATE P0 G1–G7 evidence and owner approval; mark actual release status. If blocked, leave staging ready and list exact blockers. No fake completion.

## Deferred P1 (after stable launch)
- [ ] P1-01 Custom isometric access diagram, cloud illustrations, detailed interactive workplace floor plan (US18).
- [ ] P1-02 Global visual refinement and advanced animation based on actual browser screenshots.
- [ ] P1-03 Advanced offer scheduling/duplication, revision history, richer media tools (US19).
- [ ] P1-04 Privacy-reviewed analytics and optional customer confirmation/automatic notification reconciliation (US20).
- [ ] P1-05 Verified case studies, actual credibility metrics, local SEO expansion only with genuine content.

## Daily progress log (append, never erase evidence)
| Date | Task IDs | Status | Commit / deployment | Checks and evidence path | Blockers / next action |
|---|---|---|---|---|---|
| 2026-12-15 | Planning handoff | Spec prepared only | — | Latest five designs inspected and included | Implementation not started; owner inputs pending |
| 2026-12-15 | D1-01–D1-GATE | Complete locally; D1-03 blocked on owner inputs | `5287721` | `npm run check` (0 errors, 0 warnings, 7 hints), `npm run lint`, `npm test` (10/10), `npm run build`, `npm run seed:local` (migration + 51 seed changes), live `npm run preview` SSR smoke (HTTP 200), `npm run test:e2e` (4/4 desktop/mobile tests). Vertical slice code: `src/server/content/repository.ts`, `src/pages/api/admin/pages/home/`, `src/pages/admin/`, `tests/content-service.test.ts`. | Production credentials, domain, approved admin identities, Resend recipient/domain, privacy copy and approved media/offers remain owner blockers. Next: Day 2 public page sections after owner review. |
| 2026-12-15 | D2-01–D2-GATE | Complete locally; owner content/media inputs remain pending | `a57a31c` | Home and Access Control routes, typed contracts/repository readers, reusable shared components, safe seed and asset inventory. `npm test` (14/14), `npm run check` (0 errors, 6 hints), `npm run lint`, `npm run build`, `npm run test:e2e` (15/15 across 1440/1024/768/390/360), local SSR smoke (Home and Access Control HTTP 200), inspected desktop/mobile screenshots. | Licensed font files, approved page imagery/rights, offer terms and production owner approvals remain blockers. Next: Day 3 Cloud Solutions, IT Infrastructure and Contact UI. |
| 2026-12-15 | D3-01–D3-GATE | Complete locally; privacy/contact owner approvals and production contact wiring remain deferred | `d493d3a` | Cloud Solutions, IT Infrastructure, Contact, provisional privacy and custom 404 routes; typed contracts, published repositories, idempotent seed, responsive conceptual diagrams and asset/decision updates. `npm run check` (0 errors, 0 warnings, 9 hints), `npm run lint`, `npm test` (19/19), `npm run build`, `npm run seed:local`, `npm run test:e2e` (40/40 across 1440/1024/768/390/360), screenshots under ignored `test-results/`; browser checks cover published navigation, no horizontal overflow, Cloud keyboard tabs, Infrastructure contexts, Contact honest unavailable state, privacy noindex and 404 status. | Licensed fonts, approved imagery/rights, verified public contact settings, owner-reviewed privacy copy, offer terms and production endpoint/Turnstile/Resend remain outstanding. Next: Day 4 protected CMS expansion; keep Day 5 contact endpoint and notification work separate. |
| 2026-12-15 | D4-01–D4-04 | Complete locally; D4-GATE blocked on authenticated browser evidence | local commit recorded below | Reusable responsive AdminLayout; overview/page list; typed registry-driven editors for all five pages; protected draft preview; page SEO CAS; offer CRUD/publication/archive; settings/social validation; shared public company reads; audit activity. `npm run check` (0 errors, 11 hints), `npm run lint`, `npm test` (24/24), `npm run build`, `npm run seed:local`, `npm run test:e2e` (40/40); Worker preview smoke: Cloud Solutions 200, `/admin` 401, `/api/admin/offers` 401 with `no-store`; `git diff --check` pass. | Cloudflare Access owner identity is not configured locally, so authenticated admin screenshots and full browser mutation demonstration remain blocked. Media, contact endpoint, Turnstile, Resend and inbox remain Day 5. |

## Release scorecard
| Gate | Status | Evidence |
|---|---|---|
| G1 Build | Pass | `npm run build` |
| G2 Function | Pass locally | `npm test` 19/19; `npm run test:e2e` 40/40 across five viewports; local seed/build/preview SSR smoke and route status checks |
| G3 Security | Pass for Day 1 scope | Server-side Access JWT/origin checks and negative auth tests in `tests/auth.test.ts`; full production review remains Day 5 |
| G4 Content | Pending owner | — |
| G5 Deployment | Not run | — |
| G6 SEO | Not run | — |
| G7 Handover | Not run | — |

## Rules if schedule slips
Prioritise functioning public routes + CMS text/media/offers + durable email + protection + SEO. Defer bespoke art/animation, optional sections, advanced dashboard styling and optional commercial scheduling. Do not ship broken controls, unsafe authentication, fake statistics or a contact form that loses enquiries. Escalate external account/approval blockers immediately; continue local/staging work without assuming permissions. Scope changes recorded in DECISIONS with owner approval if affecting P0.
