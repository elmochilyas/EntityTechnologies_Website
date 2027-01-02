import { z } from 'zod';

export const plainText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`)
    .refine((value) => !/<[^>]*>|javascript\s*:/i.test(value), `${label} must be plain text`);

const optionalPlainText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .refine((value) => !/<[^>]*>|javascript\s*:/i.test(value), `${label} must be plain text`);

const stableId = (label: string) => plainText(label, 60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${label} must be a stable kebab-case identifier`);

export const pageSlugSchema = z.enum(['home', 'access-control', 'cloud-solutions', 'it-infrastructure', 'education', 'contact']);
export type PageSlug = z.infer<typeof pageSlugSchema>;

export const serviceSlugSchema = z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']);
export type ServiceSlug = z.infer<typeof serviceSlugSchema>;

export const capabilitySlugSchema = z.enum([
  'door-entry-systems',
  'magnetic-locks',
  'access-cards-and-fobs',
  'readers-and-controllers',
  'wireless-door-handles',
  'entry-panels-and-monitors',
  'microsoft-365',
  'cloud-migrations',
  'business-email',
  'sharepoint',
  'identity-management',
  'cloud-support',
  'networking',
  'wifi',
  'structured-cabling',
  'interactive-screens',
  'cctv',
]);
export type CapabilitySlug = z.infer<typeof capabilitySlugSchema>;

export const enquiryTypeSchema = z.enum(['new-installation', 'upgrade', 'consultation', 'support', 'other']);
export type EnquiryType = z.infer<typeof enquiryTypeSchema>;

export const offerSlugSchema = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);

export const heroSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  headingPrefix: plainText('Heading prefix', 60).optional(),
  lines: z.array(plainText('Headline line', 60)).length(3, 'Exactly three headline lines are required'),
  description: plainText('Description', 600),
  primaryCtaLabel: plainText('Primary CTA label', 40),
  secondaryCtaLabel: plainText('Secondary CTA label', 40),
}).strict();
export type HeroContent = z.infer<typeof heroSchema>;

export const serviceHeroSchema = z.object({
  breadcrumbLabel: plainText('Breadcrumb label', 60).optional(),
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  description: plainText('Description', 600),
  primaryCtaLabel: plainText('Primary CTA label', 40),
  secondaryCtaLabel: plainText('Secondary CTA label', 40),
  image: z.object({
    mediaId: z.string().uuid(),
    altOverride: z.string().trim().max(200).optional(),
    decorative: z.boolean().default(false),
  }).strict().nullable(),
}).strict();
export type ServiceHeroContent = z.infer<typeof serviceHeroSchema>;

export const seoSchema = z.object({
  title: plainText('SEO title', 160),
  description: plainText('SEO description', 320),
  shareImageId: z.string().uuid().optional(),
  indexable: z.boolean(),
}).strict();
export type SeoMetadata = z.infer<typeof seoSchema>;

export const imageRefSchema = z.object({
  mediaId: z.string().uuid(),
  altOverride: z.string().trim().max(200).optional(),
  decorative: z.boolean().default(false),
}).strict();
export const nullableImageRefSchema = imageRefSchema.nullable();
export type ImageReference = z.infer<typeof imageRefSchema>;

const iconNameSchema = z.enum(['door-open', 'cloud', 'mail', 'network', 'cable', 'wifi', 'camera', 'key-round', 'shield-check', 'layers', 'settings-2', 'life-buoy']);
export type ContentIconName = z.infer<typeof iconNameSchema>;

const capabilityItemSchema = z.object({
  id: stableId('Capability id'),
  label: plainText('Capability label', 60),
  icon: iconNameSchema,
}).strict();

const attributeSchema = z.object({
  id: stableId('Attribute id'),
  label: plainText('Attribute label', 60),
  description: plainText('Attribute description', 180),
}).strict();

const serviceCardSchema = z.object({
  id: serviceSlugSchema,
  label: plainText('Service label', 60),
  benefit: plainText('Service benefit', 140),
  description: plainText('Service description', 300),
  visualLabel: plainText('Service visual label', 80),
  image: nullableImageRefSchema,
  ctaLabel: plainText('Service CTA label', 40),
}).strict();

const commitmentSchema = z.object({
  id: stableId('Commitment id'),
  label: plainText('Commitment label', 80),
  description: plainText('Commitment description', 180),
}).strict();

const counterSchema = z.object({
  id: stableId('Counter id'),
  value: z.string().trim().regex(/^\d{2}$/, 'Counter value must contain two digits'),
  label: plainText('Counter label', 80),
  description: plainText('Counter description', 160),
}).strict();

const timelineStageSchema = z.object({
  id: stableId('Stage id'),
  number: z.string().trim().regex(/^0[1-9]$/, 'Stage number must be between 01 and 09'),
  title: plainText('Stage title', 60),
  description: plainText('Stage description', 240),
}).strict();

const galleryItemSchema = z.object({
  id: stableId('Gallery item id'),
  label: plainText('Gallery label', 80),
  caption: plainText('Gallery caption', 180),
  image: imageRefSchema,
}).strict();

const faqItemSchema = z.object({
  id: stableId('FAQ id'),
  question: plainText('FAQ question', 180),
  answer: plainText('FAQ answer', 1000),
}).strict();

export const homeCapabilitiesSchema = z.object({ items: z.array(capabilityItemSchema).length(8) }).strict();
export type HomeCapabilitiesContent = z.infer<typeof homeCapabilitiesSchema>;

const homeFeaturedItemSchema = z.object({
  id: z.enum(['access-control', 'cctv', 'interactive-screens']),
  title: plainText('Featured title', 80),
  description: plainText('Featured description', 300),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const homeFeaturedSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z
    .array(homeFeaturedItemSchema)
    .length(3)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 3,
      'Access Control, CCTV and Interactive Screens must each appear once',
    ),
}).strict();
export type HomeFeaturedContent = z.infer<typeof homeFeaturedSchema>;

export const homeFeaturedDefaults: HomeFeaturedContent = {
  eyebrow: 'PRIORITY SOLUTIONS',
  heading: 'Security and workplace installations built around your premises.',
  intro: 'Our core installation services bring physical security and modern display technology together under one reliable partner.',
  items: [
    {
      id: 'access-control',
      title: 'Paxton Access Control',
      description: 'Control who enters doors, offices and restricted areas with professionally installed Paxton readers, controllers, handles and credentials.',
      image: null,
      ctaLabel: 'Explore access control',
    },
    {
      id: 'cctv',
      title: 'CCTV Installation',
      description: 'Improve visibility across entrances, working areas and external spaces with indoor and outdoor CCTV coverage designed around your site.',
      image: null,
      ctaLabel: 'Explore CCTV installation',
    },
    {
      id: 'interactive-screens',
      title: 'Interactive Screens',
      description: 'Equip meeting rooms, boardrooms and classrooms with wall-mounted interactive displays installed cleanly with concealed cabling.',
      image: null,
      ctaLabel: 'Explore interactive screens',
    },
  ],
};

export const homeAboutSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  paragraphs: z.array(plainText('Paragraph', 600)).min(1).max(2),
  attributes: z.array(attributeSchema).length(3),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();
export type HomeAboutContent = z.infer<typeof homeAboutSchema>;

export const homeServicesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(serviceCardSchema).length(3),
}).strict();
export type HomeServicesContent = z.infer<typeof homeServicesSchema>;

export const offerHeaderSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  emptyState: plainText('Empty state', 300),
  emptyStateCtaLabel: plainText('Empty state CTA label', 40),
  image: nullableImageRefSchema.optional(),
}).strict();
export type OfferHeaderContent = z.infer<typeof offerHeaderSchema>;

export const homeWhySchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  counters: z.array(counterSchema).max(3).default([]),
  commitments: z.array(commitmentSchema).min(3).max(5),
}).strict();
export type HomeWhyContent = z.infer<typeof homeWhySchema>;

export const timelineSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  stages: z.array(timelineStageSchema).length(4),
}).strict();
export type TimelineContent = z.infer<typeof timelineSchema>;

export const shortTimelineSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  stages: z.array(timelineStageSchema).length(3),
}).strict();
export type ShortTimelineContent = z.infer<typeof shortTimelineSchema>;

const disabledOptionalSchema = z.object({ enabled: z.literal(false) }).strict();

export const industriesSchema = z.union([
  disabledOptionalSchema,
  z.object({
    enabled: z.literal(true),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    items: z.array(galleryItemSchema).length(4),
  }).strict(),
]);
export type IndustriesContent = z.infer<typeof industriesSchema>;

export const finalCtaSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  description: plainText('Description', 600),
  primaryCtaLabel: plainText('Primary CTA label', 40),
  secondaryCtaLabel: plainText('Secondary CTA label', 40),
  image: nullableImageRefSchema.optional(),
}).strict();
export type FinalCtaContent = z.infer<typeof finalCtaSchema>;

const accessBenefitItemSchema = z.object({
  id: stableId('Benefit id'),
  label: plainText('Benefit label', 60),
  description: plainText('Benefit description', 180).optional(),
  icon: iconNameSchema,
}).strict();

export const accessBenefitsSchema = z.object({ items: z.array(accessBenefitItemSchema).length(4) }).strict();
export type AccessBenefitsContent = z.infer<typeof accessBenefitsSchema>;

const accessSolutionFeatureSchema = z.object({
  id: z.enum(['access-control', 'cctv']),
  title: plainText('Solution title', 80),
  description: plainText('Solution description', 300),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const accessSolutionsSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  items: z
    .array(accessSolutionFeatureSchema)
    .length(2)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 2,
      'Both access-control and cctv solutions must be present',
    ),
}).strict();
export type AccessSolutionsContent = z.infer<typeof accessSolutionsSchema>;

export const accessSolutionsDefaults: AccessSolutionsContent = {
  eyebrow: 'OUR SECURITY SOLUTIONS',
  heading: 'Protect your premises from every angle.',
  items: [
    {
      id: 'access-control',
      title: 'Access Control',
      description: 'Manage who enters your building with Paxton access control systems, from individual doors to multiple entrances.',
      image: null,
      ctaLabel: 'Explore access control',
    },
    {
      id: 'cctv',
      title: 'CCTV Installation',
      description: 'Monitor entrances, working areas and external spaces with CCTV coverage designed around your premises.',
      image: null,
      ctaLabel: 'Discuss CCTV installation',
    },
  ],
};

export const accessIntroductionSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  paragraphs: z.array(plainText('Paragraph', 600)).min(1).max(2),
  bullets: z.array(plainText('Introduction point', 160)).min(3).max(5),
  image: nullableImageRefSchema,
  restrictedImage: nullableImageRefSchema.optional(),
  multiEntranceImage: nullableImageRefSchema.optional(),
  ctaLabel: plainText('CTA label', 40),
}).strict();
export type AccessIntroductionContent = z.infer<typeof accessIntroductionSchema>;

const accessCapabilitySchema = z.object({
  id: stableId('Capability id'),
  title: plainText('Capability title', 100),
  description: plainText('Capability description', 300),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const accessCapabilitiesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(accessCapabilitySchema).min(4).max(6),
}).strict();
export type AccessCapabilitiesContent = z.infer<typeof accessCapabilitiesSchema>;

const accessCctvItemSchema = z.object({
  id: z.enum(['indoor-monitoring', 'outdoor-perimeter', 'recording-viewing']),
  title: plainText('CCTV pillar title', 80),
  description: plainText('CCTV pillar description', 300),
  image: nullableImageRefSchema,
}).strict();

export const accessCctvSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z
    .array(accessCctvItemSchema)
    .length(3)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 3,
      'Indoor, outdoor and recording CCTV pillars must each appear once',
    ),
  bullets: z.array(plainText('CCTV detail', 180)).min(3).max(5),
  ctaLabel: plainText('CTA label', 40),
  ctaSupport: optionalPlainText('CCTV CTA support', 180).optional(),
}).strict();
export type AccessCctvContent = z.infer<typeof accessCctvSchema>;

export const accessCctvDefaults: AccessCctvContent = {
  eyebrow: 'CCTV INSTALLATION',
  heading: 'Protect the spaces that matter.',
  intro: 'CCTV works alongside access control to give you dependable visibility over key areas. We plan camera positions, cabling and recording around your building layout.',
  items: [
    {
      id: 'indoor-monitoring',
      title: 'Indoor monitoring',
      description: 'Discrete ceiling and wall-mounted cameras positioned to monitor reception desks, corridors, shared areas and internal access points.',
      image: null,
    },
    {
      id: 'outdoor-perimeter',
      title: 'Outdoor perimeter coverage',
      description: 'Weather-ready exterior camera placements covering main entrances, walkways, loading areas and building boundaries.',
      image: null,
    },
    {
      id: 'recording-viewing',
      title: 'Recording and viewing',
      description: 'Local recording and practical viewing arrangements configured around the people authorised to review footage when needed.',
      image: null,
    },
  ],
  bullets: [
    'Site assessment — Identify coverage requirements and blind spots.',
    'Clean integration — Coordinate cameras and structured cabling.',
    'Reliable coverage — Plan camera positions around actual needs.',
    'Practical monitoring — Configure recording and authorised viewing.',
  ],
  ctaLabel: 'Discuss CCTV installation',
  ctaSupport: 'Tell us about your premises and we will plan clear, practical CCTV coverage.',
};

const systemStageSchema = z.object({
  id: stableId('System stage id'),
  title: plainText('Stage title', 100),
  description: plainText('Stage description', 300),
}).strict();

export const accessSystemSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  stages: z.array(systemStageSchema).length(4),
}).strict();
export type AccessSystemContent = z.infer<typeof accessSystemSchema>;

export const environmentsSchema = z.union([
  disabledOptionalSchema,
  z.object({
    enabled: z.literal(true),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    items: z.array(galleryItemSchema).length(4),
  }).strict(),
]);
export type EnvironmentsContent = z.infer<typeof environmentsSchema>;

export const commitmentsSchema = z.union([
  disabledOptionalSchema,
  z.object({
    enabled: z.literal(true),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    items: z.array(commitmentSchema).length(5),
  }).strict(),
]);
export type CommitmentsContent = z.infer<typeof commitmentsSchema>;

export const serviceCommitmentsSchema = z.union([
  disabledOptionalSchema,
  z.object({
    enabled: z.literal(true),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    intro: plainText('Introduction', 600),
    items: z.array(commitmentSchema).length(4),
  }).strict(),
]);
export type ServiceCommitmentsContent = z.infer<typeof serviceCommitmentsSchema>;

export const faqSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(faqItemSchema).min(1).max(10),
}).strict();
export type FaqContent = z.infer<typeof faqSchema>;

const serviceIntroductionBaseSchema = {
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  paragraphs: z.array(plainText('Paragraph', 600)).min(1).max(2),
  bullets: z.array(plainText('Introduction point', 160)).min(2).max(5),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
};

export const serviceIntroductionSchema = z.object(serviceIntroductionBaseSchema).strict();
export type ServiceIntroductionContent = z.infer<typeof serviceIntroductionSchema>;

const cloudCapabilitySchema = z.object({
  id: z.enum(['microsoft-365', 'cloud-migrations', 'business-email', 'sharepoint', 'identity-management', 'cloud-support']),
  label: plainText('Capability label', 80),
  benefit: plainText('Capability benefit', 160),
  description: plainText('Capability description', 360),
  image: nullableImageRefSchema.optional(),
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const cloudCapabilitiesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(cloudCapabilitySchema).min(5).max(6),
}).strict();
export type CloudCapabilitiesContent = z.infer<typeof cloudCapabilitiesSchema>;

const ecosystemNodeSchema = z.object({
  id: z.enum(['users', 'devices', 'microsoft-365', 'business-email', 'sharepoint', 'identity-management', 'cloud-environment']),
  label: plainText('Ecosystem label', 80),
  description: plainText('Ecosystem description', 220),
}).strict();

export const ecosystemSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(ecosystemNodeSchema).length(7),
}).strict();
export type EcosystemContent = z.infer<typeof ecosystemSchema>;

const infrastructureCapabilitySchema = z.object({
  id: z.enum(['networking', 'wifi', 'structured-cabling', 'cctv']),
  label: plainText('Capability label', 80),
  title: plainText('Capability title', 140),
  description: plainText('Capability description', 360),
  image: nullableImageRefSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const infrastructureCapabilitiesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(infrastructureCapabilitySchema).length(4),
}).strict();
export type InfrastructureCapabilitiesContent = z.infer<typeof infrastructureCapabilitiesSchema>;

const screenEnvironmentSchema = z.object({
  id: z.enum(['meeting-rooms', 'classrooms']),
  title: plainText('Environment title', 80),
  description: plainText('Environment description', 300),
  image: nullableImageRefSchema,
}).strict();

export const infrastructureScreensSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  heroImage: nullableImageRefSchema,
  environments: z
    .array(screenEnvironmentSchema)
    .length(2)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 2,
      'Meeting rooms and classrooms must each appear once',
    ),
  bullets: z.array(plainText('Screen installation detail', 180)).min(3).max(5),
  ctaLabel: plainText('CTA label', 40),
}).strict();
export type InfrastructureScreensContent = z.infer<typeof infrastructureScreensSchema>;

export const infrastructureScreensDefaults: InfrastructureScreensContent = {
  eyebrow: 'INTERACTIVE SCREENS',
  heading: 'Interactive displays installed cleanly for collaboration.',
  intro: 'From corporate boardrooms to teaching spaces, we install wall-mounted interactive screens with dependable connectivity, tidy power and concealed cabling.',
  heroImage: null,
  environments: [
    {
      id: 'meeting-rooms',
      title: 'Meeting rooms and boardrooms',
      description: 'Present, annotate and share content clearly on large-format displays integrated neatly into your meeting spaces.',
      image: null,
    },
    {
      id: 'classrooms',
      title: 'Classrooms and training spaces',
      description: 'Responsive touchscreens mounted at the right height for group learning, everyday teaching and reliable classroom use.',
      image: null,
    },
  ],
  bullets: [
    'Secure wall mounting assessed for your room layout, viewing angles and wall construction.',
    'Concealed power, HDMI, USB touch and network cabling back to your core infrastructure.',
    'Paired with reliable business Wi-Fi and wired switching for smooth screen sharing.',
    'Practical handover so staff can start using displays confidently from day one.',
  ],
  ctaLabel: 'Discuss interactive screens',
};

const floorplanItemSchema = z.object({
  id: z.enum(['reception', 'workspaces', 'meeting-room', 'equipment-room', 'devices', 'network-cabinet', 'wireless', 'cctv']),
  title: plainText('Floor plan item title', 100),
  description: plainText('Floor plan item description', 240),
}).strict();

export const floorplanSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(floorplanItemSchema).length(8),
}).strict();
export type FloorplanContent = z.infer<typeof floorplanSchema>;

export const qualitySchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  image: nullableImageRefSchema,
  items: z.array(commitmentSchema).length(4),
}).strict();
export type QualityContent = z.infer<typeof qualitySchema>;

const scenarioSchema = z.object({
  id: z.enum(['new-installation', 'upgrade']),
  label: plainText('Scenario label', 80),
  heading: plainText('Scenario heading', 140),
  description: plainText('Scenario description', 360),
  bullets: z.array(plainText('Scenario point', 140)).min(3).max(6),
  image: nullableImageRefSchema.optional(),
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const scenariosSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(scenarioSchema).length(2),
}).strict();
export type ScenariosContent = z.infer<typeof scenariosSchema>;

export const contactHeroSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  description: plainText('Description', 600),
}).strict();
export type ContactHeroContent = z.infer<typeof contactHeroSchema>;

export const contactEnquirySchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  directPanelEyebrow: plainText('Direct panel eyebrow', 60),
  directPanelHeading: plainText('Direct panel heading', 120),
  directPanelDescription: plainText('Direct panel description', 600),
  unavailableMessage: plainText('Unavailable submission message', 300),
}).strict();
export type ContactEnquiryContent = z.infer<typeof contactEnquirySchema>;

const contactServiceLinkSchema = z.object({
  id: serviceSlugSchema,
  label: plainText('Service label', 80),
  description: plainText('Service description', 240),
}).strict();

export const contactServicesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(contactServiceLinkSchema).length(3),
}).strict();
export type ContactServicesContent = z.infer<typeof contactServicesSchema>;

export const locationSchema = z.union([
  disabledOptionalSchema,
  z.object({
    enabled: z.literal(true),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    description: plainText('Description', 600),
    serviceAreas: z.array(plainText('Service area', 120)).min(1).max(12),
  }).strict(),
]);
export type LocationContent = z.infer<typeof locationSchema>;

const approvedSocialHosts = new Set(['linkedin.com', 'www.linkedin.com', 'facebook.com', 'www.facebook.com', 'instagram.com', 'www.instagram.com', 'youtube.com', 'www.youtube.com', 'x.com', 'www.x.com', 'twitter.com', 'www.twitter.com']);
const socialUrlSchema = z.string().trim().url().refine((value) => { try { const url = new URL(value); return url.protocol === 'https:' && approvedSocialHosts.has(url.hostname.toLowerCase()); } catch { return false; } }, 'Use an approved HTTPS social host');

export const companySettingsSchema = z.object({
  displayName: plainText('Company display name', 120),
  description: plainText('Company description', 600).optional(),
  publicEmail: z.string().trim().email().max(254).optional(),
  publicPhone: z.string().trim().max(40).optional(),
  serviceAreas: z.array(plainText('Service area', 120)).max(12).optional(),
  openingHours: z.array(plainText('Opening hours', 160)).max(7).optional(),
  address: z.object({
    lines: z.array(plainText('Address line', 120)).min(1).max(5),
  }).strict().optional(),
  socialLinks: z.array(z.object({
    label: plainText('Social link label', 40),
    url: socialUrlSchema,
  }).strict()).max(6).optional(),
}).strict();
export type CompanySettings = z.infer<typeof companySettingsSchema>;

export const enquiryServicesSchema = z.array(z.union([serviceSlugSchema, z.literal('unsure')])).min(1).max(3).superRefine((values, ctx) => {
  const unsure = values.includes('unsure');
  const actualServices = values.filter((value): value is ServiceSlug => value !== 'unsure');
  if (unsure && actualServices.length > 0) ctx.addIssue({ code: 'custom', message: 'Choose unsure or one or more services, not both' });
  if (new Set(actualServices).size !== actualServices.length) ctx.addIssue({ code: 'custom', message: 'Services must be unique' });
});

export const educationHeroSchema = z.object({
  breadcrumbLabel: plainText('Breadcrumb label', 60).optional(),
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  supportingHeadline: plainText('Supporting headline', 160),
  description: plainText('Description', 600),
  primaryCtaLabel: plainText('Primary CTA label', 40),
  secondaryCtaLabel: plainText('Secondary CTA label', 40),
  image: nullableImageRefSchema,
}).strict();
export type EducationHeroContent = z.infer<typeof educationHeroSchema>;

const educationAudienceIdSchema = z.enum(['schools', 'academies', 'multi-academy-trusts', 'central-trust-teams']);
const educationAudienceItemSchema = z.object({
  id: educationAudienceIdSchema,
  title: plainText('Audience title', 80),
  description: plainText('Audience description', 300),
  image: nullableImageRefSchema,
}).strict();

export const educationAudiencesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z
    .array(educationAudienceItemSchema)
    .length(4)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 4,
      'Each education audience category must appear exactly once',
    ),
}).strict();
export type EducationAudiencesContent = z.infer<typeof educationAudiencesSchema>;

const educationServiceIdSchema = z.enum([
  'it-infrastructure-upgrades',
  'wifi-design-installation',
  'cctv-access-control',
  'microsoft-365-cloud-migrations',
  'structured-cabling',
  'infrastructure-modernisation',
  'ongoing-support',
]);
const educationServiceItemSchema = z.object({
  id: educationServiceIdSchema,
  title: plainText('Service title', 100),
  description: plainText('Service description', 260),
  icon: iconNameSchema,
  ctaLabel: plainText('CTA label', 40),
}).strict();

export const educationServicesSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  image: nullableImageRefSchema,
  items: z
    .array(educationServiceItemSchema)
    .length(7)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === 7,
      'Each education technology service must appear exactly once',
    ),
}).strict();
export type EducationServicesContent = z.infer<typeof educationServicesSchema>;

export const enquirySectorSchema = z.enum(['education']);
export type EnquirySector = z.infer<typeof enquirySectorSchema>;

export const educationOrganisationTypeSchema = z.enum([
  'school',
  'academy',
  'multi-academy-trust',
  'central-trust-team',
  'other-education',
]);
export type EducationOrganisationType = z.infer<typeof educationOrganisationTypeSchema>;

export const preferredContactMethodSchema = z.enum(['email', 'phone', 'either']);
export type PreferredContactMethod = z.infer<typeof preferredContactMethodSchema>;

function checkEnquiryRules(
  value: {
    preferredContact?: PreferredContactMethod | null | undefined;
    phone: string;
    sector?: EnquirySector | null | undefined;
    organisationType?: EducationOrganisationType | null | undefined;
  },
  ctx: z.RefinementCtx,
) {
  if (value.preferredContact === 'phone') {
    const trimmed = value.phone.trim();
    if (!trimmed) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: 'Please enter a telephone number if you prefer us to call you.',
      });
    } else if (trimmed.replace(/\D/g, '').length < 6) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: 'Please enter a valid telephone number.',
      });
    }
  }
  if (value.organisationType && value.sector !== 'education') {
    ctx.addIssue({
      code: 'custom',
      path: ['organisationType'],
      message: 'Organisation type requires the Education sector context.',
    });
  }
}

const enquiryCommonSchema = z.object({
  fullName: plainText('Full name', 100).min(2),
  company: z.string().trim().max(150),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  location: z.string().trim().max(150),
  services: enquiryServicesSchema,
  type: enquiryTypeSchema.nullable(),
  capability: capabilitySlugSchema.nullable().optional().default(null),
  sector: enquirySectorSchema.nullable().optional().default(null),
  organisationType: educationOrganisationTypeSchema.nullable().optional().default(null),
  offerSlug: offerSlugSchema.nullable(),
  preferredContact: preferredContactMethodSchema.nullable().optional().default(null),
  message: optionalPlainText('Message', 3000),
  submissionKey: z.string().uuid(),
  website: z.literal(''),
}).strict();

export const enquiryFormSchema = enquiryCommonSchema.superRefine(checkEnquiryRules);
export type EnquiryFormData = z.infer<typeof enquiryFormSchema>;
export const enquirySubmissionSchema = enquiryCommonSchema.extend({ turnstileToken: plainText('Turnstile token', 4096) }).strict().superRefine(checkEnquiryRules);
export type EnquirySubmission = z.infer<typeof enquirySubmissionSchema>;

export const offerCategorySchema = z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']);

export const offerSchema = z.object({
  name: plainText('Offer name', 100),
  headline: plainText('Offer headline', 180),
  category: offerCategorySchema,
  summary: plainText('Offer summary', 300),
  description: plainText('Offer description', 1000),
  inclusions: z.array(plainText('Offer inclusion', 120)).min(1).max(12),
  image: nullableImageRefSchema,
  ctaLabel: plainText('Offer CTA label', 40),
  priceText: plainText('Price text', 120).optional(),
  featured: z.boolean(),
  position: z.number().int().nonnegative().max(99),
}).strict();
export type OfferContent = z.infer<typeof offerSchema>;
export type OfferCategory = OfferContent['category'];

export const adminMutationResponseSchema = z.object({ ok: z.literal(true), data: z.record(z.string(), z.unknown()) });

export const sectionRegistry = {
  home: [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: heroSchema },
    { key: 'featured', schemaVersion: 1, implemented: true, schema: homeFeaturedSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: true, schema: homeCapabilitiesSchema },
    { key: 'about', schemaVersion: 1, implemented: true, schema: homeAboutSchema },
    { key: 'services', schemaVersion: 1, implemented: true, schema: homeServicesSchema },
    { key: 'offers', schemaVersion: 1, implemented: true, schema: offerHeaderSchema },
    { key: 'why', schemaVersion: 1, implemented: true, schema: homeWhySchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'industries', schemaVersion: 1, implemented: true, schema: industriesSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  'access-control': [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: serviceHeroSchema },
    { key: 'benefits', schemaVersion: 1, implemented: true, schema: accessBenefitsSchema },
    { key: 'solutions', schemaVersion: 1, implemented: true, schema: accessSolutionsSchema },
    { key: 'introduction', schemaVersion: 1, implemented: true, schema: accessIntroductionSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: true, schema: accessCapabilitiesSchema },
    { key: 'cctv', schemaVersion: 1, implemented: true, schema: accessCctvSchema },
    { key: 'system', schemaVersion: 1, implemented: true, schema: accessSystemSchema },
    { key: 'environments', schemaVersion: 1, implemented: true, schema: environmentsSchema },
    { key: 'offer', schemaVersion: 1, implemented: true, schema: offerHeaderSchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'commitments', schemaVersion: 1, implemented: true, schema: commitmentsSchema },
    { key: 'faq', schemaVersion: 1, implemented: true, schema: faqSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  'cloud-solutions': [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: serviceHeroSchema },
    { key: 'benefits', schemaVersion: 1, implemented: true, schema: accessBenefitsSchema },
    { key: 'introduction', schemaVersion: 1, implemented: true, schema: serviceIntroductionSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: true, schema: cloudCapabilitiesSchema },
    { key: 'ecosystem', schemaVersion: 1, implemented: true, schema: ecosystemSchema },
    { key: 'offer', schemaVersion: 1, implemented: true, schema: offerHeaderSchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'commitments', schemaVersion: 1, implemented: true, schema: serviceCommitmentsSchema },
    { key: 'faq', schemaVersion: 1, implemented: true, schema: faqSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  'it-infrastructure': [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: serviceHeroSchema },
    { key: 'capabilities-strip', schemaVersion: 1, implemented: true, schema: accessBenefitsSchema },
    { key: 'introduction', schemaVersion: 1, implemented: true, schema: serviceIntroductionSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: true, schema: infrastructureCapabilitiesSchema },
    { key: 'screens', schemaVersion: 1, implemented: true, schema: infrastructureScreensSchema },
    { key: 'floorplan', schemaVersion: 1, implemented: true, schema: floorplanSchema },
    { key: 'quality', schemaVersion: 1, implemented: true, schema: qualitySchema },
    { key: 'scenarios', schemaVersion: 1, implemented: true, schema: scenariosSchema },
    { key: 'offer', schemaVersion: 1, implemented: true, schema: offerHeaderSchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'faq', schemaVersion: 1, implemented: true, schema: faqSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  education: [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: educationHeroSchema },
    { key: 'benefits', schemaVersion: 1, implemented: true, schema: accessBenefitsSchema },
    { key: 'introduction', schemaVersion: 1, implemented: true, schema: serviceIntroductionSchema },
    { key: 'audiences', schemaVersion: 1, implemented: true, schema: educationAudiencesSchema },
    { key: 'services', schemaVersion: 1, implemented: true, schema: educationServicesSchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  contact: [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: contactHeroSchema },
    { key: 'enquiry', schemaVersion: 1, implemented: true, schema: contactEnquirySchema },
    { key: 'next', schemaVersion: 1, implemented: true, schema: shortTimelineSchema },
    { key: 'services', schemaVersion: 1, implemented: true, schema: contactServicesSchema },
    { key: 'faq', schemaVersion: 1, implemented: true, schema: faqSchema },
    { key: 'location', schemaVersion: 1, implemented: true, schema: locationSchema },
  ],
} as const;

export type SectionKey = (typeof sectionRegistry)[PageSlug][number]['key'];

export type HomePageContent = {
  hero: HeroContent;
  featured: HomeFeaturedContent;
  capabilities: HomeCapabilitiesContent;
  about: HomeAboutContent;
  services: HomeServicesContent;
  offers: OfferHeaderContent;
  why: HomeWhyContent;
  process: TimelineContent;
  industries: IndustriesContent;
  cta: FinalCtaContent;
};

export type AccessControlPageContent = {
  hero: ServiceHeroContent;
  benefits: AccessBenefitsContent;
  solutions: AccessSolutionsContent;
  introduction: AccessIntroductionContent;
  capabilities: AccessCapabilitiesContent;
  cctv: AccessCctvContent;
  system: AccessSystemContent;
  environments: EnvironmentsContent;
  offer: OfferHeaderContent;
  process: TimelineContent;
  commitments: CommitmentsContent;
  faq: FaqContent;
  cta: FinalCtaContent;
};

export type CloudSolutionsPageContent = {
  hero: ServiceHeroContent;
  benefits: AccessBenefitsContent;
  introduction: ServiceIntroductionContent;
  capabilities: CloudCapabilitiesContent;
  ecosystem: EcosystemContent;
  offer: OfferHeaderContent;
  process: TimelineContent;
  commitments: ServiceCommitmentsContent;
  faq: FaqContent;
  cta: FinalCtaContent;
};

export type InfrastructurePageContent = {
  hero: ServiceHeroContent;
  'capabilities-strip': AccessBenefitsContent;
  introduction: ServiceIntroductionContent;
  capabilities: InfrastructureCapabilitiesContent;
  screens: InfrastructureScreensContent;
  floorplan: FloorplanContent;
  quality: QualityContent;
  scenarios: ScenariosContent;
  offer: OfferHeaderContent;
  process: TimelineContent;
  faq: FaqContent;
  cta: FinalCtaContent;
};

export type EducationPageContent = {
  hero: EducationHeroContent;
  benefits: AccessBenefitsContent;
  introduction: ServiceIntroductionContent;
  audiences: EducationAudiencesContent;
  services: EducationServicesContent;
  process: TimelineContent;
  cta: FinalCtaContent;
};

export type ContactPageContent = {
  hero: ContactHeroContent;
  enquiry: ContactEnquiryContent;
  next: ShortTimelineContent;
  services: ContactServicesContent;
  faq: FaqContent;
  location: LocationContent;
};

export function getSectionDefinition(page: PageSlug, key: string) {
  return sectionRegistry[page].find((section) => section.key === key);
}

export function validateSectionData(page: PageSlug, key: string, data: unknown) {
  const definition = getSectionDefinition(page, key);
  if (!definition) return { success: false as const, error: 'Unsupported section key' };
  if (!definition.implemented) return { success: false as const, error: 'This section is not implemented yet' };
  return definition.schema.safeParse(data);
}

export const homeHeroDefaults: HeroContent = {
  eyebrow: 'ENGINEERED FOR MODERN ORGANISATIONS',
  headingPrefix: 'One partner to',
  lines: [
    'protect every entrance.',
    'modernise your cloud.',
    'strengthen your network.',
  ],
  description: 'From intelligent access control to cloud workspaces and core infrastructure, delivered through one considered conversation.',
  primaryCtaLabel: 'Discuss your project',
  secondaryCtaLabel: 'Explore our services',
};

export const pageSeoDefaults: Record<PageSlug, SeoMetadata> = {
  home: { title: 'Entity Technologies Ltd. | Access Control, Cloud & IT Infrastructure', description: 'Technology designed around your business: access control, cloud solutions and IT infrastructure.', indexable: true },
  'access-control': { title: 'Access Control Solutions | Entity Technologies Ltd.', description: 'Structured access control solutions for modern organisations.', indexable: true },
  'cloud-solutions': { title: 'Cloud & Microsoft 365 Solutions | Entity Technologies Ltd.', description: 'Cloud, Microsoft 365 and identity solutions for connected organisations.', indexable: true },
  'it-infrastructure': { title: 'IT Infrastructure & Networking | Entity Technologies Ltd.', description: 'Reliable networking, Wi-Fi, cabling and infrastructure solutions.', indexable: true },
  education: { title: 'IT Solutions for Schools & Academies | Entity Technologies', description: 'IT infrastructure, Wi-Fi, CCTV, access control and cloud solutions for schools, academies and multi-academy trusts across the UK.', indexable: true },
  contact: { title: 'Contact & Request a Quotation | Entity Technologies Ltd.', description: 'Request a quotation from Entity Technologies Ltd. for UK Paxton access control, commercial CCTV, Microsoft 365 cloud solutions, Wi-Fi and IT infrastructure.', indexable: true },
};
