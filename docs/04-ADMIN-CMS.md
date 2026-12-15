# Administration dashboard — fixed-layout CMS

## Scope and design
No dashboard mockup was supplied. Build a clean functional admin UI using shared Entity tokens, a sidebar, page title, breadcrumb, action bar, form components and accessible feedback. Desktop sidebar collapses into a mobile menu. Focus on editing rather than decorative dashboards. One authorised staff role in v1. Reuse forms, save bar, media picker, list, status and error components.

| Route | Screen / actions |
|---|---|
| `/admin` | Counts: five pages, published offers, new enquiries, media; recent enquiries and shortcuts |
| `/admin/pages` | Five page rows, draft/published state, last update, edit/preview actions |
| `/admin/pages/[slug]` | Section navigation, typed fields, image picker, unsaved warning, save draft, preview, publish |
| `/admin/preview/[slug]` | Real public layout rendering saved draft, admin banner, private/noindex, back to editor |
| `/admin/offers` | List by service/status, add/edit, draft/publish/unpublish/archive, display order/featured |
| `/admin/media` | Upload/preview/select, alt text, usage, archive unused; no bulk delete required |
| `/admin/enquiries` | List, detail, change status, retry notification if eligible, delete per retention policy |
| `/admin/seo` | Edit per-page SEO title, description, share image (same draft/publish lifecycle as page) |
| `/admin/settings` | Shared company details, verified public contacts and address/service area, approved hours; publish after validation |

## Page editor flow
1. Select page and section; fetch stored draft or initial published copy. Show revision, last updated and published state. All input types come from schema registry; do not expose JSON blob editor as primary UX.
2. Text fields, textarea, structured repeaters (fixed key entries vs list FAQs), image picker (shows alt), optional section visibility, character hints. Required and invalid fields visually identified. Do not let users change fixed routes, service IDs, CTA destinations, diagrams' code, core section order or template.
3. Save draft with revision; server checks editor identity, same origin, schema, refs. On conflict show reload/compare guidance, not last-write-wins. User sees saved state only after successful response.
4. Preview saved draft in real template. Clearly say public offers/settings remain current; offer editor has separate preview (simple protected preview panel sufficient). Preview has no live enquiry submission and no public cache. Unsaved form changes are not implicitly previewed.
5. Publish entire page after server validates draft and all referenced images. Update public values and revision atomically; public SSR immediately reads new content. Show confirmation and public link. Failed publish retains previous public content. No deploy/rebuild.
6. Discard draft restores published values with explicit confirmation and revision checks. A full revision history/rollback UI is P1; database backup and documented operational recovery are P0.

## Content management rules
- Editable SEO and content share page revision; one publisher at a time with CAS protection. Label draft vs public accurately. Changes in independent settings/offers not silently rolled into page draft.
- Approved imagery and copy only. Human review is required before publishing; checkbox is a workflow acknowledgement, not proof of authenticity. A section with optional missing fields may be hidden. Never publish bracket placeholders or mock contact information. Do not allow blank core H1 or broken required media.
- Offer slots: title, benefit headline, slug (stable after publish), service category, summary, description, inclusions, image, CTA label, featured flag, position, optional public price text (approved and clear currency/terms). For launch, manual publish/unpublish only, no scheduled transitions; price optional and omitted if unknown. One featured offer across homepage, enforced transaction/unique index. Order position then stable id. Multiple published offers per category shown as main + compact cards; zero hides offer section. Draft edits do not change published version until publish; archive/unpublish removes public records, not enquiry history. Use one record across pages. No fabricated commercial package. Preserve snapshot name/id in historical enquiry.
- Media: image picker used across all page sections, SEO images and offers. Show referenced usage, do not allow destructive removal while used. Upload replacement is new immutable ID/key; old published pages keep their references until explicitly updated/published. For MVP alt belongs to media plus optional per-slot override; decorative slot explicitly marks empty alt. Changing default alt may affect public pages; document this or copy resolved alt into published slot. Keep original safe source license/approval metadata. Draft images never served publicly unless previously approved and published. No confidential imagery. See 05/06.
- Settings: approved public name/contact/address/hours/coverage/social links; show missing optional fields as not configured internally, omit on public. Recipient email stays owner-controlled secret/server config by default, not public editor field. Privacy policy approved content is code-owned for v1 (safe structured content optional later). Do not edit legal terms casually.
- Enquiries: new/in-progress/resolved/archived; notification status pending/sending/accepted/failed/unknown. Search by ref/status; no analytics, no marketing list or CRM integration. Detail reveals full contact info only to admin. Delete with confirmation when retention requires; no public export. Do not display 'delivered' unless webhook/provider evidence (P1); accepted means API accepted. Retry only per safe rules in 06.

## Acceptance
Unauthorized requests fail for both UI and API; staff can publish one text edit and one photo replacement and see it on public without rebuild; draft preview differs from public until publish; same offer update appears across relevant routes; unpublished assets inaccessible through public endpoint; invalid payload/foreign ID rejected; conflict and failed upload are recoverable; every action shows real feedback; keyboard and mobile admin usable.
