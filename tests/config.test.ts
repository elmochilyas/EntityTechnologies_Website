import { describe, expect, it } from 'vitest';
import { analyticsConfig, contactSubmissionsEnabled, readConfig } from '../src/server/config';
import type { AppEnv } from '../src/server/db/types';

const baseEnv = (overrides: Partial<AppEnv> = {}): AppEnv => ({
  DB: {} as D1Database,
  MEDIA: {} as R2Bucket,
  ENVIRONMENT: 'production',
  SITE_ORIGIN: 'https://www.example.com',
  ACCESS_ISSUER: 'https://auth.example.com',
  ACCESS_AUD: 'audience',
  ADMIN_EMAILS: 'owner@example.com',
  RESEND_API_KEY: 're_test_key',
  MAIL_FROM: 'Website <notifications@example.com>',
  ENQUIRY_RECIPIENT: 'owner@example.com',
  TURNSTILE_SECRET_KEY: 'turnstile-secret',
  RATE_LIMIT_SECRET: 'rate-limit-secret',
  ...overrides,
});

describe('analyticsConfig', () => {
  it('remains disabled unless production enablement and a valid measurement ID are both present', () => {
    expect(analyticsConfig(baseEnv()).enabled).toBe(false);
    expect(analyticsConfig(baseEnv({ ANALYTICS_ENABLED: 'true' })).enabled).toBe(false);
    expect(analyticsConfig(baseEnv({ ANALYTICS_ENABLED: 'true', GA_MEASUREMENT_ID: 'UA-unrelated' })).enabled).toBe(false);
  });

  it('enables only the configured production GA4 property', () => {
    expect(analyticsConfig(baseEnv({ ANALYTICS_ENABLED: 'true', GA_MEASUREMENT_ID: ' G-ENTITY123 ' }))).toEqual({
      enabled: true,
      measurementId: 'G-ENTITY123',
    });
  });

  it('never enables GA4 on local or staging environments', () => {
    expect(analyticsConfig(baseEnv({ ENVIRONMENT: 'local', ANALYTICS_ENABLED: 'true', GA_MEASUREMENT_ID: 'G-ENTITY123' })).enabled).toBe(false);
    expect(analyticsConfig(baseEnv({ ENVIRONMENT: 'staging', ANALYTICS_ENABLED: 'true', GA_MEASUREMENT_ID: 'G-ENTITY123' })).enabled).toBe(false);
  });

  it('fails closed when production administrator allowlist or environment is missing', () => {
    expect(() => readConfig(baseEnv({ ADMIN_EMAILS: '' }))).toThrow('incomplete');
    expect(() => readConfig(baseEnv({ ADMIN_EMAILS: '  , ' }))).toThrow('allowlist');
    const withoutEnvironment = baseEnv() as Partial<AppEnv>;
    delete withoutEnvironment.ENVIRONMENT;
    expect(() => readConfig(withoutEnvironment as AppEnv)).toThrow('Invalid application configuration');
  });

  it('keeps contact submissions disabled without a real Resend key', () => {
    const flagged = { CONTACT_SUBMISSIONS_ENABLED: 'true', CONTACT_PRIVACY_APPROVED: 'true' };
    expect(contactSubmissionsEnabled(baseEnv(flagged))).toBe(true);
    expect(contactSubmissionsEnabled(baseEnv({ ...flagged, RESEND_API_KEY: '' }))).toBe(false);
    expect(contactSubmissionsEnabled(baseEnv({ ...flagged, RESEND_API_KEY: 're_local_placeholder' }))).toBe(false);
  });
});
