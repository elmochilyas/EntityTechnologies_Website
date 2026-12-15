# Testing and release gates

Use npm scripts `dev`, `build`, `preview`, `check` (astro check + TypeScript), `lint`, `test` (Vitest), `test:e2e` (Playwright), `cf:typegen` (Wrangler types). Add only necessary lint tooling. Verify scripts and exact commands against chosen starter. CI runs locked install, typecheck/lint/tests/build, then local built Worker smoke/E2E where supported. Use a separate disposable local D1/R2; never run destructive tests on production. CI test auth injected in harness only; production Access proof requires staging manual or authorised test identity. Tests cover actual repository/service semantics, not only mocked happy paths.

## Unit and integration coverage
| Suite | Must verify |
|---|---|
| Content registry | Required fields, invalid keys/types/lengths, fixed hero lines, FAQ schema, safe URLs, no raw HTML, backwards decode |
| D1 migration/seed | Fresh DB migration, rerun idempotent seed, FK/unique/check constraints, no production overwrite |
| Draft/publish | SSR published only, preview draft only, SEO draft coupled, atomic publish, stale CAS conflict, rejected publish retains old public, audit only on success |
| Offers | Published filtering/order/category, featured uniqueness, zero offers hidden, draft isolation, archive/unpublish, same record on two routes |
| Media | Size/magic/dimensions invalid, private draft denied, public approved reads, immutable replacement, used asset archive denied, DB/R2 failure cleanup |
| Auth | Missing/invalid token, wrong issuer/audience/signature, expired, identity allowlist, origin, all route categories, no dev bypass |
| Contact | Required/invalid fields, payload max, honeypot, Turnstile success/failure/timeout/hostname/action, rate limiting, invalid offer, DB failure no send |
| Idempotency/email | Concurrent same UUID one insert, mismatch 409, same replay same ref, exactly one send claim, accepted vs failed vs unknown, safe retry window and unchanged payload, escaped email, no PII logs |
| SEO | Correct canonical for query/host, sitemap routes and XML escaping, safe JSON-LD, draft noindex, 404 actual status, no unverified schema |

## Browser checks
- Five public routes + privacy/404, desktop and mobile, nav/footer/anchors all valid, no console errors or failed resources. Test page with JS off for content and navigation.
- Home hero no image, all service/offer CTAs correct, no mock contact values; screenshot at 1440 and 390 compare with reference intentionally (not pixel exact; note deviations).
- Cloud selector, FAQs, floorplan if interactive, mobile menu, keyboard Escape/focus, reduced-motion. Static fallback tested if shipped instead.
- Contact contextual service/offer/type, valid form using test Turnstile, pending/failed/accepted notification with mock, success only after DB commit, invalid data and network retry, no duplicate; staging real provider smoke separate.
- Admin auth, edit text, save, preview, publish, verify public and no deploy, change image, offer publish/unpublish, SEO update, status update, safe retry and direct endpoint negative tests.
- Accessibility automated axe + manual keyboard and zoom; no serious/critical. Performance Lighthouse mobile all five pages at staging/public release candidate; record scores and issues, not fabricated measurements. Test Worker CPU and request logs to determine plan.

## Release gates (all mandatory unless owner explicitly changes non-security scope)
G1 Build: clean lockfile install, checks/tests/build pass; exact commit recorded. G2 Function: US01–17 pass or release blocked; no dummy links, contact data, placeholders or mock interactions; real assets licensed. G3 Security: auth bypass tests, cross-origin, upload, anti-spam, private media/preview/cache, secret scan, no PII leaks. G4 Content: client approves factual copy, photos, actual offers, contacts and privacy; optional content omitted if not approved. G5 Deployment: staging smoke, backups/restoration on disposable env, owner-approved DNS, real approved test email, production admin sign-in. G6 SEO: valid public HTML/meta/schema/sitemap/robots/404 and search console property readiness. G7 Handover: client can publish and read enquiry; access documented, deployment evidence and support/retention ownership.

Record test command, exit result, date, commit, environment and evidence path in TASKS. Do not claim real deliverability or search ranking from local tests. Blocking issue stops release; P1 visual improvements can remain. If performance target missed, document actual bottleneck and fix major regressions before approval; never conceal metrics.
