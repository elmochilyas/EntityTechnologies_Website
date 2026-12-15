# Client inputs, release approval and handover

## Obtain on Day 1 (in parallel with implementation)
- [ ] Confirm legal company name, public domain, country/service areas, public address if appropriate, public email/phone and actual business hours. Do not infer UK operations solely from designs.
- [ ] Domain/DNS admin or delegated access; current mail/DNS record snapshot; owner approval for cutover. Company owns Cloudflare/GitHub/Resend resources.
- [ ] Named administrator identities and login provider/MFA preference; backup owner access.
- [ ] Approved real recipient email and sending domain, permission for DNS verification, test mailbox for smoke tests.
- [ ] Final company copy, approved service descriptions/FAQs, actual installations/credentials/claims; confirm proposed industries or omit.
- [ ] Real project photographs/rights or approved licensed alternatives; official vector logo if available.
- [ ] Actual offers, names, inclusions, prices/terms if any; approve proposed Secure Workplace/Cloud-Ready Business/Connected Office or leave drafts. No fake statistics. Approve structural counters or remove.
- [ ] Approved privacy wording/controller details, retention period, contact and deletion process, relevant jurisdiction and legal review where needed.
- [ ] Billing/hosting budget and approval process; no unapproved upgrades. Search Console/GBP access if applicable.

## Client operation guide (complete with real links after implementation)
1. Open protected admin route and sign in with approved identity. Never share credentials.
2. Pages → select page/section → edit fields or choose image → save draft → preview → publish. Public updates without developer deploy. If conflict, reload and compare; don't overwrite another edit.
3. Media → upload approved optimised image, add alt, confirm rights/approval, select in editor. Replace creates new asset; do not upload confidential material or archive used media.
4. Offers → add/edit draft → preview → publish/unpublish; set category, order and featured. Same record updates home and service pages. Confirm commercial terms before publishing.
5. Enquiries → list/details → reply through approved mailbox, update status. Accepted email is not delivery proof. If failed/unknown, check provider and retry only via documented safe process. Delete per retention; never export customer data casually.
6. SEO → edit page title/description, preview/publish; contact settings shared globally. Search Console crawling can take time; don't repeatedly submit unchanged sitemap or promise ranking.

## Handover package (implementation agent fills)
- Production URL, protected admin URL, staging URL, repo URL, exact deployed SHA and Worker version.
- Resource IDs and account owners (not secrets), deployment and restore commands, backup location/retention, migration history.
- Test evidence (build, browser, security, contact, SEO, actual performance), known limitations and deferred P1 list.
- Approved copy/asset register, privacy approval, real contact and offer approval, owner walkthrough evidence.
- Support responsibilities, monitoring, incident escalation, renewal/billing owner, data retention tasks, access removal/offboarding.

## Task 06 local verification state

- Local SSR metadata, canonical/OG/Twitter tags, JSON-LD, dynamic sitemap and environment-aware robots policy are implemented and browser-tested. The local sitemap/robots response is intentionally non-indexing; production must be rechecked with the approved HTTPS domain.
- The five public routes pass the local axe/browser matrix, JavaScript-disabled content checks and responsive overflow checks at 360/390/768/1024/1440. Manual authenticated admin review remains blocked until an owner-configured Cloudflare Access identity is available.
- Lighthouse mobile lab results, bundle/query review and known limitations are recorded in `docs/audits/task-06/`. They are not field or production metrics.
- Staging, real Access, real Turnstile/Resend, disposable backup/restore and owner content/legal sign-off remain required before D6-GATE or production release.

## Release approval
Owner signs off on public content, real contact/notification, access security, domain changes and budget. Developer confirms G1–G7. If missing actual contact recipient, domain approval, privacy notice or authorised admin identity, production release is blocked, but staging/local work continues. Optional unapproved stats/offers/industries can be omitted with explicit owner acknowledgement; do not block implementation on them. No false claim of completed deployment or client approval.
