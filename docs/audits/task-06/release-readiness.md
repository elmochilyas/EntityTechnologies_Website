# Task 06 release readiness

## Current status

Local D6-01, D6-02 and D6-03 work is complete with the evidence in this folder and the final commit recorded in `TASKS.md`. D6-04 and D6-05 are blocked because the owner has not supplied authorised staging resources, Access identity, provider configuration or content approvals. D6-GATE is blocked. Stage 07A may prepare the local release candidate and owner checklist, but Stage 07B/07C and production deployment remain blocked from this state.

The earlier D4-GATE also remains blocked: the CMS service and route evidence exists, but authenticated browser screenshots/manual mutation evidence cannot be produced without a real Cloudflare Access identity. This is an intentional fail-closed boundary.

## Exact next actions when authorised

1. Create or confirm isolated staging Worker/D1/R2/Access resources and owner-approved secrets.
2. Apply migrations and approved baseline to staging only; record the resulting schema/resource identifiers without secrets.
3. Deploy the exact release SHA from `TASKS.md` and verify public routes, headers, canonical metadata, sitemap/robots policy and no public draft exposure.
4. Complete Access sign-in and authenticated draft/save/preview/publish/discard screenshots, including alternate-host and logout checks.
5. Run one approved test enquiry through real Turnstile and Resend to the owner-approved mailbox; verify accepted/failed/unknown handling without sending to a prospect.
6. Exercise disposable staging backup/restore and record the commands, retention and restore result.
7. Obtain owner approval for company identity, privacy, public contacts, media rights, offers and domain cutover before considering D6-GATE or production.
