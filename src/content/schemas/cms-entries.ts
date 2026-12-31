import { z } from 'zod';
import { capabilitySlugSchema, nullableImageRefSchema, imageRefSchema, plainText, seoSchema, serviceSlugSchema } from './contracts';

export const cmsEntryTypeSchema = z.enum(['service', 'guide', 'case_study', 'company']);
export type CmsEntryType = z.infer<typeof cmsEntryTypeSchema>;

export const cmsEntryStatusSchema = z.enum(['draft', 'published', 'archived']);
export type CmsEntryStatus = z.infer<typeof cmsEntryStatusSchema>;

export const entrySlugSchema = z
  .string()
  .trim()
  .min(2)
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must use lowercase letters, numbers and single hyphens');

export const RESERVED_SERVICE_SLUGS = new Set([
  'home',
  'access-control',
  'cloud-solutions',
  'it-infrastructure',
  'contact',
  'privacy-policy',
  'admin',
  'api',
  'media',
  'insights',
  'guides',
  'case-studies',
  'about',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  '404',
  'favicon.ico',
  'favicon.svg',
]);

const optionalPlain = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .refine((value) => !/<[^>]*>|javascript\s*:/i.test(value), `${label} must be plain text`);

const safeLocalImagePath = z
  .string()
  .trim()
  .regex(/^\/images\/[a-z0-9/-]+\.webp$/i, 'Image path must point to a local WebP asset under /images/');

const safeInternalHref = z
  .string()
  .trim()
  .refine(
    (value) => value.startsWith('/') && !value.startsWith('//') && !/javascript\s*:/i.test(value),
    'Internal link must start with a single slash',
  );

const safeExternalHttpsUrl = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      return new URL(value).protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Reference URL must use HTTPS');

export const relatedLinkSchema = z
  .object({
    label: plainText('Link label', 90),
    href: safeInternalHref,
    description: optionalPlain('Link description', 200).optional(),
  })
  .strict();

export const officialReferenceSchema = z
  .object({
    label: plainText('Reference label', 140),
    url: safeExternalHttpsUrl,
  })
  .strict();

export const comparisonTableSchema = z
  .object({
    caption: plainText('Table caption', 160),
    headers: z.array(plainText('Header', 80)).min(2).max(5),
    rows: z.array(z.array(plainText('Cell', 220)).min(2).max(5)).min(2).max(12),
  })
  .strict()
  .superRefine((table, ctx) => {
    for (const [idx, row] of table.rows.entries()) {
      if (row.length !== table.headers.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['rows', idx],
          message: `Row ${idx + 1} must have ${table.headers.length} columns`,
        });
      }
    }
  });

export const entryFaqItemSchema = z
  .object({
    id: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
    question: plainText('FAQ question', 180),
    answer: plainText('FAQ answer', 1200),
  })
  .strict();

export const problemSolutionSchema = z
  .object({
    problem: plainText('Problem title', 100),
    solution: plainText('Practical solution', 360),
  })
  .strict();

export const serviceProcessStageSchema = z
  .object({
    number: z.string().trim().regex(/^0[1-9]$/),
    title: plainText('Stage title', 60),
    description: plainText('Stage description', 260),
  })
  .strict();

export const serviceEntryDataSchema = z
  .object({
    breadcrumbLabel: plainText('Breadcrumb label', 60),
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    intro: plainText('Introduction', 650),
    heroImagePath: safeLocalImagePath.optional(),
    heroImageAlt: optionalPlain('Hero image alt text', 220).optional(),
    image: nullableImageRefSchema.default(null),
    serviceKey: serviceSlugSchema,
    capabilityKey: capabilitySlugSchema.nullable().optional().default(null),
    directAnswer: plainText('Direct answer summary', 650),
    problems: z.array(problemSolutionSchema).min(3).max(4),
    capabilities: z.array(z.object({ title: plainText('Capability title', 90), description: plainText('Capability description', 320) }).strict()).min(4).max(8),
    comparisonTable: comparisonTableSchema.optional(),
    process: z.array(serviceProcessStageSchema).length(4),
    costFactors: z.array(plainText('Cost factor', 220)).min(4).max(6),
    useCases: z.array(z.object({ title: plainText('Use case title', 80), description: plainText('Use case description', 260) }).strict()).min(3).max(4),
    faqs: z.array(entryFaqItemSchema).min(4).max(8),
    relatedLinks: z.array(relatedLinkSchema).min(3).max(6),
    officialReferences: z.array(officialReferenceSchema).max(5).optional(),
    ctaHeading: plainText('CTA heading', 120),
    ctaDescription: plainText('CTA description', 360),
  })
  .strict();
export type ServiceEntryData = z.infer<typeof serviceEntryDataSchema>;

export const guideSectionSchema = z
  .object({
    heading: plainText('Section heading', 120),
    paragraphs: z.array(plainText('Paragraph', 1200)).min(1).max(4),
    bullets: z.array(plainText('Bullet point', 280)).max(10).optional(),
  })
  .strict();

export const guideEntryDataSchema = z
  .object({
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 140),
    summary: plainText('Summary', 420),
    authorName: plainText('Author name', 80),
    reviewerName: optionalPlain('Reviewer name', 80).optional(),
    readingMinutes: z.number().int().min(2).max(25),
    relatedServiceSlug: serviceSlugSchema,
    heroImagePath: safeLocalImagePath.optional(),
    heroImageAlt: optionalPlain('Hero image alt text', 220).optional(),
    image: nullableImageRefSchema.default(null),
    keyTakeaways: z.array(plainText('Key takeaway', 260)).min(3).max(6),
    sections: z.array(guideSectionSchema).min(3).max(8),
    comparisonTable: comparisonTableSchema.optional(),
    checklist: z.array(plainText('Checklist item', 240)).min(4).max(12).optional(),
    faqs: z.array(entryFaqItemSchema).min(3).max(6),
    relatedLinks: z.array(relatedLinkSchema).min(2).max(5),
    officialReferences: z.array(officialReferenceSchema).min(1).max(5),
  })
  .strict();
export type GuideEntryData = z.infer<typeof guideEntryDataSchema>;

export const caseStudyEntryDataSchema = z
  .object({
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 140),
    clientSector: plainText('Client sector', 100),
    locationArea: plainText('Location area', 100),
    summary: plainText('Summary', 400),
    challenge: plainText('Challenge', 1000),
    solution: plainText('Solution', 1200),
    installedSystems: z.array(plainText('Installed system', 100)).min(1).max(10),
    outcomes: z.array(plainText('Outcome', 260)).min(1).max(6),
    images: z.array(imageRefSchema).max(6).default([]),
    relatedLinks: z.array(relatedLinkSchema).min(1).max(4),
  })
  .strict();
export type CaseStudyEntryData = z.infer<typeof caseStudyEntryDataSchema>;

export const companyEntryDataSchema = z
  .object({
    eyebrow: plainText('Eyebrow', 60),
    heading: plainText('Heading', 120),
    intro: plainText('Introduction', 500),
    storyParagraphs: z.array(plainText('Paragraph', 900)).min(2).max(6),
    companyFacts: z.array(z.object({ label: plainText('Fact label', 60), value: plainText('Fact value', 220) }).strict()).min(4).max(10),
    pillars: z.array(z.object({ title: plainText('Pillar title', 80), description: plainText('Pillar description', 300), href: safeInternalHref, ctaLabel: plainText('CTA label', 40) }).strict()).length(3),
    standards: z.array(z.object({ title: plainText('Standard title', 80), description: plainText('Standard description', 260) }).strict()).min(3).max(6),
    faqs: z.array(entryFaqItemSchema).min(3).max(6),
  })
  .strict();
export type CompanyEntryData = z.infer<typeof companyEntryDataSchema>;

export function validateCmsEntryData(entryType: CmsEntryType, data: unknown) {
  switch (entryType) {
    case 'service':
      return serviceEntryDataSchema.safeParse(data);
    case 'guide':
      return guideEntryDataSchema.safeParse(data);
    case 'case_study':
      return caseStudyEntryDataSchema.safeParse(data);
    case 'company':
      return companyEntryDataSchema.safeParse(data);
  }
}

export function isAllowedEntrySlug(entryType: CmsEntryType, slug: string): boolean {
  if (!entrySlugSchema.safeParse(slug).success) return false;
  if (entryType === 'service' && RESERVED_SERVICE_SLUGS.has(slug)) return false;
  if (entryType === 'company' && slug !== 'about') return false;
  return true;
}

export function entryCanonicalPath(entryType: CmsEntryType, slug: string): string {
  if (entryType === 'service') return `/${slug}`;
  if (entryType === 'guide') return `/insights/${slug}`;
  if (entryType === 'case_study') return `/case-studies/${slug}`;
  return '/about';
}

export const cmsEntrySeoSchema = seoSchema;
export type CmsEntrySeo = z.infer<typeof cmsEntrySeoSchema>;

export const secondaryKeywordsSchema = z.array(plainText('Keyword', 100)).max(20).nullable().optional();

export interface CmsEntryRecord<TData = unknown> {
  id: string;
  slug: string;
  entryType: CmsEntryType;
  parentPillar: 'access-control' | 'cloud-solutions' | 'it-infrastructure' | null;
  status: CmsEntryStatus;
  draftSeo: CmsEntrySeo;
  publishedSeo: CmsEntrySeo | null;
  draftData: TData;
  publishedData: TData | null;
  targetKeyword: string | null;
  secondaryKeywords: string[];
  revision: number;
  publishedRevision: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  contentModifiedAt: string | null;
  updatedBy: string | null;
}
