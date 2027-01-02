import { accessCctvDefaults, accessSolutionsDefaults, companySettingsSchema, getSectionDefinition, homeFeaturedDefaults, infrastructureScreensDefaults, offerCategorySchema, offerSchema, offerSlugSchema, pageSlugSchema, sectionRegistry, validateSectionData, type AccessControlPageContent, type CloudSolutionsPageContent, type ContactPageContent, type EducationPageContent, type HeroContent, type HomePageContent, type InfrastructurePageContent, type OfferCategory, type PageSlug } from '../../content/schemas/contracts';
import { parseJson, toJson } from '../db/json';
import { seoSchema } from '../../content/schemas/contracts';
import type { PageView, PublishedAccessControlView, PublishedCloudSolutionsView, PublishedContactView, PublishedEducationView, PublishedHomeView, PublishedInfrastructureView, PublishedOffer, PublishedPageView, StoredPage, StoredSection } from '../db/types';
import { createMediaEligibilityGuard, createMediaPromotionStatement } from '../media/repository';

export class ContentError extends Error {
  constructor(
    public readonly code: 'NOT_FOUND' | 'CONFLICT' | 'VALIDATION' | 'INFRASTRUCTURE',
    message: string,
  ) {
    super(message);
    this.name = 'ContentError';
  }
}

const auditId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

function resultChanges(result: D1Result | undefined) {
  return Number(result?.meta?.changes ?? 0);
}

function collectMediaIds(value: unknown, output: Set<string>) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach((item) => collectMediaIds(item, output)); return; }
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'mediaId' || key === 'shareImageId') && typeof child === 'string') output.add(child);
    else collectMediaIds(child, output);
  }
}

async function assertApprovedMedia(db: D1Database, values: unknown[]) {
  const ids = new Set<string>();
  values.forEach((value) => collectMediaIds(value, ids));
  if (ids.size === 0) return;
  const placeholders = [...ids].map((_, index) => `?${index + 1}`).join(', ');
  const rows = await db.prepare(`SELECT id FROM media WHERE id IN (${placeholders}) AND approval_state = 'approved' AND archived_at IS NULL`).bind(...ids).all<{ id: string }>();
  if (rows.results.length !== ids.size) throw new ContentError('VALIDATION', 'Every referenced image must be approved and available');
}

function rowToPage(row: Record<string, unknown>): StoredPage {
  const slug = pageSlugSchema.parse(row.slug);
  let secondaryKeywords: string[] | null = null;
  if (typeof row.secondary_keywords === 'string' && row.secondary_keywords.trim()) {
    try {
      const parsed = parseJson(row.secondary_keywords);
      if (Array.isArray(parsed)) secondaryKeywords = parsed.filter((k): k is string => typeof k === 'string');
    } catch {
      secondaryKeywords = null;
    }
  }
  return {
    slug,
    draftSeo: parseJson(row.draft_seo as string),
    publishedSeo: parseJson(row.published_seo as string),
    revision: Number(row.revision),
    publishedRevision: Number(row.published_revision),
    updatedAt: (row.updated_at as string | null) ?? null,
    publishedAt: (row.published_at as string | null) ?? null,
    updatedBy: (row.updated_by as string | null) ?? null,
    targetKeyword: row.target_keyword == null ? null : String(row.target_keyword),
    secondaryKeywords,
  };
}

function rowToSection(row: Record<string, unknown>): StoredSection {
  return {
    pageSlug: pageSlugSchema.parse(row.page_slug),
    sectionKey: row.section_key as StoredSection['sectionKey'],
    draftData: parseJson(row.draft_data as string),
    publishedData: parseJson(row.published_data as string),
    schemaVersion: Number(row.schema_version),
  };
}

export async function getPageView(db: D1Database, slug: PageSlug): Promise<PageView> {
  const pageResult = await db.prepare('SELECT * FROM pages WHERE slug = ?1').bind(slug).first<Record<string, unknown>>();
  if (!pageResult) throw new ContentError('NOT_FOUND', 'Page not found');
  const sectionResult = await db
    .prepare('SELECT page_slug, section_key, draft_data, published_data, schema_version FROM page_sections WHERE page_slug = ?1 ORDER BY rowid')
    .bind(slug)
    .all<Record<string, unknown>>();
  return { page: rowToPage(pageResult), sections: sectionResult.results.map(rowToSection) };
}

function validatePublishedSections(slug: PageSlug, page: PageView): Record<string, unknown> {
  const sections: Record<string, unknown> = {};
  for (const definition of sectionRegistry[slug]) {
    if (!definition.implemented) continue;
    const stored = page.sections.find((section) => section.sectionKey === definition.key);
    if (!stored) {
      // Allow unmigrated D1 databases to keep serving 200 OK with approved code defaults.
      const fallbacks: Record<string, unknown> = {
        'home.featured': homeFeaturedDefaults,
        'access-control.solutions': accessSolutionsDefaults,
        'access-control.cctv': accessCctvDefaults,
        'it-infrastructure.screens': infrastructureScreensDefaults,
      };
      const fallback = fallbacks[`${slug}.${definition.key}`];
      if (fallback !== undefined) {
        sections[definition.key] = fallback;
        continue;
      }
      throw new ContentError('INFRASTRUCTURE', `Published ${slug}.${definition.key} is unavailable`);
    }
    const parsed = validateSectionData(slug, definition.key, stored.publishedData);
    if (!parsed.success) throw new ContentError('INFRASTRUCTURE', `Published ${slug}.${definition.key} is invalid`);
    sections[definition.key] = parsed.data;
  }
  return sections;
}

export async function getPublishedPageView(db: D1Database, slug: PageSlug): Promise<PublishedPageView> {
  const page = await getPageView(db, slug);
  return { page: page.page, sections: validatePublishedSections(slug, page) };
}

export async function getPublishedOffers(db: D1Database, category?: OfferCategory): Promise<PublishedOffer[]> {
  const query = category
    ? 'SELECT id, slug, published_category, published_data FROM offers WHERE status = \'published\' AND published_category = ?1 AND published_data IS NOT NULL ORDER BY published_featured DESC, published_position ASC, slug ASC'
    : 'SELECT id, slug, published_category, published_data FROM offers WHERE status = \'published\' AND published_data IS NOT NULL ORDER BY published_featured DESC, published_position ASC, slug ASC';
  const result = category
    ? await db.prepare(query).bind(category).all<Record<string, unknown>>()
    : await db.prepare(query).all<Record<string, unknown>>();
  const offers: PublishedOffer[] = [];
  for (const row of result.results) {
    const slug = offerSlugSchema.safeParse(row.slug);
    const categoryValue = offerCategorySchema.safeParse(row.published_category);
    const content = offerSchema.safeParse(parseJson(row.published_data as string));
    if (!slug.success || !categoryValue.success || !content.success || categoryValue.data !== content.data.category) continue;
    offers.push({ id: String(row.id), slug: slug.data, category: categoryValue.data, content: content.data });
  }
  return offers;
}

export async function getPublishedHome(db: D1Database): Promise<PublishedHomeView> {
  const page = await getPublishedPageView(db, 'home');
  return { page: page.page, content: page.sections as HomePageContent, offers: await getPublishedOffers(db) };
}

export async function getPublishedAccessControl(db: D1Database): Promise<PublishedAccessControlView> {
  const page = await getPublishedPageView(db, 'access-control');
  return { page: page.page, content: page.sections as AccessControlPageContent, offers: await getPublishedOffers(db, 'access-control') };
}

export async function getPublishedCloudSolutions(db: D1Database): Promise<PublishedCloudSolutionsView> {
  const page = await getPublishedPageView(db, 'cloud-solutions');
  return { page: page.page, content: page.sections as CloudSolutionsPageContent, offers: await getPublishedOffers(db, 'cloud-solutions') };
}

export async function getPublishedInfrastructure(db: D1Database): Promise<PublishedInfrastructureView> {
  const page = await getPublishedPageView(db, 'it-infrastructure');
  return { page: page.page, content: page.sections as InfrastructurePageContent, offers: await getPublishedOffers(db, 'it-infrastructure') };
}

export async function getPublishedEducation(db: D1Database): Promise<PublishedEducationView> {
  const page = await getPublishedPageView(db, 'education');
  return { page: page.page, content: page.sections as EducationPageContent };
}

export async function getPublishedCompanySettings(db: D1Database) {
  const row = await db.prepare('SELECT value FROM site_settings WHERE key = ?1').bind('public_company').first<{ value: string }>();
  if (!row) return null;
  const parsed = companySettingsSchema.safeParse(parseJson(row.value));
  return parsed.success ? parsed.data : null;
}

export async function getPublishedContact(db: D1Database): Promise<PublishedContactView> {
  const page = await getPublishedPageView(db, 'contact');
  return { page: page.page, content: page.sections as ContactPageContent, offers: await getPublishedOffers(db), company: await getPublishedCompanySettings(db) };
}

export async function getPublishedHero(db: D1Database) {
  const page = await getPageView(db, 'home');
  const section = page.sections.find((item) => item.sectionKey === 'hero');
  if (!section) throw new ContentError('INFRASTRUCTURE', 'Published homepage hero is unavailable');
  const parsed = validateSectionData('home', 'hero', section.publishedData);
  if (!parsed.success) throw new ContentError('INFRASTRUCTURE', 'Published homepage hero is invalid');
  return { page, hero: parsed.data as HeroContent };
}

export async function getDraftHero(db: D1Database) {
  const page = await getPageView(db, 'home');
  const section = page.sections.find((item) => item.sectionKey === 'hero');
  if (!section) throw new ContentError('INFRASTRUCTURE', 'Draft homepage hero is unavailable');
  const parsed = validateSectionData('home', 'hero', section.draftData);
  if (!parsed.success) throw new ContentError('INFRASTRUCTURE', 'Draft homepage hero is invalid');
  return { page, hero: parsed.data as HeroContent };
}

function assertPageAndSection(slug: PageSlug, sectionKey: string, expectedRevision: number, data: unknown) {
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
    throw new ContentError('VALIDATION', 'A nonnegative expected revision is required');
  }
  const definition = getSectionDefinition(slug, sectionKey);
  if (!definition) throw new ContentError('NOT_FOUND', 'Unknown section');
  const validation = validateSectionData(slug, sectionKey, data);
  if (!validation.success) throw new ContentError('VALIDATION', typeof validation.error === 'string' ? validation.error : validation.error.issues[0]?.message ?? 'Invalid section content');
  return validation.data;
}

export async function saveSectionDraft(
  db: D1Database,
  options: { slug: PageSlug; sectionKey: string; data: unknown; expectedRevision: number; actor: string },
) {
  const data = assertPageAndSection(options.slug, options.sectionKey, options.expectedRevision, options.data);
  await assertApprovedMedia(db, [data]);
  const mutationId = crypto.randomUUID();
  const changedAt = now();
  const nextRevision = options.expectedRevision + 1;
  const statements = [
    db
      .prepare(
        'UPDATE pages SET revision = revision + 1, updated_at = ?1, updated_by = ?2, last_mutation_id = ?3 WHERE slug = ?4 AND revision = ?5',
      )
      .bind(changedAt, options.actor, mutationId, options.slug, options.expectedRevision),
    db
      .prepare(
        'INSERT OR IGNORE INTO page_sections (page_slug, section_key, draft_data, published_data, schema_version) SELECT ?1, ?2, ?3, ?3, 1 WHERE EXISTS (SELECT 1 FROM pages WHERE slug = ?1 AND revision = ?4 AND last_mutation_id = ?5)',
      )
      .bind(options.slug, options.sectionKey, toJson(data), nextRevision, mutationId),
    db
      .prepare(
        'UPDATE page_sections SET draft_data = ?1 WHERE page_slug = ?2 AND section_key = ?3 AND EXISTS (SELECT 1 FROM pages WHERE slug = ?2 AND revision = ?4 AND last_mutation_id = ?5)',
      )
      .bind(toJson(data), options.slug, options.sectionKey, nextRevision, mutationId),
    db
      .prepare(
        'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, revision, ?7 FROM pages WHERE slug = ?6 AND revision = ?8 AND last_mutation_id = ?9',
      )
      .bind(auditId(), options.actor, 'page.draft.save', 'page_section', `${options.slug}:${options.sectionKey}`, options.slug, changedAt, nextRevision, mutationId),
  ];
  const results = await db.batch(statements);
  if (resultChanges(results[0]) !== 1) throw new ContentError('CONFLICT', 'The page changed; reload before saving again');
  if (resultChanges(results[2]) !== 1) throw new ContentError('INFRASTRUCTURE', 'The page section could not be updated');
  return { revision: nextRevision };
}

export async function publishPage(
  db: D1Database,
  options: { slug: PageSlug; expectedRevision: number; actor: string },
) {
  const page = await getPageView(db, options.slug);
  if (page.page.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The page changed; reload before publishing');

  const implemented = page.sections.filter((section) => getSectionDefinition(options.slug, section.sectionKey)?.implemented);
  for (const section of implemented) {
    const validation = validateSectionData(options.slug, section.sectionKey, section.draftData);
    if (!validation.success) throw new ContentError('VALIDATION', typeof validation.error === 'string' ? validation.error : validation.error.issues[0]?.message ?? 'The draft contains invalid content');
  }
  const seo = seoSchema.safeParse(page.page.draftSeo);
  if (!seo.success) throw new ContentError('VALIDATION', 'The draft SEO metadata is invalid');
  await assertApprovedMedia(db, [seo.data, ...implemented.map((section) => section.draftData)]);

  const mutationId = crypto.randomUUID();
  const changedAt = now();
  const publishValues = [seo.data, ...implemented.map((section) => section.draftData)];
  const mediaGuard = createMediaEligibilityGuard(publishValues, 6);
  const mediaPromotion = createMediaPromotionStatement(db, publishValues, { table: 'pages', id: options.slug, revision: options.expectedRevision, mutationId }, changedAt);
  const statements = [
    db
      .prepare(
        `UPDATE pages SET published_seo = draft_seo, published_revision = revision, published_at = ?1, updated_at = ?1, updated_by = ?2, last_mutation_id = ?3 WHERE slug = ?4 AND revision = ?5 AND ${mediaGuard.sql}`,
      )
      .bind(changedAt, options.actor, mutationId, options.slug, options.expectedRevision, ...mediaGuard.values),
    ...(mediaPromotion ? [mediaPromotion] : []),
    ...implemented.map((section) =>
      db
        .prepare(
          'UPDATE page_sections SET published_data = draft_data WHERE page_slug = ?1 AND section_key = ?2 AND EXISTS (SELECT 1 FROM pages WHERE slug = ?1 AND revision = ?3 AND last_mutation_id = ?4)',
        )
        .bind(options.slug, section.sectionKey, options.expectedRevision, mutationId),
    ),
    db
      .prepare(
        'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, revision, ?6 FROM pages WHERE slug = ?5 AND revision = ?7 AND last_mutation_id = ?8',
      )
      .bind(auditId(), options.actor, 'page.publish', 'page', options.slug, changedAt, options.expectedRevision, mutationId),
  ];
  const results = await db.batch(statements);
  if (resultChanges(results[0]) !== 1) throw new ContentError('CONFLICT', 'The page changed; reload before publishing');
  const sectionOffset = mediaPromotion ? 2 : 1;
  if (implemented.some((_, index) => resultChanges(results[index + sectionOffset]) !== 1)) {
    throw new ContentError('INFRASTRUCTURE', 'The page could not be published safely');
  }
  return { publishedRevision: options.expectedRevision };
}

export async function discardDraft(
  db: D1Database,
  options: { slug: PageSlug; expectedRevision: number; actor: string },
) {
  const page = await getPageView(db, options.slug);
  if (page.page.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The page changed; reload before discarding');
  const mutationId = crypto.randomUUID();
  const changedAt = now();
  const nextRevision = options.expectedRevision + 1;
  const statements = [
    db
      .prepare(
        'UPDATE pages SET draft_seo = published_seo, revision = revision + 1, updated_at = ?1, updated_by = ?2, last_mutation_id = ?3 WHERE slug = ?4 AND revision = ?5',
      )
      .bind(changedAt, options.actor, mutationId, options.slug, options.expectedRevision),
    db
      .prepare(
        'UPDATE page_sections SET draft_data = published_data WHERE page_slug = ?1 AND EXISTS (SELECT 1 FROM pages WHERE slug = ?1 AND revision = ?2 AND last_mutation_id = ?3)',
      )
      .bind(options.slug, nextRevision, mutationId),
    db
      .prepare(
        'INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, revision, ?6 FROM pages WHERE slug = ?5 AND revision = ?7 AND last_mutation_id = ?8',
      )
      .bind(auditId(), options.actor, 'page.draft.discard', 'page', options.slug, changedAt, nextRevision, mutationId),
  ];
  const results = await db.batch(statements);
  if (resultChanges(results[0]) !== 1) throw new ContentError('CONFLICT', 'The page changed; reload before discarding');
  return { revision: nextRevision };
}
