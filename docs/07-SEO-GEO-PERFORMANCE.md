# SEO, GEO, local visibility, performance and accessibility

## Crawlable public HTML
Astro SSR reads published content from D1. Render all meaningful capability descriptions, FAQ answers and links as HTML without JS; tabs can progressively hide/expand panels. One H1 per page; descriptive H2/H3, `main`, `nav`, `footer`, skip link, language `en-GB`. No duplicated hidden keyword text. Titles/descriptions unique and editable, draft preview not indexable. Canonical absolute URL derived from approved SITE_ORIGIN and known route, never arbitrary Host or query string. Redirect alternate canonical host and HTTP to HTTPS; agree trailing-slash policy (no trailing slash except `/`). Query prefill canonical `/contact`. Unknown route real 404; 503 for temporary backend outage, not mock content.

| Page | Initial draft title (confirm before launch) |
|---|---|
| Home | Entity Technologies Ltd. \| Access Control, Cloud & IT Infrastructure |
| Access Control | Access Control Solutions \| Entity Technologies Ltd. |
| Cloud Solutions | Cloud & Microsoft 365 Solutions \| Entity Technologies Ltd. |
| IT Infrastructure | IT Infrastructure & Networking \| Entity Technologies Ltd. |
| Contact | Contact & Request a Quotation \| Entity Technologies Ltd. |

Each page has clear summary of actual capabilities; no invented locations. Open Graph title/description/URL/image absolute; default approved branded sharing image with correct dimensions; twitter card metadata where applicable. XML sitemap generated from published/indexable routes and real lastmod when known; exclude admin, API, preview, staging, and parameter URLs. `robots.txt` allow public crawl and reference sitemap; disallow `/admin/`, `/api/admin/` as supplemental only, not security. Set `X-Robots-Tag: noindex, nofollow` for admin/preview/staging; stage protected, not merely robots. Noindex for nonindexable pages; avoid blocking crawler from seeing noindex on public content. Privacy page can be included or excluded per policy, consistent with indexability.

## JSON-LD
- Home Organization + WebSite with stable IDs `${origin}/#organization`, `${origin}/#website`; actual company name and approved public URL/logo/contact only. `sameAs` verified links only.
- Service pages Service (`serviceType`, `provider` reference, name/description/url); BreadcrumbList visible breadcrumbs. No claim of Google rich result for generic Service.
- Contact ContactPage + BreadcrumbList. Add LocalBusiness only if business qualifies and verified location/service details support it. No false ratings, fabricated `aggregateRating`, self-serving review markup, invented opening hours or certifications. FAQ content for readers; no reliance on FAQ rich results. Offer schema only for actual approved public offers with accurate terms; otherwise omit. Escape serialized JSON safely. Validate with schema checker and applicable rich results test; structured data must match visible content.

## GEO / AI search
Provide direct, accurate definitions of each capability, who it helps, installation stages, scope, factual FAQs and clear entity information. Use original approved photos and case studies when available, evidence-backed facts and consistent name across external profiles. No auto-generated location pages, spam, hidden keywords, fake references or artificial mentions. Google guidance: foundational SEO and helpful, crawlable content remain core; no special AI schema or ranking guarantee. `llms.txt` optional after launch, not a launch dependency. Crawl policy for AI-specific bots requires owner preference; don't conflate search visibility with model training permission.

## Local SEO & launch
Confirm legal company identity, service areas, address if public, contact channels, eligibility for Google Business Profile, actual operating hours and official website domain. Use consistent verified details. Do not publish the mock UK/phone/email or create location pages until approved. Verify Search Console domain property via DNS with owner, submit canonical sitemap once, inspect five routes; Bing Webmaster optional. Check indexability and errors after launch; crawling/indexing timing outside control. No analytics by default; optional privacy-reviewed later.

## Performance
Targets: CWV LCP <=2.5s, INP <=200ms, CLS <=0.1 at p75 when field data available; Lighthouse mobile performance/accessibility/best practices >=90 initially, SEO target >=95–100 on public routes; stretch >=95 performance. Treat measurements as evidence not guarantee. Budget initial public JS <=100KB gzip where practical excluding Turnstile on contact; inspect bundle not impose arbitrary failures without evidence. SSR text first, local licensed WOFF2 fonts subset/weight limited, preload only critical font, `font-display: swap`, correct image dimensions/aspect ratio, responsive sizes/srcset for approved variants, lazy below fold, eager/high priority only hero LCP image. No remote hotlinks, CDN Tailwind, heavyweight 3D, giant animation libs. Use CSS/SVG for technical background and conceptual diagrams. No SSR page cache initially; measure Worker CPU/request latency and limits before deciding paid plan or cache. Immutable media cache only; versioned URLs. Keep database queries bounded, no N+1 per section; fetch page/sections/media refs efficiently.

## Accessibility and responsive QA
WCAG 2.2 AA as design target: text contrast >=4.5:1 normal / >=3:1 large, visible focus, keyboard operability, meaningful alt, accessible form labels and error summaries/live regions, native details for FAQ, tabs with ARIA and keys if using custom tabs, no color-only selection, touch targets preferably 44px, reduced-motion, no scroll traps, pause/avoid perpetual marquee. Test 360/390/768/1024/1440 and 200% zoom; no horizontal overflow. Header mobile accessible and closing behavior. All content readable with JS off (contact can require JS for Turnstile with clear fallback to verified contact details). Test via axe + manual keyboard; no critical/serious issues at release. Screenshots and Lighthouse reports in evidence folder, no customer PII.
