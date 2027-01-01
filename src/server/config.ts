import { z } from 'zod';
import type { AppEnv } from './db/types';

const configSchema = z.object({
  ENVIRONMENT: z.enum(['local', 'test', 'staging', 'production']),
  SITE_ORIGIN: z.string().url(),
  ACCESS_ISSUER: z.string().url().optional(),
  ACCESS_AUD: z.string().min(1).optional(),
  ADMIN_EMAILS: z.string().optional(),
  TURNSTILE_SITE_KEY: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  ENQUIRY_RECIPIENT: z.string().optional(),
  RATE_LIMIT_SECRET: z.string().optional(),
  CONTACT_SUBMISSIONS_ENABLED: z.string().optional(),
  CONTACT_PRIVACY_APPROVED: z.string().optional(),
  ANALYTICS_ENABLED: z.string().optional(),
  GA_MEASUREMENT_ID: z.string().optional(),
  INDEXNOW_KEY: z.string().optional(),
  AI_TRAINING_CRAWLERS_DISALLOW: z.string().optional(),
});

export function readConfig(env: AppEnv) {
  const parsed = configSchema.safeParse({
    ENVIRONMENT: env.ENVIRONMENT,
    SITE_ORIGIN: env.SITE_ORIGIN,
    ACCESS_ISSUER: env.ACCESS_ISSUER,
    ACCESS_AUD: env.ACCESS_AUD,
    ADMIN_EMAILS: env.ADMIN_EMAILS,
    TURNSTILE_SITE_KEY: env.TURNSTILE_SITE_KEY,
    TURNSTILE_SECRET_KEY: env.TURNSTILE_SECRET_KEY,
    RESEND_API_KEY: env.RESEND_API_KEY,
    MAIL_FROM: env.MAIL_FROM,
    ENQUIRY_RECIPIENT: env.ENQUIRY_RECIPIENT,
    RATE_LIMIT_SECRET: env.RATE_LIMIT_SECRET,
    CONTACT_SUBMISSIONS_ENABLED: env.CONTACT_SUBMISSIONS_ENABLED,
    CONTACT_PRIVACY_APPROVED: env.CONTACT_PRIVACY_APPROVED,
    ANALYTICS_ENABLED: env.ANALYTICS_ENABLED,
    GA_MEASUREMENT_ID: env.GA_MEASUREMENT_ID,
    INDEXNOW_KEY: env.INDEXNOW_KEY,
    AI_TRAINING_CRAWLERS_DISALLOW: env.AI_TRAINING_CRAWLERS_DISALLOW,
  });
  if (!parsed.success) throw new Error('Invalid application configuration');
  if (parsed.data.ENVIRONMENT === 'production') {
    if (new URL(parsed.data.SITE_ORIGIN).protocol !== 'https:') throw new Error('Production SITE_ORIGIN must use HTTPS');
    const required = ['ACCESS_ISSUER', 'ACCESS_AUD', 'ADMIN_EMAILS', 'MAIL_FROM', 'ENQUIRY_RECIPIENT', 'TURNSTILE_SECRET_KEY', 'RATE_LIMIT_SECRET'] as const;
    if (required.some((key) => !parsed.data[key]?.trim())) throw new Error('Production configuration is incomplete');
  }
  if (parsed.data.ENVIRONMENT === 'staging') {
    const required = ['ACCESS_ISSUER', 'ACCESS_AUD', 'ADMIN_EMAILS'] as const;
    if (required.some((key) => !parsed.data[key]?.trim())) throw new Error('Staging configuration is incomplete');
  }
  if (parsed.data.ENVIRONMENT === 'production' || parsed.data.ENVIRONMENT === 'staging') {
    const adminEmails = (parsed.data.ADMIN_EMAILS ?? '').split(',').map((value) => value.trim()).filter(Boolean);
    if (adminEmails.length === 0) throw new Error('Administrator allowlist is not configured');
  }
  return parsed.data;
}

export function analyticsConfig(env: AppEnv) {
  const config = readConfig(env);
  const measurementId = config.GA_MEASUREMENT_ID?.trim() ?? '';
  const validMeasurementId = /^G-[A-Z0-9]+$/i.test(measurementId);
  return {
    enabled: config.ENVIRONMENT === 'production' && config.ANALYTICS_ENABLED === 'true' && validMeasurementId,
    measurementId: validMeasurementId ? measurementId : null,
  };
}

export function contactSubmissionsEnabled(env: AppEnv) {
  const config = readConfig(env);
  return (config.ENVIRONMENT === 'staging' || config.ENVIRONMENT === 'production')
    && config.CONTACT_SUBMISSIONS_ENABLED === 'true'
    && config.CONTACT_PRIVACY_APPROVED === 'true'
    && Boolean(config.TURNSTILE_SECRET_KEY && config.RESEND_API_KEY && config.RESEND_API_KEY !== 're_local_placeholder' && config.MAIL_FROM && config.ENQUIRY_RECIPIENT && config.RATE_LIMIT_SECRET);
}

export function indexNowKey(env: AppEnv): string | null {
  try {
    const key = readConfig(env).INDEXNOW_KEY?.trim() ?? '';
    return /^[a-z0-9-]{8,128}$/i.test(key) ? key : null;
  } catch {
    return null;
  }
}

export function trustedOrigin(env: AppEnv) {
  return readConfig(env).SITE_ORIGIN;
}
