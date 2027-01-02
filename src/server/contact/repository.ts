import type { EducationOrganisationType, EnquirySector } from '../../content/schemas/contracts';
import { ContentError } from '../content/repository';
import { parseJson, toJson } from '../db/json';
import type { AdminEnquiry, AdminEnquirySummary, EnquiryEmailStatus, EnquiryStatus } from '../db/types';

const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
function changes(result: D1Result | undefined) { return Number(result?.meta?.changes ?? 0); }

function rowToEnquiry(row: Record<string, unknown>): AdminEnquiry {
  return {
    id: String(row.id), submissionKey: String(row.submission_key), fullName: String(row.full_name), company: (row.company as string | null) ?? null,
    email: String(row.email), phone: (row.phone as string | null) ?? null, location: (row.location as string | null) ?? null,
    services: parseJson<string[]>(String(row.services_json)), type: (row.enquiry_type as string | null) ?? null,
    sector: (row.sector as EnquirySector | null) ?? null,
    organisationType: (row.organisation_type as EducationOrganisationType | null) ?? null,
    offerId: (row.offer_id as string | null) ?? null,
    offerName: (row.offer_name as string | null) ?? null, message: String(row.message), status: row.status as EnquiryStatus, emailStatus: row.email_status as EnquiryEmailStatus,
    createdAt: String(row.created_at), updatedAt: String(row.updated_at), emailAttempts: Number(row.email_attempts), emailAttemptKey: (row.email_attempt_key as string | null) ?? null,
    emailFirstAttemptAt: (row.email_first_attempt_at as string | null) ?? null, emailLastAttemptAt: (row.email_last_attempt_at as string | null) ?? null,
    providerId: (row.provider_id as string | null) ?? null, emailErrorCode: (row.email_error_code as string | null) ?? null,
    notificationFingerprint: (row.notification_fingerprint as string | null) ?? null,
  };
}

export async function getEnquiry(db: D1Database, enquiryId: string) {
  const row = await db.prepare('SELECT * FROM enquiries WHERE id = ?1').bind(enquiryId).first<Record<string, unknown>>();
  if (!row) throw new ContentError('NOT_FOUND', 'Enquiry not found');
  return rowToEnquiry(row);
}

export async function findEnquiryBySubmissionKey(db: D1Database, submissionKey: string) {
  const row = await db.prepare('SELECT * FROM enquiries WHERE submission_key = ?1').bind(submissionKey).first<Record<string, unknown>>();
  return row ? rowToEnquiry(row) : null;
}

export async function insertEnquiry(db: D1Database, options: { id: string; submissionKey: string; payloadHash: string; fullName: string; company: string | null; email: string; phone: string | null; location: string | null; services: string[]; type: string | null; sector?: EnquirySector | null; organisationType?: EducationOrganisationType | null; offerId: string | null; offerName: string | null; message: string; notificationFingerprint: string; createdAt?: string }) {
  const createdAt = options.createdAt ?? now();
  try {
    const result = await db.prepare('INSERT INTO enquiries (id, submission_key, payload_hash, full_name, company, email, phone, location, services_json, enquiry_type, sector, organisation_type, offer_id, offer_name, message, status, email_status, email_attempts, email_attempt_key, email_first_attempt_at, email_last_attempt_at, provider_id, email_error_code, created_at, updated_at, notification_fingerprint) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, \'new\', \'pending\', 0, NULL, NULL, NULL, NULL, NULL, ?16, ?16, ?17)').bind(options.id, options.submissionKey, options.payloadHash, options.fullName, options.company, options.email, options.phone, options.location, toJson(options.services), options.type, options.sector ?? null, options.organisationType ?? null, options.offerId, options.offerName, options.message, createdAt, options.notificationFingerprint).run();
    if (changes(result as D1Result) !== 1) throw new Error('insert_failed');
  } catch (error) {
    if (String(error).toLowerCase().includes('unique')) throw new ContentError('CONFLICT', 'The enquiry already exists');
    throw new ContentError('INFRASTRUCTURE', 'The enquiry could not be saved');
  }
  return getEnquiry(db, options.id);
}

export async function listEnquiries(db: D1Database, filters: { search?: string; status?: string; emailStatus?: string; page?: number; pageSize?: number } = {}) {
  const validStatuses = ['new', 'in_progress', 'resolved', 'archived']; const validEmail = ['pending', 'sending', 'accepted', 'failed', 'unknown'];
  if (filters.status && !validStatuses.includes(filters.status)) throw new ContentError('VALIDATION', 'Unknown enquiry status');
  if (filters.emailStatus && !validEmail.includes(filters.emailStatus)) throw new ContentError('VALIDATION', 'Unknown notification status');
  const pageSize = Math.max(1, Math.min(50, Math.floor(filters.pageSize ?? 50))); const page = Math.max(1, Math.floor(filters.page ?? 1));
  const conditions: string[] = []; const values: unknown[] = [];
  if (filters.search?.trim()) { values.push(`%${filters.search.trim().slice(0, 80).replace(/[%_\\]/g, '\\$&')}%`); conditions.push(`(id LIKE ?${values.length} ESCAPE '\\' OR full_name LIKE ?${values.length} ESCAPE '\\' OR company LIKE ?${values.length} ESCAPE '\\')`); }
  if (filters.status) { values.push(filters.status); conditions.push(`status = ?${values.length}`); }
  if (filters.emailStatus) { values.push(filters.emailStatus); conditions.push(`email_status = ?${values.length}`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const total = await db.prepare(`SELECT COUNT(*) AS count FROM enquiries ${where}`).bind(...values).first<{ count: number }>();
  const limitParam = values.length + 1; const offsetParam = values.length + 2;
  const rows = await db.prepare(`SELECT id, created_at, full_name, company, services_json, sector, status, email_status FROM enquiries ${where} ORDER BY created_at DESC, id DESC LIMIT ?${limitParam} OFFSET ?${offsetParam}`).bind(...values, pageSize, (page - 1) * pageSize).all<Record<string, unknown>>();
  const items: AdminEnquirySummary[] = rows.results.map((row) => ({ id: String(row.id), createdAt: String(row.created_at), fullName: String(row.full_name), company: (row.company as string | null) ?? null, services: parseJson<string[]>(String(row.services_json)), sector: (row.sector as EnquirySector | null) ?? null, status: row.status as EnquiryStatus, emailStatus: row.email_status as EnquiryEmailStatus }));
  return { items, page, pageSize, total: Number(total?.count ?? 0) };
}

export async function updateEnquiryStatus(db: D1Database, options: { id: string; status: EnquiryStatus; actor: string }) {
  const result = await db.batch([
    db.prepare('UPDATE enquiries SET status = ?1, updated_at = ?2 WHERE id = ?3').bind(options.status, now(), options.id),
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, id, NULL, ?5 FROM enquiries WHERE id = ?6').bind(id(), options.actor, 'enquiry.status.update', 'enquiry', now(), options.id),
  ]);
  if (changes(result[0]) !== 1) throw new ContentError('NOT_FOUND', 'Enquiry not found');
  return getEnquiry(db, options.id);
}

export async function claimNotification(db: D1Database, enquiryId: string, fingerprint: string, attemptKey?: string, options: { allowOutsideIdempotencyWindow?: boolean } = {}) {
  const current = await getEnquiry(db, enquiryId);
  if (current.emailStatus === 'accepted') throw new ContentError('CONFLICT', 'This notification has already been accepted by the email provider');
  if (current.emailStatus === 'sending') {
    if (current.emailLastAttemptAt && Date.now() - Date.parse(current.emailLastAttemptAt) < 10 * 60 * 1000) return null;
    await db.prepare("UPDATE enquiries SET email_status = 'unknown', email_error_code = 'stale_attempt', updated_at = ?1 WHERE id = ?2 AND email_status = 'sending'").bind(now(), enquiryId).run();
    throw new ContentError('CONFLICT', 'The previous notification outcome is uncertain; review the provider before retrying');
  }
  if (current.emailStatus === 'unknown') throw new ContentError('CONFLICT', 'The notification outcome is uncertain; review the provider before retrying');
  if (current.notificationFingerprint && current.notificationFingerprint !== fingerprint) throw new ContentError('CONFLICT', 'Notification configuration changed; review before retrying');
  const outsideIdempotencyWindow = current.emailStatus === 'failed' && Boolean(current.emailAttemptKey && current.emailLastAttemptAt) && Date.now() - Date.parse(current.emailLastAttemptAt ?? '') >= 24 * 60 * 60 * 1000;
  if (outsideIdempotencyWindow && !options.allowOutsideIdempotencyWindow) throw new ContentError('CONFLICT', 'The provider idempotency window has expired; review provider records before starting a new attempt');
  const key = attemptKey ?? (outsideIdempotencyWindow ? id() : current.emailAttemptKey ?? id()); const started = now();
  const result = await db.prepare("UPDATE enquiries SET email_status = 'sending', email_attempts = email_attempts + 1, email_attempt_key = ?1, email_first_attempt_at = COALESCE(email_first_attempt_at, ?2), email_last_attempt_at = ?2, email_error_code = NULL, updated_at = ?2 WHERE id = ?3 AND email_status IN ('pending', 'failed') AND (notification_fingerprint = ?4 OR notification_fingerprint IS NULL)").bind(key, started, enquiryId, fingerprint).run();
  if (changes(result as D1Result) !== 1) return null;
  return { ...current, emailStatus: 'sending' as const, emailAttemptKey: key, emailAttempts: current.emailAttempts + 1, emailFirstAttemptAt: current.emailFirstAttemptAt ?? started, emailLastAttemptAt: started };
}

export async function recordNotificationResult(db: D1Database, options: { id: string; attemptKey: string; status: Exclude<EnquiryEmailStatus, 'pending' | 'sending'>; providerId?: string | null; errorCode?: string | null }) {
  const result = await db.prepare('UPDATE enquiries SET email_status = ?1, provider_id = ?2, email_error_code = ?3, updated_at = ?4 WHERE id = ?5 AND email_status = \'sending\' AND email_attempt_key = ?6').bind(options.status, options.providerId ?? null, options.errorCode ?? null, now(), options.id, options.attemptKey).run();
  if (changes(result as D1Result) !== 1) return false;
  return true;
}

export async function deleteEnquiry(db: D1Database, options: { id: string; actor: string }) {
  const current = await getEnquiry(db, options.id);
  if (current.emailStatus === 'sending') throw new ContentError('CONFLICT', 'Wait for the active notification attempt before deleting this enquiry');
  const changedAt = now();
  const result = await db.batch([
    db.prepare("DELETE FROM enquiries WHERE id = ?1 AND email_status != 'sending'").bind(options.id),
    db.prepare('INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, NULL, ?6 WHERE changes() = 1').bind(id(), options.actor, 'enquiry.delete', 'enquiry', options.id, changedAt),
  ]);
  if (changes(result[0]) !== 1) throw new ContentError('CONFLICT', 'The enquiry changed; reload before deleting');
  return { deleted: true };
}

export const ENQUIRY_RETENTION_DAYS = 365;

export async function purgeExpiredEnquiries(db: D1Database, nowMs = Date.now()) {
  const cutoff = new Date(nowMs - ENQUIRY_RETENTION_DAYS * 86_400_000).toISOString();
  const changedAt = now();
  const result = await db.batch([
    db.prepare("DELETE FROM enquiries WHERE status IN ('resolved', 'archived') AND created_at < ?1").bind(cutoff),
    db.prepare("INSERT INTO audit_logs (id, actor, action, entity_type, entity_id, revision, created_at) SELECT ?1, ?2, ?3, ?4, ?5, changes(), ?6 WHERE changes() > 0").bind(id(), 'system-retention', 'enquiry.retention-purge', 'enquiry', 'retention', changedAt),
  ]);
  return changes(result[0]);
}

export async function getEnquiryCounts(db: D1Database) {
  await purgeExpiredEnquiries(db);
  const row = await db.prepare("SELECT SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count, SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count, SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count, SUM(CASE WHEN email_status IN ('pending', 'failed', 'unknown') THEN 1 ELSE 0 END) AS attention_count FROM enquiries").first<Record<string, number>>();
  return { new: Number(row?.new_count ?? 0), inProgress: Number(row?.in_progress_count ?? 0), resolved: Number(row?.resolved_count ?? 0), attention: Number(row?.attention_count ?? 0) };
}
