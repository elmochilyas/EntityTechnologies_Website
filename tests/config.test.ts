import { describe, expect, it } from 'vitest';
import { analyticsConfig } from '../src/server/config';
import type { AppEnv } from '../src/server/db/types';

const baseEnv = (overrides: Partial<AppEnv> = {}): AppEnv => ({
  DB: {} as D1Database,
  MEDIA: {} as R2Bucket,
  ENVIRONMENT: 'production',
  SITE_ORIGIN: 'https://www.example.com',
  ACCESS_ISSUER: 'https://auth.example.com',
  ACCESS_AUD: 'audience',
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
});
