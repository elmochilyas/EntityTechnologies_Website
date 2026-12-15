# Day 3 asset implementation inventory

This inventory covers the implemented public routes. The original export references in [`designs/ASSET-REFERENCES.md`](../designs/ASSET-REFERENCES.md) remain unchanged and are reference material only; their remote URLs are not production sources.

## Approved local assets in use

| Asset | Local path | Provenance/status | Production use |
|---|---|---|---|
| Entity Technologies logo | [`public/brand/entity-logo-original.webp`](../public/brand/entity-logo-original.webp) | Supplied handoff asset; retained as the approved local brand reference | Shared header and footer; no remote logo URL |
| Icons | `src/components/shared/Icon.astro` | Inline Lucide icon paths selected from the installed package | Capability strip, service links and UI affordances; no icon font/CDN |
| Fonts | None supplied | Licensed Manrope/Inter files were not present in the handoff | System stack fallback is used; owner can supply approved WOFF2 files without changing content contracts |

## Pending owner-approved media

| Page/slot | Current implementation | Required owner input | Replacement condition |
|---|---|---|---|
| Home — About | `ResponsiveImage` engineering-grid fallback | Approved Entity-owned or licensed image, provenance, focal point and alt text | Add a validated `ImageReference`; never label stock imagery as an Entity installation |
| Home — three service cards | One fallback slot per Access Control, Cloud Solutions and IT Infrastructure card | One approved image per service or an explicit decision to keep conceptual visuals | Publish only after media approval and alt text review |
| Home — industries gallery | Optional section disabled | Approved industry images and captions, or keep omitted | The section is not rendered while disabled |
| Access Control — hero and introduction | Fallback slots with explicit “approved imagery pending” labels | Approved entrance/access-control imagery and alt text | Add approved media references through the CMS contract |
| Access Control — four capability cards | Fallback slot per capability | Approved equipment/installation visuals and alt text | Add approved media references through the CMS contract |
| Access Control — environments | Optional section disabled | Approved environment images, labels and captions | Enable only with a validated, approved gallery |
| Cloud Solutions — hero and introduction | Fallback slots with explicit “approved imagery pending” labels | Approved Entity-owned or licensed cloud/workplace imagery and alt text | Add approved media references through the CMS contract |
| Cloud Solutions — ecosystem | Static conceptual SVG and visible explanatory labels | Optional approved illustration only if it remains a conceptual explanation | Keep the SVG fallback; it is not a real network or tenant diagram |
| IT Infrastructure — hero, introduction and quality | Local engineering-grid fallback slots with explicit pending labels | Approved Entity-owned or licensed infrastructure imagery and alt text | Add approved media references through the CMS contract |
| IT Infrastructure — capabilities | Four local fallback slots, one per capability | Approved networking, Wi-Fi, cabling and CCTV imagery and alt text | Add approved media references through the CMS contract |
| IT Infrastructure — floor plan | Static conceptual SVG plus visible eight-item explanation | Optional approved illustration only if it remains clearly conceptual | Keep the SVG fallback; it is not a survey or engineering specification |
| Contact — direct panel | Neutral guidance while public settings are absent | Verified public email, telephone, service areas, hours or address | Populate `site_settings.public_company` only after owner approval |
| Home/Access Control — offers | No offers currently published | Approved offer records, pricing/commercial terms if applicable, imagery and CTA | Publish through the shared offer workflow; empty state remains until approval |

All fallback visuals are local CSS geometry or static conceptual SVGs, not stock photography, and do not claim to depict a real installation. Public routes contain no remote font, image, Tailwind CDN or icon-font dependency. Owner inputs still required before production content approval: licensed fonts (if desired), approved photography/illustration, media rights/provenance, verified public contact settings, offer terms and final alt text.
