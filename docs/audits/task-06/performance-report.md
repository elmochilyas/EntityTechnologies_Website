# Performance report

Date: 15 December 2026. Measured implementation: `fcde1f7`; the later `fdd3d45` release-candidate correction changes only responsive grid minimum sizing after the text-zoom audit and does not materially change the measured performance path, so Lighthouse was not rerun. Target: local production preview at `http://127.0.0.1:8787`, Lighthouse 13.0.1, mobile emulation width 390px, height 844px, device scale factor 2, simulated throttling. The Playwright Chromium executable was supplied explicitly because no system Chrome installation was available.

## Lighthouse measurements

| Route | Performance | Accessibility | Best practices | Local SEO | FCP | LCP | TBT | CLS | Transfer | Requests |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 69 | 1,531ms | 1,681ms | 0ms | 0.000 | 109,906B | 6 |
| `/access-control` | 99 | 100 | 100 | 69 | 1,365ms | 1,665ms | 0ms | 0.000 | 114,043B | 5 |
| `/cloud-solutions` | 99 | 100 | 100 | 69 | 1,679ms | 1,829ms | 0ms | 0.000 | 128,443B | 6 |
| `/it-infrastructure` | 99 | 100 | 100 | 69 | 1,673ms | 1,823ms | 0ms | 0.000 | 124,544B | 6 |
| `/contact` | 99 | 100 | 100 | 69 | 1,519ms | 1,669ms | 0ms | 0.000 | 108,309B | 6 |

These are repeatable local lab observations, not p75 field data or production Worker CPU measurements. The LCP results are within the current good threshold of 2.5s; field confirmation still requires real traffic. Core Web Vitals threshold reference: [web.dev Web Vitals](https://web.dev/articles/vitals).

The local SEO score is 69 because the local safety robots policy disallows crawling. Production must be measured with the production environment policy after deployment; do not copy the local SEO score into launch communications.

## Bundle and query review

- The largest browser-facing generated assets were approximately 38.8KB for the shared CSS, 16.1KB for the supplied local logo and 8.7KB for the largest page asset in the Cloudflare output. No remote fonts, CDN Tailwind runtime or third-party analytics bundle is used.
- Lighthouse observed no external script transfer on the public routes under the local submission-disabled configuration. Contact's Turnstile script is intentionally conditional and will add a third-party cost only when collection is explicitly enabled.
- Public page reads are bounded repository calls: page metadata plus one section-row query, one bounded published-offer query where relevant, and one published-company settings read where the route does not supply it. Sections are not queried one-by-one; no page-section N+1 loop is present. Sitemap metadata uses one D1 batch of three reads.
- Approved images retain width/height and lazy loading by default. No approved media was available for local fixture publication, so the site used deterministic layout-preserving fallbacks rather than claiming stock imagery as an installation.

## Not measured

Production Worker CPU/request latency, real R2 transfer performance, real Turnstile cost and real Resend latency require owner-authorised staging resources. They remain release blockers rather than invented numbers.
