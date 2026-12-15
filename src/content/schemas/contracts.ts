import { z } from 'zod';

export const plainText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`)
    .refine((value) => !/<[^>]*>|javascript\s*:/i.test(value), `${label} must be plain text`);

const stableId = (label: string) => plainText(label, 60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${label} must be a stable kebab-case identifier`);

export const pageSlugSchema = z.enum(['home', 'access-control', 'cloud-solutions', 'it-infrastructure', 'contact']);
export type PageSlug = z.infer<typeof pageSlugSchema>;

export const heroSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  lines: z.array(plainText('Headline line', 50)).length(3, 'Exactly three headline lines are required'),
  description: plainText('Description', 600),
  primaryCtaLabel: plainText('Primary CTA label', 40),
  secondaryCtaLabel: plainText('Secondary CTA label', 40),
}).strict();
export type HeroContent = z.infer<typeof heroSchema>;

export const serviceHeroSchema = z.object({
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

const iconNameSchema = z.enum(['door-open', 'cloud', 'mail', 'network', 'cable', 'wifi', 'camera', 'key-round', 'shield-check', 'layers', 'settings-2']);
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
  id: z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']),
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
}).strict();
export type OfferHeaderContent = z.infer<typeof offerHeaderSchema>;

export const homeWhySchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  counters: z.array(counterSchema).length(3),
  commitments: z.array(commitmentSchema).length(5),
}).strict();
export type HomeWhyContent = z.infer<typeof homeWhySchema>;

export const timelineSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  stages: z.array(timelineStageSchema).length(4),
}).strict();
export type TimelineContent = z.infer<typeof timelineSchema>;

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
}).strict();
export type FinalCtaContent = z.infer<typeof finalCtaSchema>;

export const accessBenefitsSchema = z.object({ items: z.array(capabilityItemSchema).length(4) }).strict();
export type AccessBenefitsContent = z.infer<typeof accessBenefitsSchema>;

export const accessIntroductionSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  paragraphs: z.array(plainText('Paragraph', 600)).min(1).max(2),
  bullets: z.array(plainText('Introduction point', 160)).min(3).max(5),
  image: nullableImageRefSchema,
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
  items: z.array(accessCapabilitySchema).length(4),
}).strict();
export type AccessCapabilitiesContent = z.infer<typeof accessCapabilitiesSchema>;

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

export const faqSchema = z.object({
  eyebrow: plainText('Eyebrow', 60),
  heading: plainText('Heading', 120),
  intro: plainText('Introduction', 600),
  items: z.array(faqItemSchema).min(1).max(10),
}).strict();
export type FaqContent = z.infer<typeof faqSchema>;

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
  featured: z.boolean(),
  position: z.number().int().nonnegative().max(99),
}).strict();
export type OfferContent = z.infer<typeof offerSchema>;
export const offerSlugSchema = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
export type OfferCategory = OfferContent['category'];

export const adminMutationResponseSchema = z.object({ ok: z.literal(true), data: z.record(z.string(), z.unknown()) });

export const sectionRegistry = {
  home: [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: heroSchema },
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
    { key: 'introduction', schemaVersion: 1, implemented: true, schema: accessIntroductionSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: true, schema: accessCapabilitiesSchema },
    { key: 'system', schemaVersion: 1, implemented: true, schema: accessSystemSchema },
    { key: 'environments', schemaVersion: 1, implemented: true, schema: environmentsSchema },
    { key: 'offer', schemaVersion: 1, implemented: true, schema: offerHeaderSchema },
    { key: 'process', schemaVersion: 1, implemented: true, schema: timelineSchema },
    { key: 'commitments', schemaVersion: 1, implemented: true, schema: commitmentsSchema },
    { key: 'faq', schemaVersion: 1, implemented: true, schema: faqSchema },
    { key: 'cta', schemaVersion: 1, implemented: true, schema: finalCtaSchema },
  ],
  'cloud-solutions': [
    { key: 'hero', schemaVersion: 1, implemented: false },
    { key: 'benefits', schemaVersion: 1, implemented: false },
    { key: 'introduction', schemaVersion: 1, implemented: false },
    { key: 'capabilities', schemaVersion: 1, implemented: false },
    { key: 'ecosystem', schemaVersion: 1, implemented: false },
    { key: 'offer', schemaVersion: 1, implemented: false },
    { key: 'process', schemaVersion: 1, implemented: false },
    { key: 'commitments', schemaVersion: 1, implemented: false },
    { key: 'faq', schemaVersion: 1, implemented: false },
    { key: 'cta', schemaVersion: 1, implemented: false },
  ],
  'it-infrastructure': [
    { key: 'hero', schemaVersion: 1, implemented: false },
    { key: 'capabilities-strip', schemaVersion: 1, implemented: false },
    { key: 'introduction', schemaVersion: 1, implemented: false },
    { key: 'capabilities', schemaVersion: 1, implemented: false },
    { key: 'floorplan', schemaVersion: 1, implemented: false },
    { key: 'quality', schemaVersion: 1, implemented: false },
    { key: 'scenarios', schemaVersion: 1, implemented: false },
    { key: 'offer', schemaVersion: 1, implemented: false },
    { key: 'process', schemaVersion: 1, implemented: false },
    { key: 'faq', schemaVersion: 1, implemented: false },
    { key: 'cta', schemaVersion: 1, implemented: false },
  ],
  contact: [
    { key: 'hero', schemaVersion: 1, implemented: false },
    { key: 'enquiry', schemaVersion: 1, implemented: false },
    { key: 'next', schemaVersion: 1, implemented: false },
    { key: 'services', schemaVersion: 1, implemented: false },
    { key: 'faq', schemaVersion: 1, implemented: false },
    { key: 'location', schemaVersion: 1, implemented: false },
  ],
} as const;

export type SectionKey = (typeof sectionRegistry)[PageSlug][number]['key'];

export type HomePageContent = {
  hero: HeroContent;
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
  introduction: AccessIntroductionContent;
  capabilities: AccessCapabilitiesContent;
  system: AccessSystemContent;
  environments: EnvironmentsContent;
  offer: OfferHeaderContent;
  process: TimelineContent;
  commitments: CommitmentsContent;
  faq: FaqContent;
  cta: FinalCtaContent;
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
  lines: ['Secure your business.', 'Connect your people.', 'Build for tomorrow.'],
  description: 'From intelligent access control to cloud solutions and reliable IT infrastructure, we deliver technology designed around your business.',
  primaryCtaLabel: 'Discuss your project',
  secondaryCtaLabel: 'Explore our services',
};

export const pageSeoDefaults: Record<PageSlug, SeoMetadata> = {
  home: { title: 'Entity Technologies Ltd. | Access Control, Cloud & IT Infrastructure', description: 'Technology designed around your business: access control, cloud solutions and IT infrastructure.', indexable: true },
  'access-control': { title: 'Access Control Solutions | Entity Technologies Ltd.', description: 'Structured access control solutions for modern organisations.', indexable: true },
  'cloud-solutions': { title: 'Cloud & Microsoft 365 Solutions | Entity Technologies Ltd.', description: 'Cloud, Microsoft 365 and identity solutions for connected organisations.', indexable: true },
  'it-infrastructure': { title: 'IT Infrastructure & Networking | Entity Technologies Ltd.', description: 'Reliable networking, Wi-Fi, cabling and infrastructure solutions.', indexable: true },
  contact: { title: 'Contact & Request a Quotation | Entity Technologies Ltd.', description: 'Discuss your requirements and arrange a technology solution quotation.', indexable: true },
};
