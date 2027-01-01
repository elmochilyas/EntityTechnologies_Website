import {
  cmsEntryTypeSchema,
  entrySlugSchema,
  isAllowedEntrySlug,
  secondaryKeywordsSchema,
  validateCmsEntryData,
  type CmsEntryRecord,
  type CmsEntryStatus,
  type CmsEntryType,
} from '../../content/schemas/cms-entries';
import { seoSchema } from '../../content/schemas/contracts';
import { ContentError } from '../content/repository';
import { parseJson, toJson } from '../db/json';
import { createMediaEligibilityGuard, createMediaPromotionStatement } from '../media/repository';

const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const changes = (result: D1Result | undefined) => Number(result?.meta?.changes ?? 0);

function collectMediaIds(value: unknown, output: Set<string>) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectMediaIds(item, output));
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'mediaId' || key === 'shareImageId') && typeof child === 'string') output.add(child);
    else collectMediaIds(child, output);
  }
}

async function assertApprovedMedia(db: D1Database, values: unknown[]) {
  const ids = new Set<string>();
  values.forEach((v) => collectMediaIds(v, ids));
  if (!ids.size) return;
  const placeholders = [...ids].map((_, i) => `?${i + 1}`).join(', ');
  const rows = await db
    .prepare(`SELECT id FROM media WHERE id IN (${placeholders}) AND approval_state = 'approved' AND archived_at IS NULL`)
    .bind(...ids)
    .all<{ id: string }>();
  if (rows.results.length !== ids.size) {
    throw new ContentError('VALIDATION', 'Every referenced image must be approved and available');
  }
}

function rowToEntry<TData = unknown>(row: Record<string, unknown>): CmsEntryRecord<TData> {
  const secondaryRaw = row.secondary_keywords ? parseJson(String(row.secondary_keywords)) : [];
  const secondaryKeywords = Array.isArray(secondaryRaw)
    ? secondaryRaw.filter((k): k is string => typeof k === 'string')
    : [];
  return {
    id: String(row.id),
    slug: String(row.slug),
    entryType: cmsEntryTypeSchema.parse(row.entry_type),
    parentPillar: (row.parent_pillar as CmsEntryRecord['parentPillar']) ?? null,
    status: row.status as CmsEntryStatus,
    draftSeo: seoSchema.parse(parseJson(String(row.draft_seo))),
    publishedSeo: row.published_seo ? seoSchema.parse(parseJson(String(row.published_seo))) : null,
    draftData: parseJson(String(row.draft_data)) as TData,
    publishedData: row.published_data ? (parseJson(String(row.published_data)) as TData) : null,
    targetKeyword: row.target_keyword == null ? null : String(row.target_keyword),
    secondaryKeywords,
    revision: Number(row.revision),
    publishedRevision: Number(row.published_revision),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    publishedAt: row.published_at == null ? null : String(row.published_at),
    contentModifiedAt: row.content_modified_at == null ? null : String(row.content_modified_at),
    updatedBy: row.updated_by == null ? null : String(row.updated_by),
  };
}

export async function getPublishedCmsEntry<TData = unknown>(
  db: D1Database,
  entryType: CmsEntryType,
  slug: string,
): Promise<CmsEntryRecord<TData> | null> {
  const parsedSlug = entrySlugSchema.safeParse(slug);
  if (!parsedSlug.success) return null;
  try {
    const row = await db
      .prepare(
        "SELECT * FROM cms_entries WHERE entry_type = ?1 AND slug = ?2 AND status = 'published' AND published_data IS NOT NULL AND published_seo IS NOT NULL",
      )
      .bind(entryType, parsedSlug.data)
      .first<Record<string, unknown>>();
    if (!row) return null;
    const entry = rowToEntry<TData>(row);
    const dataCheck = validateCmsEntryData(entryType, entry.publishedData);
    if (!dataCheck.success) return null;
    return { ...entry, publishedData: dataCheck.data as TData };
  } catch {
    return null;
  }
}

export async function listPublishedCmsEntries<TData = unknown>(
  db: D1Database,
  entryType?: CmsEntryType,
): Promise<Array<CmsEntryRecord<TData>>> {
  try {
    const result = entryType
      ? await db
          .prepare(
            "SELECT * FROM cms_entries WHERE entry_type = ?1 AND status = 'published' AND published_data IS NOT NULL AND published_seo IS NOT NULL ORDER BY published_at DESC, slug ASC",
          )
          .bind(entryType)
          .all<Record<string, unknown>>()
      : await db
          .prepare(
            "SELECT * FROM cms_entries WHERE status = 'published' AND published_data IS NOT NULL AND published_seo IS NOT NULL ORDER BY entry_type ASC, slug ASC",
          )
          .all<Record<string, unknown>>();
    const valid: Array<CmsEntryRecord<TData>> = [];
    for (const row of result.results) {
      const entry = rowToEntry<TData>(row);
      const dataCheck = validateCmsEntryData(entry.entryType, entry.publishedData);
      if (!dataCheck.success) continue;
      valid.push({ ...entry, publishedData: dataCheck.data as TData });
    }
    return valid;
  } catch {
    return [];
  }
}

export async function listAdminCmsEntries(
  db: D1Database,
  filters: { entryType?: string; status?: string } = {},
): Promise<CmsEntryRecord[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (filters.entryType && filters.entryType !== 'all') {
    const parsed = cmsEntryTypeSchema.safeParse(filters.entryType);
    if (!parsed.success) throw new ContentError('VALIDATION', 'Unknown entry type');
    params.push(parsed.data);
    conditions.push(`entry_type = ?${params.length}`);
  }
  if (filters.status && filters.status !== 'all') {
    if (!['draft', 'published', 'archived'].includes(filters.status)) {
      throw new ContentError('VALIDATION', 'Unknown entry status');
    }
    params.push(filters.status);
    conditions.push(`status = ?${params.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await db
    .prepare(`SELECT * FROM cms_entries ${where} ORDER BY entry_type ASC, CASE status WHEN 'published' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, updated_at DESC, slug ASC`)
    .bind(...params)
    .all<Record<string, unknown>>();
  return result.results.map((r) => rowToEntry(r));
}

export async function getAdminCmsEntry(db: D1Database, id: string): Promise<CmsEntryRecord> {
  const row = await db.prepare('SELECT * FROM cms_entries WHERE id = ?1').bind(id).first<Record<string, unknown>>();
  if (!row) throw new ContentError('NOT_FOUND', 'Entry not found');
  return rowToEntry(row);
}

export async function createCmsEntry(
  db: D1Database,
  options: {
    entryType: CmsEntryType;
    slug: string;
    parentPillar?: 'access-control' | 'cloud-solutions' | 'it-infrastructure' | null;
    seo: unknown;
    data: unknown;
    targetKeyword?: string | null;
    secondaryKeywords?: string[] | null;
    actor: string;
  },
) {
  if (!isAllowedEntrySlug(options.entryType, options.slug)) {
    throw new ContentError('VALIDATION', 'Slug is invalid or reserved for a core route');
  }
  const seo = seoSchema.safeParse(options.seo);
  if (!seo.success) throw new ContentError('VALIDATION', seo.error.issues[0]?.message ?? 'SEO metadata is invalid');
  const data = validateCmsEntryData(options.entryType, options.data);
  if (!data.success) throw new ContentError('VALIDATION', data.error.issues[0]?.message ?? 'Entry content is invalid');
  const secondary = secondaryKeywordsSchema.safeParse(options.secondaryKeywords ?? []);
  if (!secondary.success) throw new ContentError('VALIDATION', 'Secondary keywords are invalid');

  await assertApprovedMedia(db, [seo.data, data.data]);
  const id = newId();
  const timestamp = now();
  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO cms_entries
            (id, slug, entry_type, parent_pillar, status, draft_seo, published_seo, draft_data, published_data, target_keyword, secondary_keywords, revision, published_revision, created_at, updated_at, published_at, content_modified_at, updated_by, last_mutation_id)
           VALUES (?1, ?2, ?3, ?4, 'draft', ?5, NULL, ?6, NULL, ?7, ?8, 0, 0, ?9, ?9, NULL, NULL, ?10, NULL)`,
        )
        .bind(
          id,
          options.slug,
          options.entryType,
          options.parentPillar ?? null,
          toJson(seo.data),
          toJson(data.data),
          options.targetKeyword?.trim() || null,
          toJson(secondary.data ?? []),
          timestamp,
          options.actor,
        ),
      db
        .prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6)')
        .bind(newId(), options.actor, 'cms_entry.create', options.entryType, id, timestamp),
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes('unique')) {
      throw new ContentError('CONFLICT', 'An entry with that type and slug already exists');
    }
    throw new ContentError('INFRASTRUCTURE', 'Could not create entry');
  }
  return { id, revision: 0 };
}

export async function saveCmsEntryDraft(
  db: D1Database,
  options: {
    id: string;
    expectedRevision: number;
    seo: unknown;
    data: unknown;
    parentPillar?: 'access-control' | 'cloud-solutions' | 'it-infrastructure' | null;
    targetKeyword?: string | null;
    secondaryKeywords?: string[] | null;
    actor: string;
  },
) {
  const current = await getAdminCmsEntry(db, options.id);
  const seo = seoSchema.safeParse(options.seo);
  if (!seo.success) throw new ContentError('VALIDATION', seo.error.issues[0]?.message ?? 'SEO metadata is invalid');
  const data = validateCmsEntryData(current.entryType, options.data);
  if (!data.success) throw new ContentError('VALIDATION', data.error.issues[0]?.message ?? 'Entry content is invalid');
  const secondary = secondaryKeywordsSchema.safeParse(options.secondaryKeywords ?? []);
  if (!secondary.success) throw new ContentError('VALIDATION', 'Secondary keywords are invalid');

  await assertApprovedMedia(db, [seo.data, data.data]);
  const mutationId = newId();
  const timestamp = now();
  const nextRevision = options.expectedRevision + 1;
  const results = await db.batch([
    db
      .prepare(
        `UPDATE cms_entries
         SET parent_pillar = ?1, draft_seo = ?2, draft_data = ?3, target_keyword = ?4, secondary_keywords = ?5,
             revision = revision + 1, updated_at = ?6, updated_by = ?7, last_mutation_id = ?8
         WHERE id = ?9 AND revision = ?10`,
      )
      .bind(
        options.parentPillar !== undefined ? options.parentPillar : current.parentPillar,
        toJson(seo.data),
        toJson(data.data),
        options.targetKeyword !== undefined ? (options.targetKeyword?.trim() || null) : current.targetKeyword,
        toJson(secondary.data ?? current.secondaryKeywords),
        timestamp,
        options.actor,
        mutationId,
        options.id,
        options.expectedRevision,
      ),
    db
      .prepare(
        `INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at)
         SELECT ?1, ?2, 'cms_entry.draft.save', entry_type, id, revision, ?3
         FROM cms_entries WHERE id = ?4 AND revision = ?5 AND last_mutation_id = ?6`,
      )
      .bind(newId(), options.actor, timestamp, options.id, nextRevision, mutationId),
  ]);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'This entry changed; reload before saving again');
  return { revision: nextRevision };
}

export async function publishCmsEntry(
  db: D1Database,
  options: { id: string; expectedRevision: number; actor: string },
) {
  const current = await getAdminCmsEntry(db, options.id);
  if (current.revision !== options.expectedRevision) {
    throw new ContentError('CONFLICT', 'This entry changed; reload before publishing');
  }
  const seo = seoSchema.safeParse(current.draftSeo);
  if (!seo.success) throw new ContentError('VALIDATION', 'Draft SEO metadata is invalid');
  const data = validateCmsEntryData(current.entryType, current.draftData);
  if (!data.success) throw new ContentError('VALIDATION', data.error.issues[0]?.message ?? 'Draft content is invalid');

  await assertApprovedMedia(db, [seo.data, data.data]);
  const draftSeoJson = toJson(seo.data);
  const draftDataJson = toJson(data.data);
  const prevPublishedSeoJson = current.publishedSeo ? toJson(current.publishedSeo) : null;
  const prevPublishedDataJson = current.publishedData ? toJson(current.publishedData) : null;
  const contentChanged = draftSeoJson !== prevPublishedSeoJson || draftDataJson !== prevPublishedDataJson;

  const mutationId = newId();
  const timestamp = now();
  const publishedAt = current.publishedAt ?? timestamp;
  const contentModifiedAt = contentChanged || !current.contentModifiedAt ? timestamp : current.contentModifiedAt;

  const mediaGuard = createMediaEligibilityGuard([seo.data, data.data], 8);
  const mediaPromotion = createMediaPromotionStatement(
    db,
    [seo.data, data.data],
    { table: 'pages', id: current.slug, revision: options.expectedRevision, mutationId },
    timestamp,
  );
  // Note: media promotion references pages table guard; for cms_entries use a safe conditional update directly.
  void mediaPromotion;

  const results = await db.batch([
    db
      .prepare(
        `UPDATE cms_entries
         SET published_seo = draft_seo,
             published_data = draft_data,
             status = 'published',
             published_revision = revision,
             published_at = ?1,
             content_modified_at = ?2,
             updated_at = ?3,
             updated_by = ?4,
             last_mutation_id = ?5
         WHERE id = ?6 AND revision = ?7 AND ${mediaGuard.sql}`,
      )
      .bind(publishedAt, contentModifiedAt, timestamp, options.actor, mutationId, options.id, options.expectedRevision, ...mediaGuard.values),
    db
      .prepare(
        `INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at)
         SELECT ?1, ?2, 'cms_entry.publish', entry_type, id, revision, ?3
         FROM cms_entries WHERE id = ?4 AND revision = ?5 AND last_mutation_id = ?6`,
      )
      .bind(newId(), options.actor, timestamp, options.id, options.expectedRevision, mutationId),
  ]);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'This entry changed; reload before publishing');
  return {
    publishedRevision: options.expectedRevision,
    entryType: current.entryType,
    slug: current.slug,
    contentModifiedAt,
  };
}

export async function changeCmsEntryStatus(
  db: D1Database,
  options: { id: string; expectedRevision: number; status: 'draft' | 'archived'; actor: string },
) {
  const current = await getAdminCmsEntry(db, options.id);
  if (current.revision !== options.expectedRevision) {
    throw new ContentError('CONFLICT', 'This entry changed; reload before updating status');
  }
  const mutationId = newId();
  const timestamp = now();
  const nextRevision = options.expectedRevision + 1;
  const action = options.status === 'archived' ? 'cms_entry.archive' : 'cms_entry.unpublish';
  const results = await db.batch([
    db
      .prepare(
        `UPDATE cms_entries
         SET status = ?1, published_seo = NULL, published_data = NULL, revision = revision + 1,
             updated_at = ?2, updated_by = ?3, last_mutation_id = ?4
         WHERE id = ?5 AND revision = ?6`,
      )
      .bind(options.status, timestamp, options.actor, mutationId, options.id, options.expectedRevision),
    db
      .prepare(
        `INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at)
         SELECT ?1, ?2, ?3, entry_type, id, revision, ?4
         FROM cms_entries WHERE id = ?5 AND revision = ?6 AND last_mutation_id = ?7`,
      )
      .bind(newId(), options.actor, action, timestamp, options.id, nextRevision, mutationId),
  ]);
  if (changes(results[0]) !== 1) throw new ContentError('CONFLICT', 'This entry changed; reload before updating status');
  return { revision: nextRevision, entryType: current.entryType, slug: current.slug, status: options.status };
}
