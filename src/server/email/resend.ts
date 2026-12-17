import { readConfig } from '../config';
import type { AdminEnquiry, AppEnv } from '../db/types';
import { claimNotification, recordNotificationResult } from '../contact/repository';

const TEMPLATE_VERSION = 'enquiry-v1';
const serviceLabels: Record<string, string> = { 'access-control': 'Access Control', 'cloud-solutions': 'Cloud Solutions', 'it-infrastructure': 'IT Infrastructure', unsure: 'Service consultation' };

export type NotificationResult = { status: 'accepted' | 'failed' | 'unknown' | 'sending'; providerId?: string | null; errorCode?: string | null };

function escapeHtml(value: string | null | undefined) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}
function line(value: string | null | undefined, fallback = 'Not provided') { return value?.trim() ? escapeHtml(value) : fallback; }
function dateLabel(value: string) { return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value)); }

export async function notificationFingerprint(enquiry: Pick<AdminEnquiry, 'id' | 'fullName' | 'company' | 'email' | 'phone' | 'location' | 'services' | 'type' | 'offerName' | 'message' | 'createdAt'>, env: AppEnv) {
  const config = readConfig(env);
  const material = JSON.stringify({ version: TEMPLATE_VERSION, origin: config.SITE_ORIGIN, from: config.MAIL_FROM ?? '', to: config.ENQUIRY_RECIPIENT ?? '', enquiry: { id: enquiry.id, fullName: enquiry.fullName, company: enquiry.company, email: enquiry.email, phone: enquiry.phone, location: enquiry.location, services: enquiry.services, type: enquiry.type, offerName: enquiry.offerName, message: enquiry.message, createdAt: enquiry.createdAt } });
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function buildEmail(enquiry: AdminEnquiry, env: AppEnv) {
  const config = readConfig(env);
  if (!config.MAIL_FROM || !config.ENQUIRY_RECIPIENT) throw new Error('email_configuration');
  const services = enquiry.services.map((service) => serviceLabels[service] ?? 'Selected service').join(', ');
  const serviceLabel = enquiry.services.map((service) => serviceLabels[service] ?? 'Selected service').join(' + ');
  const subject = `New website enquiry — ${serviceLabel} — ${enquiry.id}`;
  const detailUrl = `${config.SITE_ORIGIN}/admin/enquiries/${encodeURIComponent(enquiry.id)}`;
  const message = line(enquiry.message).replace(/\r?\n/g, '<br>');
  const text = [
    'Entity Technologies', `New website enquiry — ${serviceLabel} — ${enquiry.id}`, '', `Reference: ${enquiry.id}`, `Submitted (UTC): ${dateLabel(enquiry.createdAt)}`,
    `Services: ${services}`, `Enquiry type: ${enquiry.type ?? 'Not provided'}`, `Offer: ${enquiry.offerName ?? 'Not provided'}`, `Name: ${enquiry.fullName}`, `Company: ${enquiry.company ?? 'Not provided'}`, `Email: ${enquiry.email}`, `Telephone: ${enquiry.phone ?? 'Not provided'}`, `Project location: ${enquiry.location ?? 'Not provided'}`, '', 'Project requirements:', enquiry.message?.trim() ? enquiry.message : 'Not provided', '', `Open in the protected dashboard: ${detailUrl}`,
  ].join('\n');
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.5;color:#192a34"><h1 style="font-size:22px">Entity Technologies</h1><p><strong>New website enquiry</strong></p><dl><dt>Reference</dt><dd>${escapeHtml(enquiry.id)}</dd><dt>Submitted (UTC)</dt><dd>${escapeHtml(dateLabel(enquiry.createdAt))}</dd><dt>Services</dt><dd>${escapeHtml(services)}</dd><dt>Enquiry type</dt><dd>${line(enquiry.type)}</dd><dt>Offer</dt><dd>${line(enquiry.offerName)}</dd><dt>Name</dt><dd>${line(enquiry.fullName)}</dd><dt>Company</dt><dd>${line(enquiry.company)}</dd><dt>Email</dt><dd>${line(enquiry.email)}</dd><dt>Telephone</dt><dd>${line(enquiry.phone)}</dd><dt>Project location</dt><dd>${line(enquiry.location)}</dd></dl><h2 style="font-size:17px">Project requirements</h2><p>${message}</p><p><a href="${escapeHtml(detailUrl)}">Open the protected dashboard enquiry</a></p></div>`;
  return { from: config.MAIL_FROM, to: [config.ENQUIRY_RECIPIENT], reply_to: enquiry.email, subject, html, text };
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit, timeoutMs: number, fetchImpl: typeof fetch) {
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try { return await fetchImpl(input, { ...init, signal: controller.signal }); } finally { clearTimeout(timeout); }
}

async function providerSend(enquiry: AdminEnquiry, env: AppEnv, attemptKey: string, fetchImpl: typeof fetch = fetch): Promise<NotificationResult> {
  const config = readConfig(env);
  if (!config.RESEND_API_KEY || config.RESEND_API_KEY === 're_local_placeholder') return { status: 'unknown', errorCode: 'provider_not_configured' };
  const body = buildEmail(enquiry, env);
  let response: Response;
  try {
    response = await fetchWithTimeout('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${config.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': attemptKey }, body: JSON.stringify(body) }, 8_000, fetchImpl);
  } catch (error) {
    return { status: 'unknown', errorCode: error instanceof DOMException && error.name === 'AbortError' ? 'provider_timeout' : 'provider_network' };
  }
  let payload: unknown = null;
  try { const text = await response.text(); if (text.length <= 16_384) payload = JSON.parse(text); } catch { payload = null; }
  if (response.ok && payload && typeof payload === 'object' && typeof (payload as { id?: unknown }).id === 'string') return { status: 'accepted', providerId: (payload as { id: string }).id };
  if (response.status === 400 || response.status === 401 || response.status === 403 || response.status === 422) return { status: 'failed', errorCode: 'provider_rejected' };
  if (response.status === 429) return { status: 'failed', errorCode: 'provider_rate_limited' };
  return { status: 'unknown', errorCode: response.ok ? 'provider_invalid_response' : 'provider_unavailable' };
}

export async function attemptEnquiryNotification(db: D1Database, enquiry: AdminEnquiry, env: AppEnv, options: { fetchImpl?: typeof fetch; attemptKey?: string; allowOutsideIdempotencyWindow?: boolean } = {}): Promise<NotificationResult> {
  const fingerprint = await notificationFingerprint(enquiry, env);
  const claimOptions = options.allowOutsideIdempotencyWindow === undefined ? {} : { allowOutsideIdempotencyWindow: options.allowOutsideIdempotencyWindow };
  const claim = await claimNotification(db, enquiry.id, fingerprint, options.attemptKey, claimOptions);
  if (!claim) return { status: 'sending' };
  const outcome = await providerSend({ ...enquiry, emailAttemptKey: claim.emailAttemptKey }, env, claim.emailAttemptKey ?? '', options.fetchImpl);
  try { await recordNotificationResult(db, { id: enquiry.id, attemptKey: claim.emailAttemptKey ?? '', status: outcome.status === 'sending' ? 'unknown' : outcome.status, providerId: outcome.providerId ?? null, errorCode: outcome.errorCode ?? null }); } catch { return { status: 'unknown', errorCode: 'notification_state_unavailable' }; }
  return outcome;
}

export { buildEmail };
