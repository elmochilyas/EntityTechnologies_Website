import { z } from 'zod';
import { ContentError } from '../content/repository';
import type { AdminMedia } from '../db/types';

const uuidSchema = z.string().uuid();
const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();

function changes(result: D1Result | undefined) { return Number(result?.meta?.changes ?? 0); }

function rowToMedia(row: Record<string, unknown>): AdminMedia {
  return {
    id: String(row.id), mimeType: String(row.mime_type), byteSize: Number(row.byte_size), width: Number(row.width), height: Number(row.height),
    altText: String(row.alt_text), sourceNote: (row.source_note as string | null) ?? null, approvalState: row.approval_state as AdminMedia['approvalState'],
    publicAt: (row.public_at as string | null) ?? null, archivedAt: (row.archived_at as string | null) ?? null, createdAt: String(row.created_at), createdBy: String(row.created_by), revision: Number(row.revision ?? 0),
  };
}

function validateId(value: string) { const parsed = uuidSchema.safeParse(value); if (!parsed.success) throw new ContentError('NOT_FOUND', 'Media asset not found'); return parsed.data; }

const jsonReferenceSql = (column: string, parameter: string) => `EXISTS (SELECT 1 FROM json_tree(${column}) AS tree WHERE tree.key IN ('mediaId', 'shareImageId') AND tree.value = ${parameter})`;
const usageSql = (table: 'page_sections' | 'pages' | 'offers' | 'cms_entries', parameter: string) => {
  if (table === 'page_sections') return [jsonReferenceSql('page_sections.draft_data', parameter), jsonReferenceSql('page_sections.published_data', parameter)].join(' OR ');
  if (table === 'pages') return [jsonReferenceSql('pages.draft_seo', parameter), jsonReferenceSql('pages.published_seo', parameter)].join(' OR ');
  if (table === 'cms_entries') return [jsonReferenceSql('cms_entries.draft_data', parameter), jsonReferenceSql('cms_entries.published_data', parameter), jsonReferenceSql('cms_entries.draft_seo', parameter), jsonReferenceSql('cms_entries.published_seo', parameter)].join(' OR ');
  return [jsonReferenceSql('offers.draft_data', parameter), jsonReferenceSql('offers.published_data', parameter)].join(' OR ');
};

async function isUsedInCmsEntries(db: D1Database, mediaId: string): Promise<boolean> {
  try {
    return Boolean(await db.prepare(`SELECT 1 AS used FROM cms_entries WHERE ${usageSql('cms_entries', '?1')} LIMIT 1`).bind(mediaId).first());
  } catch (error) {
    if (String(error).toLowerCase().includes('no such table')) return false;
    throw error;
  }
}

export async function getMedia(db: D1Database, mediaId: string, options: { publicOnly?: boolean } = {}) {
  const id = validateId(mediaId);
  const row = await db.prepare(`SELECT * FROM media WHERE id = ?1${options.publicOnly ? " AND approval_state = 'approved' AND public_at IS NOT NULL AND archived_at IS NULL" : ''}`).bind(id).first<Record<string, unknown>>();
  if (!row) throw new ContentError('NOT_FOUND', 'Media asset not found');
  return rowToMedia(row);
}

export async function getMediaForStorage(db: D1Database, mediaId: string, options: { publicOnly?: boolean } = {}) {
  const id = validateId(mediaId);
  const row = await db.prepare(`SELECT * FROM media WHERE id = ?1${options.publicOnly ? " AND approval_state = 'approved' AND public_at IS NOT NULL AND archived_at IS NULL" : ''}`).bind(id).first<Record<string, unknown>>();
  if (!row) throw new ContentError('NOT_FOUND', 'Media asset not found');
  return { ...rowToMedia(row), storageKey: String(row.storage_key) };
}

export async function listMedia(db: D1Database, filters: { status?: string; search?: string; page?: number; pageSize?: number } = {}) {
  const status = filters.status && filters.status !== 'all' ? filters.status : undefined;
  if (status && !['draft', 'approved', 'published', 'archived'].includes(status)) throw new ContentError('VALIDATION', 'Unknown media filter');
  const pageSize = Math.max(1, Math.min(50, Math.floor(filters.pageSize ?? 50)));
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const conditions: string[] = []; const values: unknown[] = [];
  if (status === 'archived') conditions.push('archived_at IS NOT NULL');
  else conditions.push('archived_at IS NULL');
  if (status === 'draft') conditions.push("approval_state = 'draft'");
  if (status === 'approved') conditions.push("approval_state = 'approved' AND public_at IS NULL");
  if (status === 'published') conditions.push("approval_state = 'approved' AND public_at IS NOT NULL");
  if (filters.search?.trim()) { values.push(`%${filters.search.trim().slice(0, 80).replace(/[%_\\]/g, '\\$&')}%`); conditions.push(`(alt_text LIKE ?${values.length} ESCAPE '\\' OR source_note LIKE ?${values.length} ESCAPE '\\')`); }
  const where = `WHERE ${conditions.join(' AND ')}`;
  const total = await db.prepare(`SELECT COUNT(*) AS count FROM media ${where}`).bind(...values).first<{ count: number }>();
  const pageParam = values.length + 1; const offsetParam = values.length + 2;
  const result = await db.prepare(`SELECT * FROM media ${where} ORDER BY created_at DESC, id DESC LIMIT ?${pageParam} OFFSET ?${offsetParam}`).bind(...values, pageSize, (page - 1) * pageSize).all<Record<string, unknown>>();
  const items = await Promise.all(result.results.map(async (row) => {
    const item = rowToMedia(row);
    const used = await db.prepare(`SELECT 1 AS used FROM page_sections WHERE ${usageSql('page_sections', '?1')} LIMIT 1`).bind(item.id).first<{ used: number }>();
    const usedElsewhere = used?.used === 1
      || Boolean(await db.prepare(`SELECT 1 AS used FROM pages WHERE ${usageSql('pages', '?1')} LIMIT 1`).bind(item.id).first())
      || Boolean(await db.prepare(`SELECT 1 AS used FROM offers WHERE ${usageSql('offers', '?1')} LIMIT 1`).bind(item.id).first())
      || (await isUsedInCmsEntries(db, item.id));
    return { ...item, used: usedElsewhere };
  }));
  return { items, page, pageSize, total: Number(total?.count ?? 0) };
}

export async function createMedia(db: D1Database, options: { id: string; storageKey: string; mimeType: AdminMedia['mimeType']; byteSize: number; width: number; height: number; altText: string; sourceNote: string | null; createdBy: string }) {
  const createdAt = now();
  try {
    const result = await db.prepare('INSERT INTO media (id, storage_key, mime_type, byte_size, width, height, alt_text, source_note, approval_state, public_at, archived_at, created_at, created_by, revision, last_mutation_id) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, \'draft\', NULL, NULL, ?9, ?10, 0, NULL)').bind(options.id, options.storageKey, options.mimeType, options.byteSize, options.width, options.height, options.altText, options.sourceNote, createdAt, options.createdBy).run();
    if (changes(result as D1Result) !== 1) throw new Error('insert');
  } catch { throw new ContentError('INFRASTRUCTURE', 'The media record could not be created'); }
  return getMedia(db, options.id);
}

export async function updateMedia(db: D1Database, options: { id: string; expectedRevision: number; altText: string; sourceNote: string | null; approve: boolean; rightsAcknowledged?: boolean; confidentialityAcknowledged?: boolean; publicationAcknowledged?: boolean; actor: string }) {
  const current = await getMedia(db, options.id);
  if (current.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The media asset changed; reload before saving');
  if (options.approve && (!options.sourceNote || options.sourceNote.trim().length < 3)) throw new ContentError('VALIDATION', 'Source and usage information is required before approval');
  if (options.approve && !(options.rightsAcknowledged && options.confidentialityAcknowledged && options.publicationAcknowledged)) throw new ContentError('VALIDATION', 'Approval acknowledgements are required');
  if (!options.approve && current.publicAt) throw new ContentError('CONFLICT', 'A publicly released image cannot be unapproved');
  const mutationId = newId(); const changedAt = now(); const nextState = options.approve ? 'approved' : 'draft';
  const result = await db.batch([
    db.prepare('UPDATE media SET alt_text = ?1, source_note = ?2, approval_state = ?3, revision = revision + 1, last_mutation_id = ?4 WHERE id = ?5 AND revision = ?6 AND archived_at IS NULL').bind(options.altText.trim(), options.sourceNote?.trim() || null, nextState, mutationId, options.id, options.expectedRevision),
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM media WHERE id = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(newId(), options.actor, options.approve ? 'media.approve' : 'media.update', 'media', options.id, changedAt, options.expectedRevision + 1, mutationId),
  ]);
  if (changes(result[0]) !== 1) throw new ContentError('CONFLICT', 'The media asset changed; reload before saving');
  return { revision: options.expectedRevision + 1 };
}

export async function archiveMedia(db: D1Database, options: { id: string; expectedRevision: number; actor: string }) {
  validateId(options.id);
  if (await isUsedInCmsEntries(db, options.id)) {
    throw new ContentError('CONFLICT', 'This media asset is still referenced and cannot be archived');
  }
  const mutationId = newId(); const changedAt = now();
  const sectionsReference = usageSql('page_sections', '?3');
  const pagesReference = usageSql('pages', '?3');
  const offersReference = usageSql('offers', '?3');
  const result = await db.batch([
    db.prepare(`UPDATE media SET archived_at = ?1, revision = revision + 1, last_mutation_id = ?2 WHERE id = ?3 AND revision = ?4 AND archived_at IS NULL AND NOT EXISTS (SELECT 1 FROM page_sections WHERE ${sectionsReference}) AND NOT EXISTS (SELECT 1 FROM pages WHERE ${pagesReference}) AND NOT EXISTS (SELECT 1 FROM offers WHERE ${offersReference})`).bind(changedAt, mutationId, options.id, options.expectedRevision),
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, revision, ?6 FROM media WHERE id = ?5 AND revision = ?7 AND last_mutation_id = ?8').bind(newId(), options.actor, 'media.archive', 'media', options.id, changedAt, options.expectedRevision + 1, mutationId),
  ]);
  if (changes(result[0]) !== 1) {
    const current = await getMedia(db, options.id);
    if (current.revision !== options.expectedRevision) throw new ContentError('CONFLICT', 'The media asset changed; reload before archiving');
    throw new ContentError('CONFLICT', 'This media asset is still referenced and cannot be archived');
  }
  return { revision: options.expectedRevision + 1 };
}

export async function promotePublishedMedia(db: D1Database, values: unknown[], guard: { table: 'pages' | 'offers' | 'cms_entries'; id: string; revision: number; mutationId: string }, releasedAt: string) {
  const statement = createMediaPromotionStatement(db, values, guard, releasedAt);
  if (statement) await statement.run();
}

function collectMediaIds(values: unknown[]) {
  const ids = new Set<string>();
  const collect = (value: unknown) => { if (!value || typeof value !== 'object') return; if (Array.isArray(value)) { value.forEach(collect); return; } for (const [key, child] of Object.entries(value)) { if ((key === 'mediaId' || key === 'shareImageId') && typeof child === 'string') ids.add(child); else collect(child); } };
  values.forEach(collect);
  return [...ids];
}

export function createMediaEligibilityGuard(values: unknown[], parameterStart: number) {
  const ids = collectMediaIds(values);
  if (!ids.length) return { sql: '1 = 1', values: [] as string[] };
  const placeholders = ids.map((_, index) => `?${parameterStart + index}`).join(', ');
  return {
    sql: `(SELECT COUNT(*) FROM media WHERE id IN (${placeholders}) AND approval_state = 'approved' AND archived_at IS NULL) = ${ids.length}`,
    values: ids,
  };
}

export function createMediaPromotionStatement(db: D1Database, values: unknown[], guard: { table: 'pages' | 'offers' | 'cms_entries'; id: string; revision: number; mutationId: string }, releasedAt: string) {
  const ids = collectMediaIds(values);
  if (!ids.length) return null;
  const placeholders = [...ids].map((_, index) => `?${index + 1}`).join(', ');
  const guardTable = guard.table === 'pages' ? 'pages' : guard.table === 'cms_entries' ? 'cms_entries' : 'offers';
  const guardColumn = guard.table === 'pages' ? 'slug' : 'id';
  const start = ids.length;
  return db.prepare(`UPDATE media SET public_at = COALESCE(public_at, ?${start + 1}) WHERE id IN (${placeholders}) AND approval_state = 'approved' AND archived_at IS NULL AND EXISTS (SELECT 1 FROM ${guardTable} WHERE ${guardColumn} = ?${start + 2} AND revision = ?${start + 3} AND last_mutation_id = ?${start + 4})`).bind(...ids, releasedAt, guard.id, guard.revision, guard.mutationId);
}

export async function getMediaForFile(db: D1Database, mediaId: string, publicOnly = false) { return getMediaForStorage(db, mediaId, { publicOnly }); }
