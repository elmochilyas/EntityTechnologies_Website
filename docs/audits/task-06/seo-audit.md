# SEO and GEO audit

## Implemented

- `src/layouts/PublicLayout.astro` is the single SSR owner for title, description, robots, canonical, Open Graph, Twitter and optional approved social image metadata.
- `src/server/seo.ts` derives absolute canonical URLs from the validated `SITE_ORIGIN`, removes query/fragment state, and builds escaped Organization/WebSite, Service, ContactPage and BreadcrumbList JSON-LD.
- `src/pages/sitemap.xml.ts` reads published, indexable page rows and emits real `lastmod` values when available. Privacy, admin, API, preview and unknown routes are not included.
- `src/pages/robots.txt.ts` allows only the production public policy. Local and staging explicitly disallow crawling and send `X-Robots-Tag: noindex, nofollow`; staging sitemap requests return 404.
- Draft previews, staging and non-indexable content receive `noindex, nofollow` and private/no-store caching. Production origin configuration fails closed unless `SITE_ORIGIN` is HTTPS.
- No default social image was invented: the `og:image` fields remain absent until an approved media asset is published.

## Browser evidence

`tests/e2e/metadata.spec.ts` passed across the configured desktop, tablet, tablet-small, mobile and mobile-small projects after the local seed was updated to mark its approved fixture rows as published revisions. It verifies canonical URLs, descriptions, OG/Twitter fields, JSON-LD, the five public sitemap entries and the non-production robots policy.

The local sitemap intentionally returns `X-Robots-Tag: noindex, nofollow`, and Lighthouse reports local SEO 69 because local robots policy disallows indexing. This is expected safety behaviour, not a production score. Production SEO verification must be rerun after the owner supplies the real HTTPS origin and deploy configuration.

## GEO/content review

The public pages render service definitions, process stages, FAQs and links as SSR HTML, including when JavaScript is disabled. Copy remains general and action-oriented; no location, certification, metric, testimonial, pricing or installation claim was added. Optional industries, offers, company details and imagery stay hidden until approved.

The implementation follows the current Google guidance that ordinary crawlable, helpful, accurate SEO remains foundational for generative Search features; it does not add an invented AI-specific schema or ranking claim. See [Google's AI optimisation guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Google's robots.txt guidance](https://developers.google.com/search/docs/crawling-indexing/robots/intro) and [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview).
