import { z } from 'zod';

const plainText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`)
    .refine((value) => !/<[^>]*>|javascript\s*:/i.test(value), `${label} must be plain text`);

export const pageSlugSchema = z.enum([
  'home',
  'access-control',
  'cloud-solutions',
  'it-infrastructure',
  'contact',
]);
export type PageSlug = z.infer<typeof pageSlugSchema>;

export const heroSchema = z
  .object({
    eyebrow: plainText('Eyebrow', 60),
    lines: z.array(plainText('Headline line', 50)).length(3, 'Exactly three headline lines are required'),
    description: plainText('Description', 600),
    primaryCtaLabel: plainText('Primary CTA label', 40),
    secondaryCtaLabel: plainText('Secondary CTA label', 40),
  })
  .strict();
export type HeroContent = z.infer<typeof heroSchema>;

export const seoSchema = z
  .object({
    title: plainText('SEO title', 160),
    description: plainText('SEO description', 320),
    shareImageId: z.string().uuid().optional(),
    indexable: z.boolean(),
  })
  .strict();
export type SeoMetadata = z.infer<typeof seoSchema>;

export const imageRefSchema = z
  .object({
    mediaId: z.string().uuid(),
    altOverride: z.string().trim().max(200).optional(),
    decorative: z.boolean().default(false),
  })
  .strict();
export type ImageReference = z.infer<typeof imageRefSchema>;

export const companySettingsSchema = z
  .object({
    displayName: plainText('Display name', 120),
    description: plainText('Company description', 600),
    publicEmail: z.string().email().max(254).optional(),
    publicPhone: plainText('Public phone', 40).optional(),
    address: z
      .object({
        lineOne: plainText('Address line', 120),
        lineTwo: plainText('Address line', 120).optional(),
        city: plainText('City', 80),
        postcode: plainText('Postcode', 30).optional(),
        country: plainText('Country', 80),
      })
      .strict()
      .optional(),
    serviceAreas: z.array(plainText('Service area', 80)).max(20).optional(),
    openingHours: z.array(plainText('Opening hours', 120)).max(14).optional(),
    socialLinks: z
      .array(
        z
          .object({ label: plainText('Social label', 40), url: z.string().url().max(500) })
          .strict(),
      )
      .max(10)
      .optional(),
  })
  .strict();
export type CompanySettings = z.infer<typeof companySettingsSchema>;

export const offerCategorySchema = z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']);
export type OfferCategory = z.infer<typeof offerCategorySchema>;

export const adminMutationResponseSchema = z.object({
  ok: z.literal(true),
  data: z.record(z.string(), z.unknown()),
});

export const sectionRegistry = {
  home: [
    { key: 'hero', schemaVersion: 1, implemented: true, schema: heroSchema },
    { key: 'capabilities', schemaVersion: 1, implemented: false },
    { key: 'about', schemaVersion: 1, implemented: false },
    { key: 'services', schemaVersion: 1, implemented: false },
    { key: 'offers', schemaVersion: 1, implemented: false },
    { key: 'why', schemaVersion: 1, implemented: false },
    { key: 'process', schemaVersion: 1, implemented: false },
    { key: 'industries', schemaVersion: 1, implemented: false },
    { key: 'cta', schemaVersion: 1, implemented: false },
  ],
  'access-control': [
    { key: 'hero', schemaVersion: 1, implemented: false },
    { key: 'benefits', schemaVersion: 1, implemented: false },
    { key: 'introduction', schemaVersion: 1, implemented: false },
    { key: 'capabilities', schemaVersion: 1, implemented: false },
    { key: 'system', schemaVersion: 1, implemented: false },
    { key: 'environments', schemaVersion: 1, implemented: false },
    { key: 'offer', schemaVersion: 1, implemented: false },
    { key: 'process', schemaVersion: 1, implemented: false },
    { key: 'faq', schemaVersion: 1, implemented: false },
    { key: 'cta', schemaVersion: 1, implemented: false },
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

export function getSectionDefinition(page: PageSlug, key: string) {
  return sectionRegistry[page].find((section) => section.key === key);
}

export function validateSectionData(page: PageSlug, key: string, data: unknown) {
  const definition = getSectionDefinition(page, key);
  if (!definition) return { success: false as const, error: 'Unsupported section key' };
  if (!definition.implemented) return { success: false as const, error: 'This section is not implemented yet' };
  return definition.schema!.safeParse(data);
}

export const homeHeroDefaults: HeroContent = {
  eyebrow: 'ENGINEERED FOR MODERN ORGANISATIONS',
  lines: ['Secure your business.', 'Connect your people.', 'Build for tomorrow.'],
  description:
    'From intelligent access control to cloud solutions and reliable IT infrastructure, we deliver technology designed around your business.',
  primaryCtaLabel: 'Discuss your project',
  secondaryCtaLabel: 'Explore our services',
};

export const pageSeoDefaults: Record<PageSlug, SeoMetadata> = {
  home: {
    title: 'Entity Technologies Ltd. | Access Control, Cloud & IT Infrastructure',
    description: 'Technology designed around your business: access control, cloud solutions and IT infrastructure.',
    indexable: true,
  },
  'access-control': {
    title: 'Access Control Solutions | Entity Technologies Ltd.',
    description: 'Structured access control solutions for modern organisations.',
    indexable: true,
  },
  'cloud-solutions': {
    title: 'Cloud & Microsoft 365 Solutions | Entity Technologies Ltd.',
    description: 'Cloud, Microsoft 365 and identity solutions for connected organisations.',
    indexable: true,
  },
  'it-infrastructure': {
    title: 'IT Infrastructure & Networking | Entity Technologies Ltd.',
    description: 'Reliable networking, Wi-Fi, cabling and infrastructure solutions.',
    indexable: true,
  },
  contact: {
    title: 'Contact & Request a Quotation | Entity Technologies Ltd.',
    description: 'Discuss your requirements and arrange a technology solution quotation.',
    indexable: true,
  },
};
