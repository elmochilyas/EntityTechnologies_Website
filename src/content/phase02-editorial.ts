import type { CaseStudyEntryData, CompanyEntryData, GuideEntryData } from './schemas/cms-entries';
import type { Phase02EntrySeed } from './phase02-services';

export const COMPANY_ENTRY_SEED: Phase02EntrySeed<CompanyEntryData> = {
  id: 'co-about',
  slug: 'about',
  entryType: 'company',
  parentPillar: null,
  status: 'published',
  seo: {
    title: 'About Entity Technologies Ltd | UK Commercial Tech Partner',
    description: 'Verified company details for Entity Technologies Ltd (Company No. 17415524): commercial access control, CCTV, cloud and IT infrastructure across the UK.',
    indexable: true,
  },
  targetKeyword: 'entity technologies ltd',
  secondaryKeywords: ['about entity technologies', 'entity technologies birmingham', '17415524'],
  data: {
    eyebrow: 'ABOUT ENTITY TECHNOLOGIES LTD',
    heading: 'One technical partner for premises, cloud and infrastructure.',
    intro: 'Entity Technologies Ltd is a UK private limited company focused on practical commercial technology installations—bringing Paxton access control, CCTV, interactive screens, business Wi-Fi, structured cabling and Microsoft 365 cloud solutions into one clear conversation.',
    storyParagraphs: [
      'Commercial premises often end up juggling separate contractors for door security, CCTV cameras, network cabling, meeting-room displays and cloud workspaces. That fragmentation creates duplicated containment work, mismatched cabling and unclear handover responsibility.',
      'Entity Technologies Ltd brings those disciplines together with straightforward planning, tidy installation work and plain-English guidance. Every project starts by understanding the building, users and practical constraints before any hardware or software is recommended.',
      'We publish verified company details openly rather than relying on vague promises or unverified badges. Quotations are scoped around your actual site, and we explain every trade-off clearly so decision-makers know what they are buying and why.',
    ],
    companyFacts: [
      { label: 'Legal name', value: 'ENTITY TECHNOLOGIES LTD' },
      { label: 'Company number', value: '17415524 (Companies House, England & Wales)' },
      { label: 'Incorporated', value: '24 August 2026' },
      { label: 'Director', value: 'Mohammed Shahzad' },
      { label: 'Registered office', value: '108 Solihull Lane, Birmingham, England, B28 9LX (registered office only — no walk-in showroom)' },
      { label: 'Telephone', value: '0121 314 1218' },
      { label: 'Enquiries email', value: 'enquiry@entitytechnologiesltd.co.uk' },
      { label: 'Service coverage', value: 'Commercial installations across the United Kingdom' },
    ],
    pillars: [
      {
        title: 'Access Control & CCTV',
        description: 'Paxton Net2 access control, PaxLock Pro wireless handles, audio/video door entry, magnetic locks and indoor/outdoor commercial CCTV.',
        href: '/access-control',
        ctaLabel: 'Explore access control',
      },
      {
        title: 'Cloud & Microsoft 365',
        description: 'Microsoft 365 setup, business email migration, SharePoint implementation, identity management, MFA and ongoing cloud guidance.',
        href: '/cloud-solutions',
        ctaLabel: 'Explore cloud solutions',
      },
      {
        title: 'IT Infrastructure & Screens',
        description: 'Business network installation, managed commercial Wi-Fi, Cat6/Cat6A structured cabling and wall-mounted interactive screens.',
        href: '/it-infrastructure',
        ctaLabel: 'Explore IT infrastructure',
      },
    ],
    standards: [
      { title: 'Verified facts only', description: 'We clearly distinguish what we install, what requires a site review and any accreditation details—no fabricated claims or inflated metrics.' },
      { title: 'Clean, coordinated delivery', description: 'Door security, CCTV, Wi-Fi and cabling are planned together to keep walls tidy, cabinets labelled and disruption controlled.' },
      { title: 'Clear documentation & handover', description: 'Projects conclude with practical walkthroughs so administrators know how to manage day-to-day users, credentials and equipment.' },
      { title: 'Transparent quotation process', description: 'Every commercial quote is tailored to your doors, rooms, devices or user count rather than pushed through one-size-fits-all bundles.' },
    ],
    faqs: [
      { id: 'about-registered-office', question: 'Can I visit 108 Solihull Lane without an appointment?', answer: 'No. 108 Solihull Lane, Birmingham, B28 9LX is our registered office address on Companies House—not a retail showroom or walk-in counter. Please call 0121 314 1218 or submit an enquiry online to arrange a discussion or site visit.' },
      { id: 'about-verify', question: 'Where can I verify Entity Technologies Ltd company details?', answer: 'Our public statutory record is listed on GOV.UK Companies House under Company Number 17415524 (incorporated 24 August 2026).' },
      { id: 'about-industries', question: 'What types of UK organisations do you work with?', answer: 'We support commercial premises including offices, warehouses, multi-tenant buildings, clinics, training suites and classrooms—scoping every system around the building and daily working patterns.' },
      { id: 'about-contact', question: 'How do I start a project enquiry?', answer: 'Submit a brief outline on our contact page or call 0121 314 1218. You can ask about a single service or combine access control, CCTV, cabling, Wi-Fi, interactive screens and Microsoft 365 in one enquiry.' },
    ],
  },
};

export const GUIDE_ENTRY_SEEDS: Phase02EntrySeed<GuideEntryData>[] = [
  {
    id: 'guide-access-cost-factors',
    slug: 'commercial-access-control-cost-factors-uk',
    entryType: 'guide',
    parentPillar: 'access-control',
    status: 'published',
    seo: {
      title: 'Access Control Cost Factors UK: What Drives Quotes',
      description: 'Understand the real factors that determine commercial access control installation costs in the UK—doors, hardware, cabling, fire safety and credentials.',
      indexable: true,
    },
    targetKeyword: 'commercial access control cost uk',
    secondaryKeywords: ['access control installation cost factors', 'door entry system cost uk', 'how much does access control cost'],
    data: {
      eyebrow: 'PLANNING GUIDE · ACCESS CONTROL',
      heading: 'Commercial access control cost factors in the UK.',
      summary: 'Accurate access control quotes depend on the building rather than generic per-door guesswork. Here are the key hardware, cabling, compliance and labour factors that genuinely shape project pricing.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 5,
      relatedServiceSlug: 'access-control',
      heroImagePath: '/images/access-control/access-cctv-hero.webp',
      heroImageAlt: 'Commercial Paxton access control reader beside a workplace entrance',
      image: null,
      keyTakeaways: [
        'Door count alone rarely determines price—frame material, fire rating and cable routes often matter just as much.',
        'Mixing hardwired main doors with wireless PaxLock Pro handles on internal offices can control retrofit disruption.',
        'Fire-alarm release integration, battery-backed PSUs and safe egress hardware are essential budget items, not optional extras.',
        'A short site assessment eliminates surprise variations once installation begins.',
      ],
      sections: [
        {
          heading: '1. Number and type of doors',
          paragraphs: [
            'A single internal timber office door requires very different hardware from an external double aluminium entrance or a fire-rated stairwell door. External doors need weather-resistant readers, higher holding-force locks and coordinated door closers.',
            'Where existing mechanical locks or frames need remedial carpentry or glazing brackets, those allowances should be surfaced clearly before quoting rather than left as site extras.',
          ],
          bullets: [
            'Timber internal doors vs aluminium/steel external frames vs frameless glass doors.',
            'Single-leaf vs double-leaf doors requiring dual magnetic locks or drop bolts.',
            'High-traffic entrances needing robust door closers to guarantee clean re-latching.',
          ],
        },
        {
          heading: '2. Hardwired systems vs wireless handles',
          paragraphs: [
            'Hardwired controllers (such as Paxton Net2 wired doors) deliver mains-backed continuity and work best on external, main reception and high-security doors. Wireless electronic handles reduce wall chasing on internal finished offices and heritage rooms.',
            'Hybrid designs frequently give UK businesses the strongest balance between installation speed, aesthetics and long-term running costs.',
          ],
        },
        {
          heading: '3. Cabling, power supplies and fire integration',
          paragraphs: [
            'Every hardwired door needs low-voltage cabling routed cleanly back to a controller and battery-backed power supply unit (PSU). Cable length, ceiling access, riser routes and working-height safety directly affect installation time.',
            'Emergency break-glass units, green request-to-exit buttons and fire-alarm interlock connections must be factored in from the outset so escape routes remain safe and compliant.',
          ],
        },
        {
          heading: '4. Credentials, intercoms and management software',
          paragraphs: [
            'Factor in the number of staff cards or proximity fobs, spare visitor tokens, video door entry panels, internal desk monitors and any licence or administrator training requirements.',
          ],
        },
      ],
      comparisonTable: {
        caption: 'Key cost drivers to prepare before requesting a quotation',
        headers: ['Project Input', 'Lower Complexity', 'Higher Complexity'],
        rows: [
          ['Door construction', 'Standard timber frame, accessible ceiling void', 'External aluminium/glass door, solid concrete walls'],
          ['System topology', 'Standalone reader or small wireless handle group', 'Multi-door networked site with video intercoms'],
          ['Installation hours', 'Empty fit-out during normal weekday hours', 'Occupied site requiring evening or weekend shifts'],
          ['Safety integration', 'Single standalone exit button', 'Fire-alarm interlock across multiple escape zones'],
        ],
      },
      checklist: [
        'Count external entrances, internal offices and restricted rooms separately.',
        'Take quick photos of each door frame, lock edge and overhead ceiling type.',
        'Note whether the building has an existing fire alarm that must release magnetic locks.',
        'Estimate total staff, shift groups and visitor intercom desks.',
        'Check whether evening or weekend access is required for installation.',
      ],
      faqs: [
        { id: 'cost-per-door', question: 'Why do UK installers avoid fixed per-door prices online?', answer: 'Because cabling distance, door material, fire-alarm integration, working heights and lock type can easily double or halve installation labour between two seemingly similar doors.' },
        { id: 'cost-ongoing', question: 'Are there ongoing costs after installation?', answer: 'Standard networked systems such as Net2 run on local hardware without mandatory per-door monthly subscriptions; occasional budgets should simply allow for replacement fobs, batteries for wireless handles and any optional support/servicing agreement.' },
        { id: 'cost-quote', question: 'What helps speed up an accurate quote?', answer: 'Sending door counts, brief site photos and your building postcode gives engineers enough context to prepare realistic options before a site review.' },
      ],
      relatedLinks: [
        { label: 'Access Control & CCTV pillar', href: '/access-control' },
        { label: 'Paxton access control', href: '/paxton-access-control' },
        { label: 'Request a tailored quotation', href: '/contact?service=access-control' },
      ],
      officialReferences: [
        { label: 'Paxton Access — Net2 Overview', url: 'https://www.paxton-access.com/products/net2/' },
      ],
    },
  },
  {
    id: 'guide-paxton-options',
    slug: 'paxton-access-control-options-guide',
    entryType: 'guide',
    parentPillar: 'access-control',
    status: 'published',
    seo: {
      title: 'Paxton Access Control Options Guide | Net2 & PaxLock',
      description: 'Compare Paxton standalone access, Net2 networked controllers, PaxLock Pro wireless handles and entry panels to pick the right setup for UK premises.',
      indexable: true,
    },
    targetKeyword: 'paxton access control options',
    secondaryKeywords: ['paxton net2 vs standalone', 'paxlock pro vs net2', 'paxton door entry options'],
    data: {
      eyebrow: 'BUYER GUIDE · PAXTON SYSTEMS',
      heading: 'Choosing between Paxton standalone, Net2 and PaxLock Pro.',
      summary: 'A straightforward technical comparison of Paxton commercial access control options so UK facility managers can match the right hardware to each door without over-specifying.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 5,
      relatedServiceSlug: 'access-control',
      heroImagePath: '/images/access-control/premises-multi-entrance.webp',
      heroImageAlt: 'Commercial workplace doors configured with access control hardware',
      image: null,
      keyTakeaways: [
        'Standalone readers suit single isolated doors where central logging and instant lost-fob revocation are not needed.',
        'Networked Net2 is the workhorse choice for multi-door offices, warehouses and growing teams.',
        'PaxLock Pro brings internal doors into Net2 wirelessly when hardwiring is disruptive.',
        'Video door entry pairs naturally with Paxton readers on visitor-facing main entrances.',
      ],
      sections: [
        {
          heading: 'Standalone vs networked Net2',
          paragraphs: [
            'Standalone Paxton hardware operates independently at the door using enrolment cards to add or remove users. That simplicity works well for a single rear door or small storage room, but becomes tedious once you manage five or more doors or frequent staff changes.',
            'Networked Net2 links every door controller to central management software. Administrators add a user once, assign department permissions and time zones, view event histories and deactivate lost credentials across every door instantly.',
          ],
        },
        {
          heading: 'Where PaxLock Pro wireless handles excel',
          paragraphs: [
            'PaxLock Pro replaces the existing mechanical handle on compatible internal doors and communicates back to your Net2 system through a wireless bridge. It preserves interior wall finishes and cuts cabling labour where running conduit through finished corridors would be disruptive.',
          ],
        },
        {
          heading: 'Combining readers with door entry panels',
          paragraphs: [
            'Reception and delivery doors serve two audiences: staff who carry fobs and visitors who need to speak with reception. Pairing an external video or audio entry panel with proximity readers handles both smoothly on one tidy entrance layout.',
          ],
        },
      ],
      comparisonTable: {
        caption: 'Paxton commercial option comparison',
        headers: ['Feature', 'Standalone', 'Net2 Hardwired', 'PaxLock Pro Wireless'],
        rows: [
          ['Best door count', '1–2 simple doors', '2 to multi-site premises', 'Internal doors joining Net2'],
          ['Lost fob revocation', 'Manual per door', 'Instant across all doors', 'Instant via Net2 bridge'],
          ['Time schedules & audit logs', 'Limited / none', 'Full role & schedule logs', 'Full via Net2 software'],
          ['Door wiring impact', 'Local door wiring only', 'Full cable run to controller', 'Minimal door leaf fitting'],
        ],
      },
      checklist: [
        'Identify whether you need instant lost-fob cancellation across doors.',
        'List which internal doors require minimal wall disruption.',
        'Confirm whether any doors also need visitor video/audio calling.',
        'Check fire-escape release needs for every magnetic lock.',
      ],
      faqs: [
        { id: 'po-expand', question: 'Can we start small with Net2 and add more doors later?', answer: 'Yes. Net2 is modular—you can secure main entrances first and add extra hardwired doors or PaxLock Pro handles as your premises expand.' },
        { id: 'po-existing-net2', question: 'Do wireless handles work alongside existing hardwired Net2 doors?', answer: 'Yes, PaxLock Pro is designed to integrate directly into a Net2 system using Paxton wireless bridges so staff carry just one card or fob.' },
        { id: 'po-fobs', question: 'What credential types can be used?', answer: 'Proximity key fobs and access cards are standard across commercial Paxton sites; keypad PIN options are also available where preferred.' },
      ],
      relatedLinks: [
        { label: 'Paxton access control installation', href: '/paxton-access-control' },
        { label: 'Door entry systems', href: '/door-entry-systems' },
        { label: 'Access control cost factors', href: '/insights/commercial-access-control-cost-factors-uk' },
      ],
      officialReferences: [
        { label: 'Paxton Access — Net2 System Documentation', url: 'https://www.paxton-access.com/products/net2/' },
        { label: 'Paxton Access — PaxLock Pro', url: 'https://www.paxton-access.com/products/paxlock-pro/' },
      ],
    },
  },
  {
    id: 'guide-cctv-gdpr',
    slug: 'commercial-cctv-planning-uk-gdpr-guide',
    entryType: 'guide',
    parentPillar: 'access-control',
    status: 'published',
    seo: {
      title: 'Commercial CCTV Planning & UK GDPR Checklist',
      description: 'Plan commercial CCTV coverage, local NVR storage, camera placement, signage and retention principles in line with UK GDPR and ICO guidance.',
      indexable: true,
    },
    targetKeyword: 'commercial cctv planning uk',
    secondaryKeywords: ['business cctv gdpr checklist uk', 'ico cctv compliance business', 'cctv placement guide office warehouse'],
    data: {
      eyebrow: 'COMPLIANCE & PLANNING · CCTV',
      heading: 'Commercial CCTV planning and UK GDPR checklist.',
      summary: 'Good commercial CCTV combines sharp camera positioning and dependable PoE cabling with proportionate privacy practices. Use this checklist to plan your system responsibly before installation.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 5,
      relatedServiceSlug: 'access-control',
      heroImagePath: '/images/access-control/cctv-outdoor-perimeter.webp',
      heroImageAlt: 'Exterior commercial IP CCTV camera mounted on building facade',
      image: null,
      keyTakeaways: [
        'Define a specific security purpose for every camera before choosing mounting points.',
        'Avoid pointing cameras at neighbouring properties, public pavements beyond necessity or private staff spaces.',
        'Keep NVR playback restricted to named authorised users with unique strong passwords.',
        'Size storage around an agreed, documented retention period rather than recording indefinitely.',
      ],
      sections: [
        {
          heading: 'Camera placement and blind-spot planning',
          paragraphs: [
            'Prioritise practical choke points—main entrances, reception thresholds, loading doors, stairwells and vehicle gates—rather than scattering wide lenses indiscriminately. Check night-time glare from headlights, exterior floodlights and glass reflections.',
            'Where cameras mount indoors, avoid intrusive audio recording unless strictly justified and keep break rooms, toilets and changing areas completely excluded.',
          ],
        },
        {
          heading: 'UK GDPR & ICO practical essentials',
          paragraphs: [
            'Under UK GDPR and the Data Protection Act 2018, organisations capturing identifiable people on CCTV must act as responsible data controllers. That typically involves displaying clear signs naming who operates the cameras and why, registering or checking ICO data protection fee status, and setting a clear retention limit.',
            'Entity Technologies shares practical technical checklists (privacy masking, restricted user roles, encrypted remote apps and retention limits); for formal legal compliance decisions, businesses should consult the official ICO guidance or their data protection adviser.',
          ],
          bullets: [
            'Display clear, legible CCTV signage at site entrances and monitored zones.',
            'Document a lawful basis and realistic rolling retention period.',
            'Restrict live view and footage export to authorised managers with unique logins.',
            'Use privacy masking where a field of view unavoidably clips neighbouring windows or public roads.',
          ],
        },
        {
          heading: 'Cabling, NVR security and maintenance',
          paragraphs: [
            'Hardwired PoE Cat6 cabling keeps cameras online and recording locally even during broadband outages. Place NVR recorders inside a lockable, ventilated data cabinet and change all default administrator passwords immediately at commissioning.',
          ],
        },
      ],
      checklist: [
        'Document the specific security reason for each indoor and outdoor camera.',
        'Confirm camera angles avoid neighbouring private homes or sensitive staff spaces.',
        'Check whether the business needs to pay or update its annual ICO data protection fee.',
        'Order clear CCTV notice signage stating the controller name and contact route.',
        'Agree NVR hard-drive retention (e.g. rolling overwrite window) before installation.',
        'Assign named administrators and a simple footage-export log process.',
      ],
      faqs: [
        { id: 'gdpr-signage', question: 'Do commercial premises legally need CCTV warning signs?', answer: 'Yes—UK GDPR transparency rules expect clear, visible signage informing people that CCTV is operating, why it is used and who to contact regarding recorded data.' },
        { id: 'gdpr-audio', question: 'Should commercial CCTV record sound?', answer: 'In most workplaces, continuous audio recording is considered disproportionate and intrusive under ICO guidance unless there is a very specific, documented justification.' },
        { id: 'gdpr-ico-fee', question: 'Do small UK businesses have to register with the ICO for CCTV?', answer: 'Businesses processing CCTV footage of identifiable individuals are generally required to pay the ICO data protection fee unless an exemption applies; check the official ICO self-assessment tool.' },
      ],
      relatedLinks: [
        { label: 'Commercial CCTV installation', href: '/cctv-installation' },
        { label: 'Structured cabling', href: '/structured-cabling' },
        { label: 'Request a CCTV assessment', href: '/contact?service=access-control' },
      ],
      officialReferences: [
        { label: 'ICO — Video Surveillance (CCTV) Guidance', url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/cctv-and-video-surveillance/' },
        { label: 'GOV.UK — Data Protection Fee Self-Assessment', url: 'https://ico.org.uk/for-organisations/data-protection-fee/self-assessment/' },
      ],
    },
  },
  {
    id: 'guide-m365-checklist',
    slug: 'microsoft-365-email-sharepoint-migration-checklist',
    entryType: 'guide',
    parentPillar: 'cloud-solutions',
    status: 'published',
    seo: {
      title: 'Microsoft 365, Email & SharePoint Migration Checklist',
      description: 'Practical pre-migration, DNS cutover and post-go-live checklist for UK businesses moving email and shared files into Microsoft 365 and SharePoint.',
      indexable: true,
    },
    targetKeyword: 'microsoft 365 migration checklist',
    secondaryKeywords: ['business email migration checklist', 'sharepoint migration checklist uk', 'office 365 cutover checklist'],
    data: {
      eyebrow: 'TECHNICAL CHECKLIST · CLOUD',
      heading: 'Microsoft 365, email & SharePoint migration checklist.',
      summary: 'A clean migration depends on preparation long before DNS cutover weekend. Use this phased checklist to keep email delivery, shared files, identity security and staff onboarding under control.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 6,
      relatedServiceSlug: 'cloud-solutions',
      heroImagePath: '/images/cloud-solutions/photo-cap-microsoft-365.webp',
      heroImageAlt: 'Business users migrating email and shared documents to Microsoft 365',
      image: null,
      keyTakeaways: [
        'Inventory every domain, third-party sender (CRM, accounts, website forms) and shared mailbox before moving MX records.',
        'Archive redundant folders before moving data into SharePoint—never lift-and-shift broken permissions.',
        'Enforce SPF, DKIM, DMARC and MFA immediately so deliverability and security start on a strong footing.',
        'Communicate clear cutover instructions and mobile setup steps ahead of Monday morning.',
      ],
      sections: [
        {
          heading: 'Phase 1 — Discovery & data clean-up',
          paragraphs: [
            'Record every email address, alias, distribution list, shared mailbox and domain name in active use. Check mailbox sizes and locate local PST archives or IMAP-only contacts/calendars that need separate exports.',
            'For SharePoint, identify obsolete project archives and flag any deeply nested file paths exceeding sync limits before migration begins.',
          ],
        },
        {
          heading: 'Phase 2 — Tenant preparation & security baseline',
          paragraphs: [
            'Assign right-sized Microsoft 365 licences, create role-based Entra ID groups, configure a clean SharePoint site map and verify custom domains ahead of cutover. Lower DNS TTL values 24–48 hours before switching MX records so propagation happens swiftly.',
          ],
        },
        {
          heading: 'Phase 3 — Cutover, DNS & post-migration checks',
          paragraphs: [
            'Run a final delta mailbox sync after updating MX records, publish accurate SPF/DKIM/DMARC records, test inbound and outbound email to external providers, confirm MFA enrolment and verify SharePoint permissions with department leads.',
          ],
        },
      ],
      checklist: [
        'List all active user mailboxes, aliases, shared mailboxes and leaver accounts.',
        'Export legacy contacts and calendars where migrating from IMAP/webmail.',
        'Audit third-party mail senders (accounts packages, website forms, multifunction printers).',
        'Verify domain registrar access and lower DNS TTLs 24–48 hours pre-cutover.',
        'Design SharePoint department sites and role-based permission groups.',
        'Check and archive obsolete files before transferring active libraries.',
        'Configure MFA and remove unnecessary permanent Global Admin roles.',
        'Update SPF, enable DKIM signing and verify DMARC reporting records.',
        'Send staff clear Outlook, webmail and mobile re-setup notes.',
        'Run final delta sync and keep legacy mail read-only briefly as a fallback check.',
      ],
      faqs: [
        { id: 'chk-ttl', question: 'Why lower DNS TTL before switching email?', answer: 'Lower TTLs shorten the time other mail servers cache your old MX record, meaning incoming mail begins routing cleanly to Exchange Online much faster after cutover.' },
        { id: 'chk-printers', question: 'Why do office printers stop scanning-to-email after migration?', answer: 'Many multifunction printers authenticate using legacy SMTP settings that stop working once Microsoft 365 blocks basic auth. Identifying them in discovery prevents surprise disruptions.' },
        { id: 'chk-backup', question: 'Should we review cloud backup alongside Microsoft 365?', answer: 'Yes. Microsoft maintains platform availability, while independent backup solutions protect against accidental deletion, ransomware or long-term retention requirements.' },
      ],
      relatedLinks: [
        { label: 'Microsoft 365 migration service', href: '/microsoft-365-migration' },
        { label: 'SharePoint implementation', href: '/sharepoint-implementation' },
        { label: 'Identity management', href: '/identity-management' },
      ],
      officialReferences: [
        { label: 'Microsoft Learn — Microsoft 365 Migration Guidance', url: 'https://learn.microsoft.com/en-us/microsoft-365/enterprise/microsoft-365-migration' },
      ],
    },
  },
  {
    id: 'guide-cabling-wifi',
    slug: 'office-structured-cabling-and-wifi-planning-guide',
    entryType: 'guide',
    parentPillar: 'it-infrastructure',
    status: 'published',
    seo: {
      title: 'Office Structured Cabling & Wi-Fi Planning Guide UK',
      description: 'Plan Cat6/Cat6A outlets, PoE switch budgets, data cabinets and commercial Wi-Fi access point placement cleanly for UK office fit-outs and upgrades.',
      indexable: true,
    },
    targetKeyword: 'office structured cabling and wifi planning',
    secondaryKeywords: ['how to plan office wifi', 'structured cabling checklist uk', 'office fit out network planning'],
    data: {
      eyebrow: 'PLANNING GUIDE · INFRASTRUCTURE',
      heading: 'Office structured cabling & commercial Wi-Fi planning guide.',
      summary: 'Coordinating desks, data cabinets, Wi-Fi access points, CCTV and interactive displays on one floor plan saves costly rework later in an office fit-out or refurbishment.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 5,
      relatedServiceSlug: 'it-infrastructure',
      heroImagePath: '/images/it-infrastructure/photo-infra-hero.webp',
      heroImageAlt: 'Neatly patched office network cabinet supporting structured cabling and commercial Wi-Fi',
      image: null,
      keyTakeaways: [
        'Always include spare data points and PoE switch capacity for future growth, cameras and displays.',
        'Hardwire high-bandwidth static devices—screens, printers, CCTV and access points—so Wi-Fi stays clear for mobile staff.',
        'Allow ventilated rack space and dedicated power near the central cabinet early in refurbishment design.',
        'Label every outlet and patch port consistently during installation, not as an afterthought.',
      ],
      sections: [
        {
          heading: 'Step 1 — Count wired endpoints realistically',
          paragraphs: [
            'Walk every room and tally desks (typically dual outlets for flexibility), network printers, IP CCTV cameras, door controllers, interactive meeting-room screens and ceiling Wi-Fi access points. Adding modest spare capacity avoids opening ceiling grids again twelve months later.',
          ],
        },
        {
          heading: 'Step 2 — Place commercial Wi-Fi around real walls',
          paragraphs: [
            'Brick partitions, glass coatings, steel columns and racking absorb wireless signals unevenly. Plan ceiling-mounted PoE access points for balanced coverage across open zones, boardrooms and far corners rather than tucking one router inside the server cupboard.',
          ],
        },
        {
          heading: 'Step 3 — Size the cabinet and PoE switching',
          paragraphs: [
            'Modern offices power access points, cameras, desk phones and certain entry panels directly over Cat6 Ethernet (PoE). Check both port count and total wattage budget, and allow room in the cabinet for clean patch-lead routing and airflow.',
          ],
        },
      ],
      checklist: [
        'Mark desk clusters, meeting rooms, reception and storage zones on one floor plan.',
        'Include wired drops for interactive displays, CCTV cameras and door controllers.',
        'Choose Cat6 vs Cat6A based on expected bandwidth and fit-out lifespan.',
        'Confirm ventilated data-cabinet location away from damp or locked-off risers.',
        'Calculate PoE port count and wattage headroom across all connected hardware.',
        'Separate staff, guest Wi-Fi, IoT and security devices via logical VLANs.',
        'Confirm full port labelling and test log delivery at handover.',
      ],
      faqs: [
        { id: 'cw-dual', question: 'Should desks get single or dual data outlets?', answer: 'Dual outlets cost modestly more in materials during first fix while avoiding desk-side mini switches later—ideal when a desk needs a PC plus a VoIP phone or spare diagnostic port.' },
        { id: 'cw-first-fix', question: 'When should cabling happen during an office fit-out?', answer: 'During first fix—after stud walls are framed and before plasterboarding, ceilings and final decoration—so cables stay concealed and containment remains tidy.' },
        { id: 'cw-vlan', question: 'Why put CCTV and guest Wi-Fi on separate VLANs?', answer: 'Logical separation prevents guests or exposed external camera cabling from reaching core internal business devices and file systems.' },
      ],
      relatedLinks: [
        { label: 'Structured cabling service', href: '/structured-cabling' },
        { label: 'Business Wi-Fi installation', href: '/business-wifi-installation' },
        { label: 'Interactive screens', href: '/interactive-screens' },
      ],
      officialReferences: [
        { label: 'TIA — Structured Cabling Standards', url: 'https://tiaonline.org/standards/' },
      ],
    },
  },
  // Draft guide — saved ready for publication after review.
  {
    id: 'guide-draft-credentials',
    slug: 'choosing-key-fobs-cards-and-mobile-credentials',
    entryType: 'guide',
    parentPillar: 'access-control',
    status: 'draft',
    seo: {
      title: 'Key Fobs, Access Cards vs Mobile Credentials Guide',
      description: 'Draft comparison guide helping UK commercial teams weigh proximity key fobs, printed ID cards and mobile phone credentials for access control.',
      indexable: true,
    },
    targetKeyword: 'key fobs vs access cards vs mobile credentials',
    secondaryKeywords: ['commercial access credentials uk', 'proximity fobs vs cards'],
    data: {
      eyebrow: 'DRAFT GUIDE · CREDENTIALS',
      heading: 'Choosing between key fobs, access cards and mobile credentials.',
      summary: 'Draft comparison article saved in CMS for review prior to publishing.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 4,
      relatedServiceSlug: 'access-control',
      heroImagePath: '/images/access-control/access-cctv-hero.webp',
      heroImageAlt: 'Proximity reader supporting commercial key fobs and cards',
      image: null,
      keyTakeaways: [
        'Proximity key fobs are durable, compact and ideal for everyday keyring use.',
        'ISO access cards double neatly as printed staff photo ID badges.',
        'Mobile credentials reduce plastic issuing overhead where compatible readers are installed.',
      ],
      sections: [
        { heading: 'Key fobs', paragraphs: ['Compact and resilient for warehouses, trades and multi-door offices where staff already carry keys.'] },
        { heading: 'Access cards', paragraphs: ['Suited to corporate receptions and regulated workplaces wanting visible photo ID badges paired with door control.'] },
        { heading: 'Mobile credentials', paragraphs: ['Supported on compatible modern readers for teams comfortable unlocking doors using smartphone apps or wallets.'] },
      ],
      faqs: [
        { id: 'cred-mix', question: 'Can one building mix cards and fobs?', answer: 'Yes, compatible Paxton Net2 readers accept both matching cards and fobs across the same user database.' },
        { id: 'cred-lost', question: 'Which is easiest to replace?', answer: 'Networked tokens can be revoked immediately in software regardless of format.' },
        { id: 'cred-cost', question: 'Are mobile credentials always cheaper?', answer: 'Reader compatibility and platform licensing vary, so compare total hardware and recurring costs during specification.' },
      ],
      relatedLinks: [
        { label: 'Paxton access control', href: '/paxton-access-control' },
        { label: 'Access Control pillar', href: '/access-control' },
      ],
      officialReferences: [
        { label: 'Paxton Access — Access Credentials Overview', url: 'https://www.paxton-access.com/products/net2/' },
      ],
    },
  },
  {
    id: 'guide-draft-displays',
    slug: 'interactive-displays-meeting-rooms-vs-classrooms',
    entryType: 'guide',
    parentPillar: 'it-infrastructure',
    status: 'draft',
    seo: {
      title: 'Interactive Displays: Meeting Rooms vs Classrooms',
      description: 'Draft planning guide comparing mounting height, cabling, connectivity and usage factors for corporate meeting rooms versus UK classrooms.',
      indexable: true,
    },
    targetKeyword: 'interactive displays meeting rooms vs classrooms',
    secondaryKeywords: ['interactive screen height guide uk', 'classroom interactive display installation'],
    data: {
      eyebrow: 'DRAFT GUIDE · DISPLAYS',
      heading: 'Interactive displays for meeting rooms vs classrooms.',
      summary: 'Draft comparison saved in CMS for client review prior to publication.',
      authorName: 'Entity Technologies Ltd',
      readingMinutes: 4,
      relatedServiceSlug: 'it-infrastructure',
      heroImagePath: '/images/it-infrastructure/photo-infra-final-cta.webp',
      heroImageAlt: 'Meeting room interactive display planning',
      image: null,
      keyTakeaways: [
        'Mounting height differs between seated boardroom viewing and standing classroom annotation.',
        'Wall strength verification is essential before hanging large commercial touchscreens.',
        'Wired Ethernet keeps interactive panels reliable during wireless casting sessions.',
      ],
      sections: [
        { heading: 'Meeting rooms & boardrooms', paragraphs: ['Prioritise table sightlines, hybrid video-call camera placement and tidy concealed HDMI/USB-C connectivity.'] },
        { heading: 'Classrooms & training rooms', paragraphs: ['Prioritise safe accessible reach, glare control near windows and durable commercial mounts rated for daily touch use.'] },
        { heading: 'Connectivity & cabling', paragraphs: ['Combine power, HDMI, USB touch and Cat6 Ethernet behind the display for clean day-to-day operation.'] },
      ],
      faqs: [
        { id: 'disp-size', question: 'What display size fits typical meeting rooms?', answer: 'Room depth and seating distance govern ideal screen size—check legibility from the furthest chair before ordering.' },
        { id: 'disp-wall', question: 'Do plasterboard walls need reinforcement?', answer: 'Yes—never hang heavy interactive displays on drywall anchors alone.' },
        { id: 'disp-wifi', question: 'Should we hardwire interactive screens?', answer: 'Yes, wired Ethernet improves reliability and keeps Wi-Fi free for presenters.' },
      ],
      relatedLinks: [
        { label: 'Interactive screen installation', href: '/interactive-screens' },
        { label: 'Structured cabling', href: '/structured-cabling' },
      ],
      officialReferences: [
        { label: 'HSE — Safe Mounting & Manual Handling Guidance', url: 'https://www.hse.gov.uk/msd/manual-handling/index.htm' },
      ],
    },
  },
];

export const CASE_STUDY_TEMPLATE_SEED: Phase02EntrySeed<CaseStudyEntryData> = {
  id: 'cs-draft-template',
  slug: 'template-commercial-access-and-network-installation',
  entryType: 'case_study',
  parentPillar: 'access-control',
  status: 'draft',
  seo: {
    title: '[TEMPLATE] Commercial Access & Network Case Study',
    description: 'Unpublished CMS case study template ready for genuine approved project details, real photos and client-verified outcomes.',
    indexable: true,
  },
  targetKeyword: 'commercial access control case study uk',
  secondaryKeywords: ['paxton installation case study'],
  data: {
    eyebrow: 'DRAFT TEMPLATE — DO NOT PUBLISH WITHOUT REAL PROJECT FACTS',
    heading: 'Replace with verified project title (e.g. Multi-door Paxton & Wi-Fi fit-out).',
    clientSector: 'Replace with verified sector (e.g. Commercial Office / Warehouse)',
    locationArea: 'Replace with approved region only (no confidential client address)',
    summary: 'Template placeholder awaiting a real completed installation, approved photography and written client permission.',
    challenge: 'Describe the genuine operational issue the client faced before contacting Entity Technologies Ltd (no invented metrics or fictional stories).',
    solution: 'Outline the actual hardware, cabling, cloud configuration and installation steps delivered.',
    installedSystems: ['Replace with actual installed systems'],
    outcomes: ['Replace with real, client-approved qualitative or factual outcomes'],
    images: [],
    relatedLinks: [
      { label: 'Access Control & CCTV', href: '/access-control' },
      { label: 'IT Infrastructure', href: '/it-infrastructure' },
    ],
  },
};
