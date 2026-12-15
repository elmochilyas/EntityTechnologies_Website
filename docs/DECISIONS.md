# Decision log

Status: planning baseline 15 December 2026. User-approved goals versus proposed technical details distinguished here. Agents must record new decisions with reason, alternatives, effects and approval when scope changes.

| ID | Decision | Status / rationale |
|---|---|---|
| D01 | Five fixed public pages + privacy utility route; typography-only home hero; benefit-driven copy | User-directed; preserve latest Stitch baseline, improve later |
| D02 | Dashboard edits text/images/offers, contact sends email, SEO/GEO, one week, no overengineering | User-directed |
| D03 | Astro/TypeScript/Tailwind/selective React, one Worker, D1/R2/Access/Resend/Turnstile | Previously recommended architecture; proposed implementation baseline now, no extra servers |
| D04 | SSR for editable pages, direct DB repositories, no extra cache | Proposed; immediate publication, less complexity |
| D05 | Fixed schema CMS, draft/publish, one admin permission level, basic audit | Proposed; protect layout and support safe editing |
| D06 | One shared offer record per offer, manual publication initially | Proposed; no duplication across pages; scheduling and advanced features deferred |
| D07 | Durable enquiry then notification, manual retry, no queue | Proposed; prevent loss; accepted vs delivered distinction |
| D08 | Private R2, immutable assets, controlled public endpoint | Proposed; avoid draft exposure; public media not confidential |
| D09 | One canonical token palette from DESIGN.md prose; map export variants | Proposed; resolve design export inconsistency |
| D10 | No production fake data; omit unverified optional content | Required; avoid fabricated claims |
| D11 | P0 functional/static diagram fallback; detailed custom art and animation P1 | Proposed deadline tradeoff; keep core content available |
| D12 | No analytics, blog, multilingual, CRM, custom auth, full page builder | Proposed MVP exclusion; revisit only on real demand |
| D13 | No page snapshot pipeline, multi-worker split, Redis/KV business cache, queue, ORM by default | Proposed; current project needs simpler than earlier restaurant build. Adapter-generated unused resources verified separately. |
| D14 | Separate staging and production resources; same app per env | Proposed; security and verification without architectural split |
| D15 | Target seven days; drop P1 first, not security/data/privacy | User deadline; proposed sequence, not guarantee |
| D16 | Use Astro 7.5.1, `@astrojs/cloudflare` 15.0.0, Tailwind 4.3.5 and `cf` 1.1.0 for the Day 1 foundation | 15 Dec 2026 / implemented / current official adapter and CLI support the installed Node baseline; the adapter no longer consumes a Wrangler config, so the project uses `cloudflare.config.ts` and `cf` scripts | Keeps the Worker runtime and local tooling on one current compatibility line; no parallel Wrangler configuration |
| D17 | Use a system font stack until licensed local Manrope/Inter files are supplied | 15 Dec 2026 / implemented / no licensed font files were present in the handoff and remote fonts are prohibited | Preserves the design hierarchy without a CDN dependency; owner-supplied WOFF2 files can be added later without changing content contracts |

## Unknowns / blockers
Actual domain, host country/coverage, legal details, contacts, recipient, Access identity, photos and rights, statistics, offer terms, privacy approval, account quotas and runtime CPU. Dashboard UI not supplied; build functional proposed admin design. Design files have placeholder contacts and remote assets. No application, infrastructure or real email deployment verified by this handoff.

## New entries
Use: date / ID / status / change / reason / alternatives / impact on docs, migrations, tests and deadline / owner approval if applicable. Never silently contradict another doc. When uncertain, select the smallest safe reversible implementation and log it; do not block routine progress with avoidable questions.
