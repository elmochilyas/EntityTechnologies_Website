import { companySettingsSchema, offerCategorySchema, offerSchema, offerSlugSchema, pageSlugSchema, seoSchema, validateSectionData } from '../../content/schemas/contracts';
import { parseJson, toJson } from '../db/json';
import { ContentError, getPageView, getPublishedOffers } from '../content/repository';
import type { AdminAuditLog, AdminOffer, AppEnv, PageView, StoredPage } from '../db/types';
import type { CompanySettings, OfferCategory, PageSlug } from '../../content/schemas/contracts';
import { getEnquiryCounts, listEnquiries } from '../contact/repository';
import { createMediaEligibilityGuard, createMediaPromotionStatement } from '../media/repository';

const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();

function changes(result: D1Result | undefined) {
  return Number(result?.meta?.changes ?? 0);
}

function parsePageSlug(value: string): PageSlug {
  const parsed = pageSlugSchema.safeParse(value);
  if (!parsed.success) throw new ContentError('NOT_FOUND', 'Unknown page');
  return parsed.data;
}

function parseOffer(row: Record<string, unknown>): AdminOffer {
  const draft = offerSchema.safeParse(parseJson(String(row.draft_data)));
  const published = row.published_data == null ? null : offerSchema.safeParse(parseJson(String(row.published_data)));
  const category = row.published_category == null ? null : offerCategorySchema.safeParse(row.published_category);
  if (!draft.success || (row.published_data != null && (!published || !published.success)) || (row.published_category != null && (!category || !category.success))) {
    throw new ContentError('INFRASTRUCTURE', 'An offer record is invalid');
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    draft: draft.data,
    published: published && published.success ? published.data : null,
    status: row.status as AdminOffer['status'],
    revision: Number(row.revision),
    publishedRevision: Number(row.published_revision),
    publishedAt: (row.published_at as string | null) ?? null,
    updatedAt: String(row.updated_at),
    createdAt: String(row.created_at),
    publishedCategory: category && category.success ? category.data : null,
    publishedFeatured: Number(row.published_featured) === 1,
    publishedPosition: Number(row.published_position),
  };
}

export async function getAdminPage(db: D1Database, slugValue: string): Promise<PageView> {
  return getPageView(db, parsePageSlug(slugValue));
}

export async function getAdminPages(db: D1Database) {
  const slugs = pageSlugSchema.options;
  const pages: PageView[] = [];
  for (const slug of slugs) pages.push(await getPageView(db, slug));
  return pages;
}

export async function getAuditLogs(db: D1Database, limit = 12): Promise<AdminAuditLog[]> {
  const bounded = Math.max(1, Math.min(50, Math.floor(limit)));
  const result = await db.prepare('SELECT id, actor, action, entity_type, entity_id, revision, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT ?1').bind(bounded).all<Record<string, unknown>>();
  return result.results.map((row) => ({
    id: String(row.id), actor: String(row.actor), action: String(row.action), entityType: String(row.entity_type), entityId: String(row.entity_id),
    revision: row.revision == null ? null : Number(row.revision), createdAt: String(row.created_at),
  }));
}

async function count(db: D1Database, sql: string, ...values: unknown[]) {
  const row = await db.prepare(sql).bind(...values).first<{ count: number }>();
  return row ? Number(row.count) : null;
}

export async function getAdminOverview(db: D1Database) {
  const [offers, enquiryCounts, media, activity, pages, recentEnquiries] = await Promise.all([
    count(db, "SELECT COUNT(*) AS count FROM offers WHERE status = 'published'"),
    getEnquiryCounts(db),
    count(db, 'SELECT COUNT(*) AS count FROM media WHERE archived_at IS NULL'),
    getAuditLogs(db, 8),
    getAdminPages(db),
    listEnquiries(db, { pageSize: 5 }),
  ]);
  return { pages, counts: { pages: pages.length, offers, enquiries: enquiryCounts.new, inProgressEnquiries: enquiryCounts.inProgress, resolvedEnquiries: enquiryCounts.resolved, notificationAttention: enquiryCounts.attention, media }, recentEnquiries: recentEnquiries.items, activity };
}

function mediaIds(value: unknown, output: Set<string>) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach((item) => mediaIds(item, output)); return; }
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'mediaId' || key === 'shareImageId') && typeof child === 'string') output.add(child);
    else mediaIds(child, output);
  }
}

export async function assertApprovedMedia(db: D1Database, values: unknown[]) {
  const ids = new Set<string>();
  values.forEach((value) => mediaIds(value, ids));
  if (ids.size === 0) return;
  const placeholders = [...ids].map((_, index) => `?${index + 1}`).join(', ');
  const result = await db.prepare(`SELECT id FROM media WHERE id IN (${placeholders}) AND approval_state = 'approved' AND archived_at IS NULL`).bind(...ids).all<{ id: string }>();
  if (result.results.length !== ids.size) throw new ContentError('VALIDATION', 'Every referenced image must be approved and available');
}

export async function saveSeoDraft(
  db: D1Database,
  options: {
    slug: PageSlug;
    data: unknown;
    expectedRevision: number;
    actor: string;
    targetKeyword?: string | null;
    secondaryKeywords?: string[] | null;
  },
) {
  const parsed = seoSchema.safeParse(options.data);
  if (!parsed.success) throw new ContentError('VALIDATION', parsed.error.issues[0]?.message ?? 'Invalid SEO metadata');
  if (!Number.isInteger(options.expectedRevision) || options.expectedRevision < 0) throw new ContentError('VALIDATION', 'A nonnegative expected revision is required');
  await assertApprovedMedia(db, [parsed.data]);
  const mutationId = id();
  const changedAt = now();
  const nextRevision = options.expectedRevision + 1;
  const updateKeywords = options.targetKeyword !== undefined || options.secondaryKeywords !== undefined;
  const updateStatement = updateKeywords
    ? db
        .prepare(
          'UPDATE pages SET draft_seo = ?1, target_keyword = COALESCE(?2, target_keyword), secondary_keywords = COALESCE(?3, secondary_keywords), revision = revision + 1, updated_at = ?4, updated_by = ?5, last_mutation_id = ?6 WHERE slug = ?7 AND revision = ?8',
        )
        .bind(
          toJson(parsed.data),
          options.targetKeyword !== undefined ? (options.targetKeyword?.trim() || '') : null,
          options.secondaryKeywords !== undefined ? toJson(options.secondaryKeywords ?? []) : null,
          changedAt,
          options.actor,
          mutationId,
          options.slug,
          options.expectedRevision,
        )
    : db
        .prepare('UPDATE pages SET draft_seo = ?1, revision = revision + 1, updated_at = ?2, updated_by = ?3, last_mutation_id = ?4 WHERE slug = ?5 AND revision = ?6')
        .bind(toJson(parsed.data), changedAt, options.actor, mutationId, options.slug, options.expectedRevision);
  const results = await db.batch([
    updateStatement,
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, revision, ?6 FROM pages WHERE slug = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(id(), options.actor, 'page.seo.save', 'page', options.slug, changedAt, nextRevision, mutationId),
  ]);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'The page changed; reload before saving SEO');
  return { revision: nextRevision };
}

export async function listOffers(db: D1Database, filters: { category?: string; status?: string; page?: number; pageSize?: number } = {}) {
  const category = filters.category && filters.category !== 'all' ? offerCategorySchema.safeParse(filters.category) : null;
  if (filters.category && filters.category !== 'all' && !category?.success) throw new ContentError('VALIDATION', 'Unknown offer category');
  const status = filters.status && filters.status !== 'all' ? filters.status : null;
  if (status && !['draft', 'published', 'archived'].includes(status)) throw new ContentError('VALIDATION', 'Unknown offer status');
  const pageSize = Math.max(1, Math.min(50, Math.floor(filters.pageSize ?? 50)));
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const conditions: string[] = [];
  const values: unknown[] = [];
  if (category?.success) { values.push(category.data); conditions.push(`((status = 'published' AND published_category = ?${values.length}) OR (status != 'published' AND json_extract(draft_data, '$.category') = ?${values.length}))`); }
  if (status) { values.push(status); conditions.push(`status = ?${values.length}`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const total = await count(db, `SELECT COUNT(*) AS count FROM offers ${where}`, ...values);
  values.push(pageSize, (page - 1) * pageSize);
  const result = await db.prepare(`SELECT * FROM offers ${where} ORDER BY CASE status WHEN 'published' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, updated_at DESC, id ASC LIMIT ?${values.length - 1} OFFSET ?${values.length}`).bind(...values).all<Record<string, unknown>>();
  return { items: result.results.map(parseOffer), page, pageSize, total };
}

export async function getOffer(db: D1Database, offerId: string) {
  const row = await db.prepare('SELECT * FROM offers WHERE id = ?1').bind(offerId).first<Record<string, unknown>>();
  if (!row) throw new ContentError('NOT_FOUND', 'Offer not found');
  return parseOffer(row);
}

function offerPayload(data: unknown) {
  const parsed = offerSchema.safeParse(data);
  if (!parsed.success) throw new ContentError('VALIDATION', parsed.error.issues[0]?.message ?? 'The offer content is invalid');
  return parsed.data;
}

export async function createOffer(db: D1Database, options: { slug: string; data: unknown; actor: string }) {
  const slug = offerSlugSchema.safeParse(options.slug);
  if (!slug.success) throw new ContentError('VALIDATION', 'The offer slug must be a lowercase URL-safe identifier');
  const data = offerPayload(options.data);
  await assertApprovedMedia(db, [data]);
  const offerId = id();
  const createdAt = now();
  try {
    const results = await db.batch([
      db.prepare('INSERT INTO offers (id, slug, draft_data, published_data, published_category, published_featured, published_position, status, revision, published_revision, created_at, updated_at, published_at, last_mutation_id) VALUES (?1, ?2, ?3, NULL, NULL, 0, 0, \'draft\', 0, 0, ?4, ?4, NULL, NULL)').bind(offerId, slug.data, toJson(data), createdAt),
      db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM offers WHERE id = ?5').bind(id(), options.actor, 'offer.create', 'offer', offerId, createdAt),
    ]);
    if (changes(results[0]) !== 1) throw new ContentError('INFRASTRUCTURE', 'The offer could not be created');
  } catch (error) {
    if (error instanceof ContentError) throw error;
    if (String(error).toLowerCase().includes('unique')) throw new ContentError('CONFLICT', 'That offer slug is already in use');
    throw new ContentError('INFRASTRUCTURE', 'The offer could not be created');
  }
  return { id: offerId, revision: 0 };
}

export async function saveOfferDraft(db: D1Database, options: { id: string; slug?: string; data: unknown; expectedRevision: number; actor: string }) {
  const data = offerPayload(options.data);
  await assertApprovedMedia(db, [data]);
  const current = await getOffer(db, options.id);
  const slug = options.slug ?? current.slug;
  if (current.published && slug !== current.slug) throw new ContentError('VALIDATION', 'A published offer slug cannot be changed');
  const validSlug = offerSlugSchema.safeParse(slug);
  if (!validSlug.success) throw new ContentError('VALIDATION', 'The offer slug is invalid');
  const mutationId = id();
  const changedAt = now();
  const nextRevision = options.expectedRevision + 1;
  try {
    const results = await db.batch([
      db.prepare('UPDATE offers SET slug = ?1, draft_data = ?2, revision = revision + 1, updated_at = ?3, last_mutation_id = ?4 WHERE id = ?5 AND revision = ?6').bind(validSlug.data, toJson(data), changedAt, mutationId, options.id, options.expectedRevision),
      db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM offers WHERE id = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(id(), options.actor, 'offer.draft.save', 'offer', options.id, changedAt, nextRevision, mutationId),
    ]);
    if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'The offer changed; reload before saving');
  } catch (error) {
    if (error instanceof ContentError) throw error;
    if (String(error).toLowerCase().includes('unique')) throw new ContentError('CONFLICT', 'That offer slug is already in use');
    throw new ContentError('INFRASTRUCTURE', 'The offer could not be saved');
  }
  return { revision: nextRevision };
}

export async function publishOffer(db: D1Database, options: { id: string; expectedRevision: number; actor: string }) {
  const current = await getOffer(db, options.id);
  if (current.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The offer changed; reload before publishing');
  await assertApprovedMedia(db, [current.draft]);
  const mutationId = id();
  const changedAt = now();
  const mediaGuard = createMediaEligibilityGuard([current.draft], 8);
  const mediaPromotion = createMediaPromotionStatement(db, [current.draft], { table: 'offers', id: options.id, revision: options.expectedRevision, mutationId }, changedAt);
  try {
    const results = await db.batch([
      db.prepare(`UPDATE offers SET published_data = draft_data, published_category = ?1, published_featured = ?2, published_position = ?3, status = 'published', published_revision = revision, published_at = ?4, updated_at = ?4, last_mutation_id = ?5 WHERE id = ?6 AND revision = ?7 AND ${mediaGuard.sql}`).bind(current.draft.category, current.draft.featured ? 1 : 0, current.draft.position, changedAt, mutationId, options.id, options.expectedRevision, ...mediaGuard.values),
      ...(mediaPromotion ? [mediaPromotion] : []),
      db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM offers WHERE id = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(id(), options.actor, 'offer.publish', 'offer', options.id, changedAt, options.expectedRevision, mutationId),
    ]);
    if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'The offer changed; reload before publishing');
  } catch (error) {
    if (error instanceof ContentError) throw error;
    if (String(error).toLowerCase().includes('unique')) throw new ContentError('CONFLICT', 'Only one published homepage offer can be featured');
    throw new ContentError('INFRASTRUCTURE', 'The offer could not be published');
  }
  return { publishedRevision: options.expectedRevision };
}

export async function changeOfferPublication(db: D1Database, options: { id: string; expectedRevision: number; actor: string; archive: boolean }) {
  const current = await getOffer(db, options.id);
  if (current.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The offer changed; reload before updating its publication');
  const mutationId = id();
  const changedAt = now();
  const status = options.archive ? 'archived' : 'draft';
  const action = options.archive ? 'offer.archive' : 'offer.unpublish';
  const results = await db.batch([
    db.prepare('UPDATE offers SET published_data = NULL, published_category = NULL, published_featured = 0, published_position = 0, status = ?1, published_at = NULL, revision = revision + 1, updated_at = ?2, last_mutation_id = ?3 WHERE id = ?4 AND revision = ?5').bind(status, changedAt, mutationId, options.id, options.expectedRevision),
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM offers WHERE id = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(id(), options.actor, action, 'offer', options.id, changedAt, options.expectedRevision + 1, mutationId),
  ]);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'The offer changed; reload before updating its publication');
  return { revision: options.expectedRevision + 1, status };
}

export async function getAdminSettings(db: D1Database) {
  const row = await db.prepare('SELECT value, revision, updated_at, updated_by FROM site_settings WHERE key = ?1').bind('public_company').first<Record<string, unknown>>();
  if (!row) return { data: null as CompanySettings | null, revision: 0, updatedAt: null as string | null, updatedBy: null as string | null };
  const parsed = companySettingsSchema.safeParse(parseJson(String(row.value)));
  if (!parsed.success) throw new ContentError('INFRASTRUCTURE', 'Company settings are invalid');
  return { data: parsed.data, revision: Number(row.revision), updatedAt: String(row.updated_at), updatedBy: (row.updated_by as string | null) ?? null };
}

export async function saveAdminSettings(db: D1Database, options: { data: unknown; expectedRevision: number; actor: string }) {
  const parsed = companySettingsSchema.safeParse(options.data);
  if (!parsed.success) throw new ContentError('VALIDATION', parsed.error.issues[0]?.message ?? 'Company settings are invalid');
  const current = await getAdminSettings(db);
  const changedAt = now();
  const mutationId = id();
  const nextRevision = options.expectedRevision + 1;
  const statements = current.data == null
    ? [
      db.prepare('INSERT INTO site_settings (key, value, revision, updated_at, updated_by, last_mutation_id) SELECT ?1, ?2, 1, ?3, ?4, ?5 WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = ?1)').bind('public_company', toJson(parsed.data), changedAt, options.actor, mutationId),
      db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, 1, ?6 FROM site_settings WHERE key = ?5 AND revision = 1 AND last_mutation_id = ?7').bind(id(), options.actor, 'settings.update', 'settings', 'public_company', changedAt, mutationId),
    ]
    : [
      db.prepare('UPDATE site_settings SET value = ?1, revision = revision + 1, updated_at = ?2, updated_by = ?3, last_mutation_id = ?4 WHERE key = ?5 AND revision = ?6').bind(toJson(parsed.data), changedAt, options.actor, mutationId, 'public_company', options.expectedRevision),
      db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, key, revision, ?6 FROM site_settings WHERE key = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(id(), options.actor, 'settings.update', 'settings', 'public_company', changedAt, nextRevision, mutationId),
    ];
  if (current.data == null && options.expectedRevision !== 0) throw new ContentError('CONFLICT', 'Company settings changed; reload before saving');
  const results = await db.batch(statements);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'Company settings changed; reload before saving');
  return { revision: nextRevision };
}

export async function getAdminPageWithOffers(db: D1Database, slugValue: string) {
  const slug = parsePageSlug(slugValue);
  const page = await getPageView(db, slug);
  const category: OfferCategory | undefined = slug === 'home' || slug === 'contact' || slug === 'education' ? undefined : slug;
  return { page, offers: await getPublishedOffers(db, category) };
}

export function validateDraftSections(slug: PageSlug, page: PageView) {
  for (const section of page.sections) {
    const definition = (validateSectionData as unknown) && section;
    void definition;
    const parsed = validateSectionData(slug, section.sectionKey, section.draftData);
    if (!parsed.success) throw new ContentError('VALIDATION', typeof parsed.error === 'string' ? parsed.error : parsed.error.issues[0]?.message ?? 'The draft contains invalid content');
  }
}

export type { AppEnv, AdminOffer, StoredPage };
