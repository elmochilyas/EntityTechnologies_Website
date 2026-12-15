# Security and staging readiness

## Local security review

- Public, admin, preview, media and API behaviour remains server-authorised; draft and private paths do not rely on hidden UI controls.
- Local and staging robots/noindex behaviour is fail-safe. Production `SITE_ORIGIN` must be HTTPS, and production configuration still requires the existing Access, Turnstile, Resend and contact privacy settings.
- The final local test set includes auth-negative, same-origin, validation, rate-limit, idempotency, media publication and safe notification failure coverage from Task 05.
- `npm audit` after upgrading the runtime Zod dependency to `4.6.7` reports 6 remaining advisories: 1 low and 5 moderate, with no critical or high advisory. The remaining fixes include dependency-tree or breaking-version changes; no `npm audit fix --force` was run. Review again during dependency maintenance with the supported Astro/Cloudflare line.
- `npm ci` passed after stopping only the workspace's own local Astro process that held the Windows LightningCSS binary. The host is Node `24.20.0`; the pinned `cf@1.1.0` engine permits `^24.22.0`, so npm reports an engine warning until the host is updated to the documented Node baseline.

## Staging status

No owner-authorised staging deployment was run. The following are therefore explicitly unverified:

- Cloudflare Worker, D1, R2 and Access policy/resource binding;
- real Access sign-in, alternate host and logout behaviour;
- real Turnstile site/secret pair and approved domain;
- verified Resend sender, recipient mailbox and accepted-delivery smoke test;
- disposable staging migration/seed, backup and restore;
- authenticated browser draft/save/preview/publish evidence;
- owner review of legal copy, contact details, media rights and commercial offers.

Do not treat the local preview, local fixture database or mocked provider tests as staging proof. The exact staging runbook is [docs/10-DEPLOYMENT.md](../../10-DEPLOYMENT.md), and the owner inputs remain listed in [docs/12-CLIENT-HANDOVER.md](../../12-CLIENT-HANDOVER.md).
