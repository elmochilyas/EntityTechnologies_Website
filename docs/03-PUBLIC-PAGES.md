# Public page specifications

Use latest design screenshots + HTML for layout and content, `11-DESIGN-HANDOFF.md` for mandatory corrections. Each page has exactly one meaningful H1; each section has semantic headings; copy is structured, not raw HTML. All user-editable copy, labels and media have schema-defined fields; layout and routing remain code-owned. Use 1440/1280 max content, mobile gutters 20px, responsive clamp sizes. Keep action-oriented headlines. No homepage hero photo or illustration. Every image slot supports appropriate alt and focal crop. Unapproved optional sections hidden, not replaced by fabricated content.

## Routes and CTA contract
| Route | Purpose |
|---|---|
| `/` | Home, all services and published offers |
| `/access-control` | Access Control |
| `/cloud-solutions` | Cloud Solutions |
| `/it-infrastructure` | IT Infrastructure |
| `/contact` | Enquiry form |
| `/privacy-policy` | Approved privacy notice |
| `/robots.txt`, `/sitemap.xml` | Crawl controls |
| `/404` (framework fallback) | Useful error page, HTTP 404 |

Header logo -> `/`; nav to actual routes; Get in touch -> `/contact`; service discovery links -> relevant page, not contact; scroll CTAs -> valid section IDs. Quotations use `/contact?service=access-control`, `cloud-solutions` or `it-infrastructure`; optional `offer=<published-slug>`, `type=new-installation` or `upgrade`. Unknown/inactive offer ignored, never trust query as authority. Offer context is optional and removable. Footer about/approach/offers -> `/#about`, `/#approach`, `/#solutions`; privacy real link; omit Careers, legal placeholders and unconfirmed socials. Telephone/mailto only if verified. Anchor scroll offsets account for sticky nav; mobile nav closes on selection/Escape, no horizontal overflow.

## Home `/` — design `designs/home/`
| Section key / anchor | Reference content and component | Editable fields |
|---|---|---|
| `hero` / `home` | Secure your business. Connect your people. Build for tomorrow. Three deliberate typographic lines, blue middle line, integrated grids/brand geometry, no photo. | eyebrow, lines[3], description, CTA labels |
| `capabilities` | Dark compact capabilities strip | labels mapped to approved capabilities; icons code-owned |
| `about` / `about` | Meet the technology partner your business can rely on. Split installation photo + text + 3 attributes | heading, paragraphs, image, attributes |
| `services` / `services` | Give your business the technology it needs to thrive. Three cards linking to service routes | heading, intro, per-card benefit headline, description, image, link label |
| `offers` / `solutions` | Find the right solution for your business. Asymmetric featured + two stacked offers. Source from published offer table; gracefully handle 0/1/2/3+ offers. | heading, intro; offer data shared |
| `why` | Invest in technology with confidence. Dark counters and five commitments | heading, intro, counters (verified or factual structural), commitments |
| `process` / `approach` | Consult, Design, Install, Support | heading, intro, 4 step descriptions |
| `industries` | Make technology work for your workplace. Gallery of proposed environments; hide if unapproved | heading, items (name, image, caption), enabled |
| `cta` / `contact` | Let's build something better, together. Typographic CTA | heading, description, CTA labels |

## Access Control `/access-control` — `designs/access-control/`
| Key | Composition / content |
|---|---|
| hero | Take control of who enters your business. Architectural photo and restrained reader annotation; service quote CTA |
| benefits | Four compact outcomes: protect premises, manage authorised access, multiple entrances, simplify management |
| introduction | Create a safer environment for your people and your business. Photo + brief explanation; combine redundant commitments here if needed |
| capabilities (#solutions) | Door entry systems, magnetic locks, access cards/fobs, readers/controllers; 2×2 photographic grid; each links to enquiry |
| system | Make every access point work together. Four conceptual steps: present credential, verify permissions, control entrance, manage access. Use accessible SVG + ordered text; no wiring instructions. |
| environments | Main entrances, internal offices, restricted areas, multi-occupancy; optional approved gallery |
| offer | Render published access-control offers from shared data; no hardcoded Secure Workplace copy separate from record |
| process | Assess, Design, Install, Support |
| commitments | Existing export has repeated Why choose section; merge into intro for v1 if repetitive; no new duplicate editor section |
| faq | Accessible native details/summary or equivalent; approved answers about compatibility, credentials, quote/support |
| cta | Ready to take control of your building's security? Shared full-width CTA |

## Cloud Solutions `/cloud-solutions` — `designs/cloud-solutions/`
| Key | Composition / content |
|---|---|
| hero | Empower your team to work smarter, from anywhere. Digital ecosystem visual, no punctuation spacing error |
| benefits | Work from anywhere, collaborate, manage access, simplify workplace (avoid unsupported guarantees) |
| introduction | Bring your people, tools and information together. Workplace photo + brief supporting attributes |
| capabilities (#capabilities) | Microsoft 365, cloud migrations, business email, SharePoint, identity management. Accessible tabs or progressive details; all five service descriptions present in HTML. Selected Microsoft 365 default; mobile accordion. |
| ecosystem | Make your technology work better together. Conceptual relationships of users/devices/applications/email/documents/identity/cloud. Static accessible equivalent required; optional interactive highlights. |
| offer | Shared Cloud-Ready Business record if approved/published |
| process | Assess, Plan, Migrate and configure, Handover and support |
| commitments | Focus on your business, not the complexity of your technology. Compact, remove redundancy if needed |
| faq | Approved licensing, migration, email/domain, SharePoint, access and support answers |
| cta | Ready to give your business a smarter way to work? |

## IT Infrastructure `/it-infrastructure` — `designs/it-infrastructure/`
| Key | Composition / content |
|---|---|
| hero | Build the infrastructure your business can depend on. Network rack photo with optional annotation |
| capabilities-strip | Networking, Wi-Fi, Structured Cabling, CCTV links to actual IDs |
| introduction | Keep your business connected where it matters most. Photo + benefits |
| capabilities (#capabilities) | Asymmetric gallery: large networking, smaller Wi-Fi/cabling, horizontal CCTV. Each service has benefit headline, copy, image, CTA. |
| floorplan | See how the right infrastructure connects your entire workplace. Conceptual floor plan, network room, cabling, Wi-Fi, CCTV and workspaces. Accessible list/selector and static SVG; not surveyed coverage or engineering plan. |
| quality | Dark editorial photo section: The difference is in the details. Verified installation commitments |
| scenarios | New installations vs upgrades; route context type=new-installation/upgrade |
| offer | Shared Connected Office record if published |
| process | Assess, Design, Install, Test and support |
| faq | Approved networking, Wi-Fi, existing buildings, CCTV, timing and support answers |
| cta | Ready to build a stronger foundation for your business? |

## Contact `/contact` — `designs/contact/`
| Key | Composition / content |
|---|---|
| hero | Let's build something better, together. Compact typography/brand geometry; no stock image; anchor #enquiry |
| enquiry | Left form (see 06), right graphite direct contact panel from approved settings; hide unknown values. Form labels, errors, state and service/offer context. No preselection without valid context. |
| next | Share requirements, Discuss options, Plan solution |
| services | Three compact service links to actual routes |
| faq | General quote, multiple services, existing tech, what to provide and support |
| location | Optional only if verified; no fake map. Prefer plain service-area text in v1. |

## Shared editable contract
For each content section use registry schemas keyed by `(pageSlug, sectionKey)` with optional `eyebrow`, `heading`, `intro`/`paragraphs`, `items[]`, `imageId`, `ctaLabel`, `enabled` (optional sections only). Specialised schemas: hero lines exactly 3; FAQ list question/answer; cards stable key and image; timeline fixed 3/4 stages; diagram label/description stable ID; offers header only. Core page sections cannot be disabled. URLs generated from code-owned route enums, not arbitrary user input. Set reasonable length limits (eyebrow 60, headings 120, CTA 40, paragraph 600, FAQ answer 1000, alt 200); explicit per-section overrides for home line 50 and other content where needed. Define stable schema/version and seed values before implementing editors. Use paragraphs and lists as plain structured text. Validate at server and render with escaping.

## UI behaviour P0
FAQ uses native details or keyboard-accessible accordion. Tabs and hotspots have keyboard controls and readable non-JS fallback; if time limited use static SVG + visible descriptions, not broken buttons. Respect prefers-reduced-motion. Mobile header, focus states, form errors, complete CTA linking and responsive design are mandatory. Complex 3D art and scroll animation P1. No horizontal overflow at 360/390/768/1024/1440 widths.
