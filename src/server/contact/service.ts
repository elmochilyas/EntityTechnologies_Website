import { z } from 'zod';
import { assertSameOrigin } from '../auth/require-admin';
import { contactSubmissionsEnabled } from '../config';
import { getPublishedOffers } from '../content/repository';
import type { AppEnv } from '../db/types';
import { failure, boundedJson, success } from '../http';
import { enquirySubmissionSchema } from '../../content/schemas/contracts';
import { CAPABILITY_CATALOG } from '../../content/contact';
import { findEnquiryBySubmissionKey, insertEnquiry } from './repository';
import { consumeContactRateLimit } from './rate-limit';
import { attemptEnquiryNotification, notificationFingerprint } from '../email/resend';

const serviceError = (code: string, message: string, status: number, fields?: Record<string, string>) => failure(code, message, status, fields);

function normaliseInput(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const input = value as Record<string, unknown>;
  const optional = (key: string) => { const item = input[key]; return typeof item === 'string' && item.trim() ? item.trim() : ''; };
  const capabilityRaw = optional('capability');
  const sectorRaw = optional('sector');
  const organisationTypeRaw = optional('organisationType');
  return { fullName: typeof input.fullName === 'string' ? input.fullName.trim() : input.fullName, company: optional('company'), email: typeof input.email === 'string' ? input.email.trim().toLowerCase() : input.email, phone: optional('phone'), location: optional('location'), services: Array.isArray(input.services) ? input.services.map((item) => typeof item === 'string' ? item.trim() : item) : input.services, type: optional('type') || null, capability: capabilityRaw || null, sector: sectorRaw || null, organisationType: organisationTypeRaw || null, offerSlug: optional('offerSlug') || null, preferredContact: optional('preferredContact') || null, message: typeof input.message === 'string' ? input.message.trim() : '', submissionKey: input.submissionKey, turnstileToken: input.turnstileToken, website: input.website };
}

function toHex(bytes: ArrayBuffer) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256(value: string) {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

async function payloadFingerprint(value: string, env: AppEnv) {
  const secret = env.RATE_LIMIT_SECRET;
  if (!secret) return sha256(value);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
}

export const CONTACT_GLOBAL_DAILY_LIMIT = 100;

function canonicalPayload(data: z.infer<typeof enquirySubmissionSchema>) {
  return JSON.stringify({ fullName: data.fullName, company: data.company, email: data.email, phone: data.phone, location: data.location, services: [...data.services].sort(), type: data.type, capability: data.capability ?? null, ...(data.sector ? { sector: data.sector } : {}), ...(data.organisationType ? { organisationType: data.organisationType } : {}), offerSlug: data.offerSlug, preferredContact: data.preferredContact ?? null, message: data.message, submissionKey: data.submissionKey });
}

async function verifyTurnstile(token: string, request: Request, env: AppEnv, fetchImpl: typeof fetch = fetch) {
  if (!env.TURNSTILE_SECRET_KEY) return false;
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  const clientIp = request.headers.get('CF-Connecting-IP'); if (clientIp) form.set('remoteip', clientIp);
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 5_000);
  try {
    const response = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form.toString(), signal: controller.signal });
    if (!response.ok) return false;
    const body = await response.text(); if (body.length > 16_384) return false;
    const result = JSON.parse(body) as { success?: unknown; hostname?: unknown; action?: unknown };
    if (result.success !== true || result.action !== 'contact') return false;
    const expectedHostname = new URL(env.SITE_ORIGIN ?? '').hostname;
    if ((env.ENVIRONMENT === 'production' || env.ENVIRONMENT === 'staging') && result.hostname !== expectedHostname) return false;
    return true;
  } catch { return false; } finally { clearTimeout(timer); }
}

export async function handleContactSubmission(request: Request, env: AppEnv, options: { fetchImpl?: typeof fetch; allowTestCollection?: boolean } = {}) {
  if (request.method !== 'POST') return serviceError('METHOD_NOT_ALLOWED', 'Only POST is supported', 405);
  if (!(request.headers.get('Content-Type') ?? '').toLowerCase().startsWith('application/json')) return serviceError('UNSUPPORTED_MEDIA', 'A JSON request is required', 415);
  try { assertSameOrigin(request, env); } catch { return serviceError('INVALID_ORIGIN', 'The request origin is not allowed', 403); }
  let raw: unknown;
  try { raw = await boundedJson(request, 16_384); } catch (error) { return serviceError(error instanceof Error && error.message === 'Request body is too large' ? 'REQUEST_TOO_LARGE' : 'MALFORMED_REQUEST', error instanceof Error && error.message === 'Request body is too large' ? 'The request is too large' : 'The request body is not valid JSON', error instanceof Error && error.message === 'Request body is too large' ? 413 : 400); }
  const rate = await consumeContactRateLimit(env.DB, request, env).catch(() => null);
  if (!rate) return serviceError('RATE_LIMIT_UNAVAILABLE', 'Submission protection is temporarily unavailable', 503);
  if (!rate.allowed) return new Response(JSON.stringify({ ok: false, error: { code: 'RATE_LIMITED', message: 'Too many submissions. Please try again later.' } }), { status: 429, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Retry-After': String(rate.retryAfterSeconds) } });
  const parsed = enquirySubmissionSchema.safeParse(normaliseInput(raw));
  if (!parsed.success) return serviceError('VALIDATION_FAILED', 'Please check the enquiry fields and try again.', 422, Object.fromEntries(parsed.error.issues.slice(0, 12).map((issue) => [String(issue.path[0] ?? 'form'), issue.message])));
  if (parsed.data.website !== '') return serviceError('VALIDATION_FAILED', 'The enquiry could not be accepted.', 422);
  const enabled = contactSubmissionsEnabled(env) || (options.allowTestCollection === true && env.ENVIRONMENT === 'test');
  if (!enabled) return serviceError('PRIVACY_GATE', 'Contact submissions are not enabled for this environment.', 503);
  if (!(await verifyTurnstile(parsed.data.turnstileToken, request, env, options.fetchImpl))) return serviceError('TURNSTILE_FAILED', 'Please complete the verification and try again.', 422);
  const canonical = canonicalPayload(parsed.data); const payloadHash = await payloadFingerprint(canonical, env);
  let existing;
  try { existing = await findEnquiryBySubmissionKey(env.DB, parsed.data.submissionKey); } catch { return serviceError('PERSISTENCE_UNAVAILABLE', 'The enquiry could not be checked. Please try again.', 503); }
  if (existing) {
    const existingHash = await env.DB.prepare('SELECT payload_hash FROM enquiries WHERE submission_key = ?1').bind(parsed.data.submissionKey).first<{ payload_hash: string }>();
    if (existingHash?.payload_hash === payloadHash) return success({ reference: existing.id, notificationPending: existing.emailStatus !== 'accepted' });
    return serviceError('SUBMISSION_CONFLICT', 'This submission key is already associated with different enquiry details.', 409);
  }
  let recentCount: { count: number } | null;
  try {
    recentCount = await env.DB.prepare('SELECT COUNT(*) AS count FROM enquiries WHERE created_at >= ?1').bind(new Date(Date.now() - 86_400_000).toISOString()).first<{ count: number }>();
  } catch { return serviceError('PERSISTENCE_UNAVAILABLE', 'The enquiry could not be checked. Please try again.', 503); }
  if (Number(recentCount?.count ?? 0) >= CONTACT_GLOBAL_DAILY_LIMIT) {
    return new Response(JSON.stringify({ ok: false, error: { code: 'RATE_LIMITED', message: 'Too many submissions. Please try again later.' } }), { status: 429, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Retry-After': '3600' } });
  }
  const offers = await getPublishedOffers(env.DB);
  const offer = parsed.data.offerSlug ? offers.find((candidate) => candidate.slug === parsed.data.offerSlug) : null;
  if (parsed.data.offerSlug && (!offer || parsed.data.services.includes('unsure') || !parsed.data.services.includes(offer.category))) return serviceError('OFFER_INVALID', 'The selected offer is no longer available for these services.', 422, { offerSlug: 'Select an available offer again.' });
  const capabilityMeta =
    parsed.data.capability &&
    !parsed.data.services.includes('unsure') &&
    CAPABILITY_CATALOG[parsed.data.capability] &&
    parsed.data.services.includes(CAPABILITY_CATALOG[parsed.data.capability].service)
      ? CAPABILITY_CATALOG[parsed.data.capability]
      : null;
  const preferredContactLabels: Record<string, string> = {
    email: 'Email',
    phone: 'Telephone',
    either: 'Email or telephone',
  };
  const headerLines: string[] = [];
  if (capabilityMeta) headerLines.push(`Selected topic: ${capabilityMeta.label}`);
  if (parsed.data.preferredContact && preferredContactLabels[parsed.data.preferredContact]) {
    headerLines.push(`Preferred contact method: ${preferredContactLabels[parsed.data.preferredContact]}`);
  }
  const formattedMessage =
    headerLines.length > 0
      ? parsed.data.message
        ? `${headerLines.join('\n')}\n\n${parsed.data.message}`
        : headerLines.join('\n')
      : parsed.data.message;
  const draftEnquiry = { id: crypto.randomUUID(), submissionKey: parsed.data.submissionKey, fullName: parsed.data.fullName, company: parsed.data.company || null, email: parsed.data.email, phone: parsed.data.phone || null, location: parsed.data.location || null, services: parsed.data.services, type: parsed.data.type, sector: parsed.data.sector ?? null, organisationType: parsed.data.organisationType ?? null, offerId: offer?.id ?? null, offerName: offer?.content.name ?? null, message: formattedMessage, createdAt: new Date().toISOString() };
  const fingerprint = await notificationFingerprint(draftEnquiry, env);
  let saved;
  try { saved = await insertEnquiry(env.DB, { ...draftEnquiry, payloadHash, notificationFingerprint: fingerprint, createdAt: draftEnquiry.createdAt }); } catch (error) {
    if (error instanceof Error && error.message === 'The enquiry already exists') {
      const concurrent = await findEnquiryBySubmissionKey(env.DB, parsed.data.submissionKey);
      if (concurrent) {
        const row = await env.DB.prepare('SELECT payload_hash FROM enquiries WHERE submission_key = ?1').bind(parsed.data.submissionKey).first<{ payload_hash: string }>();
        if (row?.payload_hash === payloadHash) return success({ reference: concurrent.id, notificationPending: concurrent.emailStatus !== 'accepted' });
      }
      return serviceError('SUBMISSION_CONFLICT', 'This submission key is already associated with different enquiry details.', 409);
    }
    return serviceError('PERSISTENCE_UNAVAILABLE', 'The enquiry could not be saved. Please try again.', 503);
  }
  let notificationPending: boolean;
  try { const notificationOptions = options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}; const outcome = await attemptEnquiryNotification(env.DB, saved, env, notificationOptions); notificationPending = outcome.status !== 'accepted'; } catch { notificationPending = true; }
  return success({ reference: saved.id, notificationPending }, 201);
}

export { verifyTurnstile, canonicalPayload };
