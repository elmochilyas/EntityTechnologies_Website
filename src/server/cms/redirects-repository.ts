import { z } from 'zod';
import { ContentError } from '../content/repository';
import type { SeoRedirectRecord } from '../db/types';

const PROTECTED_PATHS = new Set([
  '/',
  '/access-control',
  '/cloud-solutions',
  '/it-infrastructure',
  '/contact',
  '/privacy-policy',
  '/about',
  '/insights',
  '/case-studies',
  '/robots.txt',
  '/sitemap.xml',
  '/site.webmanifest',
  '/404',
]);

const pathSchema = z
  .string()
  .trim()
  .min(1)
  .max(240)
  .refine((v) => v.startsWith('/') && !v.startsWith('//') && !/\s/.test(v) && !/[?#]/.test(v), 'Path must start with a single slash with no spaces, query or hash');

export const redirectInputSchema = z
  .object({
    sourcePath: pathSchema,
    targetPath: pathSchema,
    statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
    enabled: z.boolean().default(true),
    note: z.string().trim().max(240).optional(),
  })
  .strict();

export function normalizeRedirectPath(raw: string): string {
  const cleaned = raw.trim().replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function assertNotProtectedSource(sourcePath: string) {
  if (PROTECTED_PATHS.has(sourcePath) || sourcePath === '/admin' || sourcePath.startsWith('/admin/') || sourcePath === '/api' || sourcePath.startsWith('/api/')) {
    throw new ContentError('VALIDATION', `Core system route "${sourcePath}" cannot be redirected`);
  }
}

export async function listRedirects(db: D1Database): Promise<SeoRedirectRecord[]> {
  try {
    const result = await db
      .prepare('SELECT id, source_path, target_path, status_code, enabled, note, created_at, updated_at, updated_by FROM seo_redirects ORDER BY source_path ASC')
      .all<Record<string, unknown>>();
    return result.results.map((row) => ({
      id: String(row.id),
      sourcePath: String(row.source_path),
      targetPath: String(row.target_path),
      statusCode: Number(row.status_code) === 302 ? 302 : 301,
      enabled: Number(row.enabled) === 1,
      note: row.note == null ? null : String(row.note),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      updatedBy: row.updated_by == null ? null : String(row.updated_by),
    }));
  } catch {
    return [];
  }
}

export async function findEnabledRedirect(db: D1Database, pathname: string): Promise<{ targetPath: string; statusCode: 301 | 302 } | null> {
  const clean = normalizeRedirectPath(pathname);
  try {
    const row = await db
      .prepare('SELECT target_path, status_code FROM seo_redirects WHERE source_path = ?1 AND enabled = 1 LIMIT 1')
      .bind(clean)
      .first<{ target_path: string; status_code: number }>();
    if (!row) return null;
    return { targetPath: String(row.target_path), statusCode: Number(row.status_code) === 302 ? 302 : 301 };
  } catch {
    return null;
  }
}

async function assertNoLoopOrChain(db: D1Database, sourcePath: string, targetPath: string, excludeId?: string) {
  if (sourcePath === targetPath) {
    throw new ContentError('VALIDATION', 'Redirect source and target cannot be identical');
  }
  const existing = await listRedirects(db);
  const others = excludeId ? existing.filter((r) => r.id !== excludeId) : existing;
  if (others.some((r) => r.sourcePath === targetPath)) {
    throw new ContentError('VALIDATION', `Redirect chain detected: "${targetPath}" is already redirected elsewhere`);
  }
  if (others.some((r) => r.targetPath === sourcePath)) {
    throw new ContentError('VALIDATION', `Redirect chain detected: another rule already targets "${sourcePath}"`);
  }
}

export async function createRedirect(db: D1Database, input: unknown, actor: string): Promise<SeoRedirectRecord> {
  const parsed = redirectInputSchema.safeParse(input);
  if (!parsed.success) throw new ContentError('VALIDATION', parsed.error.issues[0]?.message ?? 'Invalid redirect');
  const sourcePath = normalizeRedirectPath(parsed.data.sourcePath);
  const targetPath = normalizeRedirectPath(parsed.data.targetPath);
  assertNotProtectedSource(sourcePath);
  await assertNoLoopOrChain(db, sourcePath, targetPath);

  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  try {
    await db.batch([
      db
        .prepare(
          'INSERT INTO seo_redirects (id, source_path, target_path, status_code, enabled, note, created_at, updated_at, updated_by) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7, ?8)',
        )
        .bind(id, sourcePath, targetPath, parsed.data.statusCode, parsed.data.enabled ? 1 : 0, parsed.data.note ?? null, timestamp, actor),
      db
        .prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) VALUES (?1, ?2, ?3, ?4, ?5, NULL, ?6)')
        .bind(crypto.randomUUID(), actor, 'seo_redirect.create', 'seo_redirect', id, timestamp),
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes('unique')) {
      throw new ContentError('CONFLICT', `A redirect from "${sourcePath}" already exists`);
    }
    throw new ContentError('INFRASTRUCTURE', 'Could not create redirect');
  }

  return {
    id,
    sourcePath,
    targetPath,
    statusCode: parsed.data.statusCode,
    enabled: parsed.data.enabled,
    note: parsed.data.note ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    updatedBy: actor,
  };
}

export async function toggleRedirect(db: D1Database, id: string, enabled: boolean, actor: string) {
  const timestamp = new Date().toISOString();
  const results = await db.batch([
    db
      .prepare('UPDATE seo_redirects SET enabled = ?1, updated_at = ?2, updated_by = ?3 WHERE id = ?4')
      .bind(enabled ? 1 : 0, timestamp, actor, id),
    db
      .prepare(
        "INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, 'seo_redirect.update', 'seo_redirect', id, NULL, ?3 FROM seo_redirects WHERE id = ?4",
      )
      .bind(crypto.randomUUID(), actor, timestamp, id),
  ]);
  if (Number(results[0]?.meta?.changes ?? 0) !== 1) throw new ContentError('NOT_FOUND', 'Redirect not found');
}

export async function deleteRedirect(db: D1Database, id: string, actor: string) {
  const existing = await db.prepare('SELECT id FROM seo_redirects WHERE id = ?1').bind(id).first();
  if (!existing) throw new ContentError('NOT_FOUND', 'Redirect not found');
  const timestamp = new Date().toISOString();
  await db.batch([
    db.prepare('DELETE FROM seo_redirects WHERE id = ?1').bind(id),
    db
      .prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) VALUES (?1, ?2, ?3, ?4, ?5, NULL, ?6)')
      .bind(crypto.randomUUID(), actor, 'seo_redirect.delete', 'seo_redirect', id, timestamp),
  ]);
}
