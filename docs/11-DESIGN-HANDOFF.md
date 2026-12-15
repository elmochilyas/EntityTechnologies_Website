# Design handoff and reference audit

Source: latest supplied `stitch_entity_technologies_corporate_homepage (2).zip` inspected and unpacked; it contains all five pages plus design system. Earlier two-page exports are superseded and intentionally not duplicated. Original logo supplied earlier is included. The source HTML and screenshots are unchanged bytes. `contact-sheet.png` is a generated side-by-side overview. Source screenshots are compressed long-page reference images, not browser QA results or exact full-size visual specs.

| Folder | HTML title / focus | Screenshot size |
|---|---|---|
| `designs/home/` | Entity Technologies Ltd. — Access Control, Cloud Solutions & IT Infrastructure | 281×1600 |
| `designs/access-control/` | Access Control | 229×1600 |
| `designs/cloud-solutions/` | Cloud Solutions | 303×1600 |
| `designs/it-infrastructure/` | IT Infrastructure | 216×1600 |
| `designs/contact/` | Contact | 476×1600 |
| `designs/DESIGN.md` | Shared Stitch design system | — |

## Preserve now
- Home: typographic three-line headline, no photography in hero, technical background, dark capability strip, asymmetric offer layout, factual 03/05/04 structural counters (verify meaning and labels), editorial sections.
- Access: architectural hero and 2×2 solutions, environments gallery and dark offer. Current diagram is simpler than originally proposed; implement functional accessible conceptual version now, custom artwork P1. Merge repetitive commitments if needed.
- Cloud: connected workplace hero, capabilities selector, ecosystem diagram, dark offer; ensure all 5 panels have meaningful content, not just default demo.
- Infrastructure: network rack hero, asymmetric services, floor plan/selector, dark quality and offer sections, new vs upgrade scenarios. Static conceptual illustration acceptable if interactive polish cannot fit P0.
- Contact: compact typographic hero, service/type selector, editable fields, dark contact panel, process/links/FAQ. Form is mock, real submission required. No map without verified location.

## Mandatory production corrections from export inspection
| Finding | Required action |
|---|---|
| All five use Tailwind CDN script; generated Google fonts/icon assets and image dependencies | Convert HTML to typed Astro components, compile CSS, host approved local fonts/icons/media. Do not deploy raw HTML/CDN dependencies. |
| Header/footer links `#` or wrong anchors; homepage service links point to contact instead of service routes | Shared Header/Footer; route map and contextual CTA contract in 03. Remove Careers/unapproved legal links. |
| Sample email `enquiries@entitytechnologies.co.uk`, mock +44 numbers, United Kingdom and business hours appear in exports | Unverified. Confirm owner data; omit until approved, never use as recipient or real business facts. |
| Inconsistent logo assets / apparent blank logo marks in screenshots | Use included original brand reference; create crisp approved compact derivative (no tagline in header), light version for footer. Do not invent official SVG or redraw inaccurately; owner supplies vector if available. |
| Images without alt on many pages | Meaningful alt via media registry; empty only decorative. Verify images and rights, no stock presented as real projects. |
| Contact form no production action; service buttons mock | Implement actual validated form, real selectable state, errors, success and anti-spam; no default service absent context. |
| Mock tabs/floorplan/FAQ and animated UI | Implement accessible progressive enhancement, otherwise static readable diagrams/list. No dead controls. |
| Some sections repeated, generic CTA containers | Small launch fixes only; preserve visual baseline, not major redesign. |
| Mock metadata/legal/contact details and unsupported claims | Review all rendered text; verify owner, generate metadata/schema/links. |

## Design tokens
Use DESIGN.md prose palette as canonical (`#192A34`, `#006DB8`, `#FFFFFF`, `#EAF4FB`, `#F5F7F9`, `#586773`, `#DFE5EB`). Export YAML/HTML use `#0061a5` secondary and material-like variants; map into semantic tokens rather than maintain two competing palettes. Manrope headings, Inter body; approved local font files with license. 1280px max content, 24px gutters, 20px mobile margins; 96–120px desktop section spacing, 56–72px mobile as needed. Button radius 6, cards 8–12; strong typography, simple focus/hover, minimal shadows. Responsive hero clamp; three lines desktop only if they fit, allow mobile wrap. Shared header, footer, CTA, FAQ, timeline, service links, offer component and admin form primitives. No reimplementation per page.

## Asset process
Original export images are remote references, not bundled local source photos. URLs are inventoried in `designs/ASSET-REFERENCES.md`; they are NOT permission to reuse or a guaranteed download source. Agent must obtain client-owned photos or licensed replacements, record provenance and approval, optimise formats/size, use R2 or bundled static paths. Do not use expired Stitch links or fake logos. If asset blocked, use intentional text/geometry or approved generic licensed image without claiming project ownership. No AI-generated image represented as real installation. Owner approves required images. Technical diagrams use code-owned conceptual SVG with visible descriptions; optional enhanced illustration later. Keep originals unchanged for comparison.

## Review procedure
Capture actual implemented pages at 1440/390 and compare layout/spacing/text with latest reference; document deviations for accessibility, content, functionality or missing approved assets. Inspect real mobile and keyboard behaviour, not just screenshot. No new visual design work that jeopardises deadline. No external asset availability/license or responsive behaviour verified by this handoff; actual browser QA is an implementation task.
