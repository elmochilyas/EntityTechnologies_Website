import { getOrganisationTypeLabel } from '../../content/contact';
import { readConfig } from '../config';
import type { AdminEnquiry, AppEnv } from '../db/types';
import { claimNotification, recordNotificationResult } from '../contact/repository';

const TEMPLATE_VERSION = 'enquiry-v1';
const serviceLabels: Record<string, string> = { 'access-control': 'Access Control & CCTV', 'cloud-solutions': 'Cloud Solutions', 'it-infrastructure': 'IT Infrastructure', unsure: 'Service consultation' };

export type NotificationResult = { status: 'accepted' | 'failed' | 'unknown' | 'sending'; providerId?: string | null; errorCode?: string | null };

function escapeHtml(value: string | null | undefined) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}
function line(value: string | null | undefined, fallback = 'Not provided') { return value?.trim() ? escapeHtml(value) : fallback; }
function dateLabel(value: string) { return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value)); }

export async function notificationFingerprint(enquiry: Pick<AdminEnquiry, 'id' | 'fullName' | 'company' | 'email' | 'phone' | 'location' | 'services' | 'type' | 'offerName' | 'message' | 'createdAt'> & Partial<Pick<AdminEnquiry, 'sector' | 'organisationType'>>, env: AppEnv) {
  const config = readConfig(env);
  const enquiryPayload: Record<string, unknown> = { id: enquiry.id, fullName: enquiry.fullName, company: enquiry.company, email: enquiry.email, phone: enquiry.phone, location: enquiry.location, services: enquiry.services, type: enquiry.type, offerName: enquiry.offerName, message: enquiry.message, createdAt: enquiry.createdAt };
  // Preserve byte-identical fingerprints for historical non-sector enquiries.
  if (enquiry.sector) enquiryPayload.sector = enquiry.sector;
  if (enquiry.organisationType) enquiryPayload.organisationType = enquiry.organisationType;
  const material = JSON.stringify({ version: TEMPLATE_VERSION, origin: config.SITE_ORIGIN, from: config.MAIL_FROM ?? '', to: config.ENQUIRY_RECIPIENT ?? '', enquiry: enquiryPayload });
  const secret = config.RATE_LIMIT_SECRET;
  if (secret) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(material));
    return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function buildEmail(enquiry: AdminEnquiry, env: AppEnv) {
  const config = readConfig(env);
  if (!config.MAIL_FROM || !config.ENQUIRY_RECIPIENT) throw new Error('email_configuration');
  const services = enquiry.services.map((service) => serviceLabels[service] ?? 'Selected service').join(', ');
  const serviceLabel = enquiry.services.map((service) => serviceLabels[service] ?? 'Selected service').join(' + ');
  const isEducation = enquiry.sector === 'education';
  const sectorLabel = isEducation ? 'Education' : null;
  const orgTypeLabel = getOrganisationTypeLabel(enquiry.organisationType);
  const subject = isEducation
    ? `New website enquiry (Education) — ${serviceLabel} — ${enquiry.id}`
    : `New website enquiry — ${serviceLabel} — ${enquiry.id}`;
  const detailUrl = `${config.SITE_ORIGIN}/admin/enquiries/${encodeURIComponent(enquiry.id)}`;
  const message = line(enquiry.message).replace(/\r?\n/g, '<br>');
  const text = [
    'Entity Technologies', subject, '', `Reference: ${enquiry.id}`, `Submitted (UTC): ${dateLabel(enquiry.createdAt)}`,
    ...(sectorLabel ? [`Sector: ${sectorLabel}`] : []),
    ...(orgTypeLabel ? [`Organisation type: ${orgTypeLabel}`] : []),
    `Services: ${services}`, `Enquiry type: ${enquiry.type ?? 'Not provided'}`, `Offer: ${enquiry.offerName ?? 'Not provided'}`, `Name: ${enquiry.fullName}`, `Company: ${enquiry.company ?? 'Not provided'}`, `Email: ${enquiry.email}`, `Telephone: ${enquiry.phone ?? 'Not provided'}`, `Project location: ${enquiry.location ?? 'Not provided'}`, '', 'Project requirements:', enquiry.message?.trim() ? enquiry.message : 'Not provided', '', `Open in the protected dashboard: ${detailUrl}`,
  ].join('\n');
  const sectorHtmlRows = [
    sectorLabel ? `<tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Sector</strong></td><td style="padding:6px 0">${escapeHtml(sectorLabel)}</td></tr>` : '',
    orgTypeLabel ? `<tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Organisation type</strong></td><td style="padding:6px 0">${escapeHtml(orgTypeLabel)}</td></tr>` : '',
  ].join('');
  const html = `<!doctype html><html lang="en-GB"><body style="margin:0;padding:24px;background:#f4f7fa;font-family:Arial,Helvetica,sans-serif;line-height:1.55;color:#192a34"><div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #d9e5ef;border-radius:8px;overflow:hidden"><div style="background:#192a34;border-bottom:4px solid #0263bd;padding:20px 24px"><p style="margin:0;color:#8fc9ee;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase">Entity Technologies Ltd.</p><h1 style="margin:6px 0 0;color:#ffffff;font-size:20px;font-weight:700">New website enquiry${isEducation ? ' — Education' : ''}</h1></div><div style="padding:24px"><table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px"><tr><td style="padding:6px 0;color:#5a6c78;width:150px;vertical-align:top"><strong>Reference</strong></td><td style="padding:6px 0">${escapeHtml(enquiry.id)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Submitted (UTC)</strong></td><td style="padding:6px 0">${escapeHtml(dateLabel(enquiry.createdAt))}</td></tr>${sectorHtmlRows}<tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Services</strong></td><td style="padding:6px 0">${escapeHtml(services)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Enquiry type</strong></td><td style="padding:6px 0">${line(enquiry.type)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Offer</strong></td><td style="padding:6px 0">${line(enquiry.offerName)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Name</strong></td><td style="padding:6px 0">${line(enquiry.fullName)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Company</strong></td><td style="padding:6px 0">${line(enquiry.company)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Email</strong></td><td style="padding:6px 0">${line(enquiry.email)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Telephone</strong></td><td style="padding:6px 0">${line(enquiry.phone)}</td></tr><tr><td style="padding:6px 0;color:#5a6c78;vertical-align:top"><strong>Project location</strong></td><td style="padding:6px 0">${line(enquiry.location)}</td></tr></table><h2 style="font-size:15px;margin:20px 0 8px;padding-top:16px;border-top:1px solid #e7eff5;color:#192a34">Project requirements</h2><p style="margin:0 0 22px;color:#334753;font-size:14px">${message}</p><p style="margin:0"><a href="${escapeHtml(detailUrl)}" style="display:inline-block;background:#0263bd;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 18px;border-radius:6px">Open enquiry in admin dashboard</a></p></div></div></body></html>`;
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
