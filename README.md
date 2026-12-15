# Entity Technologies Ltd. — implementation handoff

**Planning baseline:** 15 December 2026 · **Target:** seven working calendar days from kickoff (15–21 December if starting today). This is a specification and design handoff, not an implemented application. All build tasks start unchecked.

## Start here

1. Extract this folder into a new project directory; make it the repository root (do not overwrite an existing repository). Keep `AGENTS.md` and `TASKS.md` at root.
2. Give your coding agent `AGENTS.md` and the kickoff prompt in `START-AGENT.md`. Ask it to inspect the existing directory first, then execute Day 1 only and verify the gates before moving on.
3. Use `TASKS.md` as the single execution tracker. Update it with evidence after each completed task; see `docs/DECISIONS.md` for changes.
4. Review the owner checklist on Day 1, not Day 7. A staging build can proceed without production credentials, but never expose a fake contact or unsafe admin route.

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
| `docs/DECISIONS.md` | Locked decisions, assumptions and decision log |
| `docs/REFERENCES.md` | Official technical references |
| `designs/` | Original five Stitch HTML files, screenshots, design system, overview image |
| `assets/` | Original client logo reference |

## Definition of launch

Five responsive public pages and necessary privacy page, working contextual contact form with durable enquiry storage and real email notification, protected CMS for text/images/offers/settings, validated SEO, production deployment and client access. No fake contact details, metrics, promotions, project photos or security claims. No placeholder links. Advanced artwork, richer animations and CMS conveniences are explicitly post-launch.
# EntityTechnologies_Website
