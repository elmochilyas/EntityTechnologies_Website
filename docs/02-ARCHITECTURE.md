# Architecture

## Stack (locked unless evidenced blocker)
Astro + TypeScript strict + Tailwind via build integration, React only for interactive islands when vanilla JS/HTML is insufficient, Lucide icons, Cloudflare Workers single full-stack deployment, D1 SQLite-compatible SQL, R2 private bucket, Cloudflare Access path protection and verified JWT, Resend REST API (or compatible SDK), Turnstile, Zod, npm, Vitest and Playwright. No ORM required; prepared statements and small repository modules. Use native Fetch APIs and Web Crypto. No Node-only runtime dependencies unless adapter compatibility is verified. Use current stable supported Node LTS locally and CI, pin `.nvmrc`/engines and lock versions on Day 1. Prefer official Astro Cloudflare starter; verify adapter runtime version, bindings and emitted Wrangler config. Astro 6+ uses `env` from `cloudflare:workers`; do not reuse legacy `locals.runtime.env` examples blindly. Avoid Astro sessions; if starter auto-provisions KV or Images, check adapter documentation and disable unused bindings where supported, do not add business dependencies on them. Use public SSR for editable pages; legal static route may be prerendered if immutable and reviewed.

## Boundaries
```
Browser -> Cloudflare edge -> Astro Worker -> D1 published content -> HTML
                                | -> R2 immutable media -> image response
Admin -> Access + verified server identity -> admin pages/actions -> D1/R2
Contact -> /api/contact -> Turnstile + validate -> D1 -> Resend
                                        admin inbox <- D1
```
Single origin. All public and admin routes use same application. Static bundled CSS/JS/local assets served through Worker assets; SSR pages have conservative caching (no-store initially) for correct immediate publication. No API roundtrip from server to itself: direct repository calls. Public media endpoint exposes only explicitly approved published media; draft previews use separate auth-only path. D1 is source of truth; no caching layer in v1. `Cache-Control: private, no-store` on admin, preview and contact responses. Public immutable media URL can use long cache lifetime only after public approval; no secrets or PII in media. Published media are public assets; unpublishing content does not guarantee revocation of already cached images. No confidential uploads.

## Suggested repo layout
```
AGENTS.md TASKS.md README.md docs/ designs/ assets/ (handoff)
src/
  pages/ index.astro access-control.astro cloud-solutions.astro
         it-infrastructure.astro contact.astro privacy-policy.astro 404.astro
         robots.txt.ts sitemap.xml.ts media/[id].ts
         admin/ (overview, pages/[slug], offers, media, enquiries, seo, settings, preview)
         api/contact.ts api/admin/...
  layouts/ PublicLayout.astro AdminLayout.astro
  components/ shared/ website/ admin/ (reuse Header Footer Button SectionHeading FAQ Timeline OfferFeature)
  content/ defaults/ schemas/ registry.ts (typed content; no secrets)
  server/ db/ auth/ content/ media/ enquiries/ email/ seo/
  styles/ tokens.css global.css
  middleware.ts
public/ brand/ fonts/ static/ (approved local assets only)
migrations/ tests/ scripts/ .github/workflows/ci.yml
astro.config.mjs wrangler.jsonc package.json package-lock.json .dev.vars.example
```
Do not expose `designs/` or original exports from public assets. `assets/` is source/reference; only approved derivatives under public or R2. Keep migration/seed code repeatable and separate from runtime. Prefer server-rendered admin forms and progressive enhancement; React Hook Form/shadcn not mandatory. No public JSON content endpoints unless needed. Use explicit server-side typed content readers; production D1 failures show honest error/503 rather than silently switching to mock content. Unknown route returns 404.

## Runtime interfaces
`DB` D1; `MEDIA` R2; public config `SITE_ORIGIN`, `TURNSTILE_SITE_KEY`, `ACCESS_ISSUER`, `ACCESS_AUD`, `ENVIRONMENT`; secret `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`; server config `MAIL_FROM`, `ENQUIRY_RECIPIENT` (prefer owner-controlled environment, not free-form public CMS), optional allowlist `ADMIN_EMAILS` if used in addition to Access. Never expose secrets through public environment variables. Production config must validate required bindings and origin. Stage has independent resources and test email recipient. For local dev, test harness injects identity and email adapter; production code rejects missing/invalid Access tokens. Verify exact binding API against current official docs.

## Publish model
Page row owns draft/published metadata; section rows own draft/published JSON with stable keys. Edit draft only; preview composes draft sections plus draft metadata behind Access, uses noindex and no-store. Publish a whole page atomically with D1 batch and validation of all sections/media refs and optimistic revision. Offers publish independently; all relevant routes query same published records. Site settings publish independently (single validated update). No snapshot pipeline or separate Worker. See data contracts.
