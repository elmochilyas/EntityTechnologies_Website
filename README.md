# Entity Technologies Ltd. — implementation handoff

**Planning baseline:** 15 December 2026 · **Target:** seven working calendar days from kickoff (15–21 December if starting today).

Day 1 foundation and the CMS vertical slice, the complete five-page public site, the Day 5 media/contact/enquiry/security slice, the Day 6 SEO/QA/performance slice and Stage 07A release preparation are implemented in this repository. Task 08 has an explicit Cloudflare staging mode, a prepared/migrated/seeded personal-account D1 and a configured whole-host Access application with an owner-only policy. The staging Worker has not been deployed because R2 and Zero Trust plan activation still require secure billing checkout; live collection remains disabled. See `TASKS.md` and [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md) for evidence and blockers.

## Start here

1. Use the pinned Node.js `22.23.4` from `.nvmrc` and run `npm ci`.
2. Generate Cloudflare binding types with `npm run cf:typegen`.
3. Seed the disposable local D1 with `npm run seed:local`, then run `npm run dev`.
4. Use `npm run check`, `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e` for the local gates. Playwright browsers must be installed once with `npx playwright install chromium webkit`.
5. Use `TASKS.md` as the single execution tracker. Review the owner checklist before staging; production credentials and owner-approved content are not included.

GitHub Actions runs on pushes and pull requests targeting `main` and reproduces the local gates without Cloudflare credentials or deployment steps. It uses the pinned Node baseline, isolated local D1 fixtures and both Playwright browsers required by the test matrix.

The local homepage is served at `http://127.0.0.1:8787/`. The admin and preview routes are server-protected by Cloudflare Access JWT verification; unit tests use an explicit test-only identity injection and no browser or production bypass exists. No `.env`, `.dev.vars`, credentials or generated Cloudflare state should be committed.

The current Cloudflare adapter uses `cloudflare.config.ts` and the `cf` CLI. `npm run seed:local` applies the versioned migrations in `migrations/` (including the additive Day 4 CAS markers and Day 5 media/contact fields) and executes the approved local seed via `cf d1 raw --local`; the persisted state is ignored under `.cloudflare/`.

Use the project-local CLI for remote work: `npx --no-install cf`. The staging dry-run is `npx --no-install cf deploy --mode staging --dry-run --no-provision`; do not deploy until the whole staging hostname is protected by Cloudflare Access.

## Document map

| File | Purpose |
|---|---|
| `AGENTS.md` | Mandatory agent operating contract |
| `START-AGENT.md` | Paste-ready first implementation instruction |
| `TASKS.md` | Seven-day dependency-ordered implementation and release tracker |
| `docs/01-PRODUCT.md` | Scope, business facts, priority, acceptance |
| `docs/02-ARCHITECTURE.md` | Stack, boundaries, repository structure, runtime |
| `docs/03-PUBLIC-PAGES.md` | Routes, sections, UI, interactive behaviour, content fields |
| `docs/04-ADMIN-CMS.md` | Admin flows and editable content contracts |
| `docs/05-DATA-AND-API.md` | Database schema, validation and route contracts |
| `docs/06-CONTACT-SECURITY.md` | Email, failures, security and privacy |
| `docs/07-SEO-GEO-PERFORMANCE.md` | Search, structured data, accessibility and performance |
| `docs/08-USER-STORIES.md` | Testable user stories and launch acceptance |
| `docs/09-TESTING.md` | Test strategy and release quality gates |
| `docs/10-DEPLOYMENT.md` | Local, staging, production, rollback and ownership |
| `docs/11-DESIGN-HANDOFF.md` | Source inventory, defects, visual baseline, asset process |
| `docs/12-CLIENT-HANDOVER.md` | Owner inputs, operations and approval checklist |
| `docs/INFRASTRUCTURE.md` | Task 08 non-secret resource inventory, integration tracker and owner actions |
| `docs/ASSET-IMPLEMENTATION-INVENTORY.md` | Day 2 local asset, font and pending-owner inventory |
| `docs/DECISIONS.md` | Locked decisions, assumptions and decision log |
| `docs/REFERENCES.md` | Official technical references |
| `designs/` | Original five Stitch HTML files, screenshots, design system, overview image |
| `assets/` | Original client logo reference |

## Definition of launch

Five responsive public pages and necessary privacy page, working contextual contact form with durable enquiry storage and real email notification, protected CMS for text/images/offers/settings, validated SEO, production deployment and client access. No fake contact details, metrics, promotions, project photos or security claims. No placeholder links. Advanced artwork, richer animations and CMS conveniences are explicitly post-launch.
# EntityTechnologies_Website
