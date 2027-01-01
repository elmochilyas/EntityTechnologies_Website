import { describe, expect, it, vi } from 'vitest';
import { readConfig } from '../src/server/config';
import { verifyTurnstile } from '../src/server/contact/service';
import { attemptEnquiryNotification, notificationFingerprint } from '../src/server/email/resend';
import { createSqliteD1 } from './helpers/sqlite-d1';
import { insertEnquiry } from '../src/server/contact/repository';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { AppEnv } from '../src/server/db/types';

const stagingEnv = (overrides: Partial<AppEnv> = {}): AppEnv => ({
  DB: {} as D1Database,
  MEDIA: {} as R2Bucket,
  ENVIRONMENT: 'staging',
  SITE_ORIGIN: 'https://entity-technologies-staging.elmochilyas.workers.dev',
  ACCESS_ISSUER: 'https://auth.example.com',
  ACCESS_AUD: 'staging-audience',
  ADMIN_EMAILS: 'owner@example.com',
  TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
  RATE_LIMIT_SECRET: 'test-rate-limit-secret',
  MAIL_FROM: 'Entity <enquiries@send.entitytechnologiesltd.co.uk>',
  ENQUIRY_RECIPIENT: 'Enquiry@entitytechnologiesltd.co.uk',
  RESEND_API_KEY: 're_mock_key',
  ...overrides,
});

describe('Task 09 integration edge cases', () => {
  it('fails closed when production configuration is incomplete or uses HTTP', () => {
    expect(() =>
      readConfig(stagingEnv({ ENVIRONMENT: 'production', SITE_ORIGIN: 'http://www.entitytechnologiesltd.co.uk' })),
    ).toThrow('HTTPS');
    expect(() =>
      readConfig(stagingEnv({ ENVIRONMENT: 'production', SITE_ORIGIN: 'https://www.entitytechnologiesltd.co.uk', ADMIN_EMAILS: '' })),
    ).toThrow('incomplete');
  });

  it('rejects Turnstile tokens with wrong hostname, wrong action, or provider error', async () => {
    const req = new Request('https://entity-technologies-staging.elmochilyas.workers.dev/api/contact', {
      method: 'POST',
      headers: { 'CF-Connecting-IP': '198.51.100.1' },
    });

    const wrongHost = vi.fn(async () => new Response(JSON.stringify({ success: true, action: 'contact', hostname: 'evil.example' }), { status: 200 }));
    expect(await verifyTurnstile('tok', req, stagingEnv(), wrongHost)).toBe(false);

    const wrongAction = vi.fn(async () => new Response(JSON.stringify({ success: true, action: 'login', hostname: 'entity-technologies-staging.elmochilyas.workers.dev' }), { status: 200 }));
    expect(await verifyTurnstile('tok', req, stagingEnv(), wrongAction)).toBe(false);

    const networkFail = vi.fn(async () => { throw new Error('network down'); });
    expect(await verifyTurnstile('tok', req, stagingEnv(), networkFail)).toBe(false);

    const valid = vi.fn(async () => new Response(JSON.stringify({ success: true, action: 'contact', hostname: 'entity-technologies-staging.elmochilyas.workers.dev' }), { status: 200 }));
    expect(await verifyTurnstile('tok', req, stagingEnv(), valid)).toBe(true);
  });

  it('records failed and unknown Resend outcomes safely without losing persisted enquiry', async () => {
    const { adapter } = createSqliteD1();
    const env = stagingEnv({ DB: adapter });
    const draft = {
      id: crypto.randomUUID(),
      submissionKey: crypto.randomUUID(),
      fullName: 'Test Contact',
      company: 'Example Ltd',
      email: 'contact@example.com',
      phone: null,
      location: 'London',
      services: ['cloud-solutions'] as const,
      type: 'consultation' as const,
      offerId: null,
      offerName: null,
      message: 'Testing failure resilience',
      createdAt: new Date().toISOString(),
    };
    const fingerprint = await notificationFingerprint({ ...draft, services: [...draft.services] }, env);
    const enquiry = await insertEnquiry(adapter, {
      ...draft,
      services: [...draft.services],
      payloadHash: 'hash-1',
      notificationFingerprint: fingerprint,
    });

    const rejected = vi.fn(async () => new Response(JSON.stringify({ message: 'bad key' }), { status: 401 }));
    const failOutcome = await attemptEnquiryNotification(adapter, enquiry, env, { fetchImpl: rejected });
    expect(failOutcome).toEqual({ status: 'failed', errorCode: 'provider_rejected' });

    const rowAfterFail = await adapter.prepare('SELECT email_status, email_error_code FROM enquiries WHERE id = ?1').bind(enquiry.id).first<{ email_status: string; email_error_code: string }>();
    expect(rowAfterFail?.email_status).toBe('failed');
    expect(rowAfterFail?.email_error_code).toBe('provider_rejected');

    const networkError = vi.fn(async () => { throw new DOMException('timeout', 'AbortError'); });
    const unknownOutcome = await attemptEnquiryNotification(adapter, enquiry, env, { fetchImpl: networkError });
    expect(unknownOutcome).toEqual({ status: 'unknown', errorCode: 'provider_timeout' });

    const changedRecipientEnv = stagingEnv({ DB: adapter, ENQUIRY_RECIPIENT: 'other@entitytechnologiesltd.co.uk' });
    await expect(attemptEnquiryNotification(adapter, enquiry, changedRecipientEnv, { fetchImpl: rejected })).rejects.toThrow('uncertain');
  });

  it('keeps GA4 analytics strictly consent-gated and excludes PII parameters', () => {
    const component = readFileSync(resolve('src/components/website/AnalyticsConsent.astro'), 'utf8');
    expect(component).toContain('anonymize_ip: true');
    expect(component).toContain('allow_google_signals: false');
    expect(component).toContain('allow_ad_personalization_signals: false');
    expect(component).toContain('if (isAdminRoute || !accepted || !loaded) return;');
    expect(component).not.toMatch(/detail\.(email|fullName|phone|message)/);

    const layout = readFileSync(resolve('src/layouts/PublicLayout.astro'), 'utf8');
    expect(layout).toContain('enabled={analytics.enabled && !draftPreview}');

    const adminLayout = readFileSync(resolve('src/layouts/AdminLayout.astro'), 'utf8');
    expect(adminLayout).not.toContain('AnalyticsConsent');
    expect(adminLayout).not.toContain('googletagmanager');
  });
});
