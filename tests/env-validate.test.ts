import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCloudflareConfigMode, validateEnvConfig } from '../scripts/validate-env';

const source = readFileSync(resolve('cloudflare.config.ts'), 'utf8');

describe('validate-env script', () => {
  it('validates the repository cloudflare.config.ts with no unsafe settings', () => {
    const local = validateEnvConfig('local', parseCloudflareConfigMode(source, 'local'));
    const staging = validateEnvConfig('staging', parseCloudflareConfigMode(source, 'staging'));
    const preview = validateEnvConfig('preview', parseCloudflareConfigMode(source, 'preview'));
    const production = validateEnvConfig('production', parseCloudflareConfigMode(source, 'production'));

    expect(local.readiness).toBe('READY');
    expect(staging.readiness).toBe('READY');
    expect(preview.readiness).toBe('READY');
    expect(production.readiness).toBe('READY');
    expect(production.findings.some((f) => f.level === 'error')).toBe(false);
    expect(production.findings.some((f) => f.code === 'MISSING_DB_ID')).toBe(false);
    expect(production.findings.some((f) => f.code === 'MISSING_TURNSTILE_SITE_KEY')).toBe(false);
    expect(production.findings.some((f) => f.code === 'MISSING_ACCESS_ISSUER')).toBe(false);
    expect(production.findings.some((f) => f.code === 'MISSING_ACCESS_AUD')).toBe(false);
  });

  it('blocks cross-environment database and bucket reuse in preview and production', () => {
    const previewConfig = {
      ...parseCloudflareConfigMode(source, 'preview'),
      dbId: '94c97ca3-96bc-4851-be4b-1ad9370ad0e5',
      mediaBucket: 'entity-technologies-production-media',
    };
    const previewResult = validateEnvConfig('preview', previewConfig);
    expect(previewResult.readiness).toBe('UNSAFE');
    expect(previewResult.findings.some((f) => f.code === 'CROSS_ENV_DB')).toBe(true);
    expect(previewResult.findings.some((f) => f.code === 'CROSS_ENV_MEDIA')).toBe(true);
  });

  it('flags unsafe production settings without leaking secret values', () => {
    const prodConfig = parseCloudflareConfigMode(source, 'production');
    const result = validateEnvConfig('production', prodConfig, {
      SITE_ORIGIN: 'http://www.entitytechnologiesltd.co.uk',
      CONTACT_SUBMISSIONS_ENABLED: 'true',
      CONTACT_PRIVACY_APPROVED: 'false',
      TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      ANALYTICS_ENABLED: 'true',
      GA_MEASUREMENT_ID: 'UA-INVALID',
      RESEND_API_KEY: 're_super_secret_should_never_appear',
    });

    expect(result.readiness).toBe('UNSAFE');
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain('re_super_secret_should_never_appear');
    const codes = new Set(result.findings.map((f) => f.code));
    expect(codes.has('NON_HTTPS_ORIGIN')).toBe(true);
    expect(codes.has('UNSAFE_CONTACT_GATE')).toBe(true);
    expect(codes.has('UNSAFE_TEST_TURNSTILE')).toBe(true);
    expect(codes.has('INVALID_GA_MEASUREMENT_ID')).toBe(true);
  });

  it('treats a missing administrator allowlist as unsafe in deployed modes', () => {
    const prodConfig = parseCloudflareConfigMode(source, 'production');
    const vars = { ...prodConfig.vars };
    delete vars.ADMIN_EMAILS;
    const result = validateEnvConfig('production', { ...prodConfig, vars });
    expect(result.readiness).toBe('UNSAFE');
    expect(result.findings.some((f) => f.code === 'MISSING_ADMIN_EMAILS')).toBe(true);
  });

  it('blocks cross-environment database reuse in production', () => {
    const prodConfig = {
      ...parseCloudflareConfigMode(source, 'production'),
      dbId: '03d3a935-8374-4c04-a382-693f0ce11f23',
    };
    const result = validateEnvConfig('production', prodConfig);
    expect(result.readiness).toBe('UNSAFE');
    expect(result.findings.some((f) => f.code === 'CROSS_ENV_DB')).toBe(true);
  });

  it('rejects hardcoded Worker secrets inside cloudflare.config.ts', () => {
    const prodConfig = parseCloudflareConfigMode(source, 'production');
    const result = validateEnvConfig('production', {
      ...prodConfig,
      vars: { ...prodConfig.vars, RESEND_API_KEY: 're_committed_secret_test' },
    });
    expect(result.readiness).toBe('UNSAFE');
    expect(result.findings.some((f) => f.code === 'COMMITTED_SECRET')).toBe(true);
    expect(JSON.stringify(result)).not.toContain('re_committed_secret_test');
  });

  it('requires runtime secrets when validating live runtime env with contact enabled', () => {
    const prodConfig = parseCloudflareConfigMode(source, 'production');
    const result = validateEnvConfig('production', prodConfig, {
      CONTACT_SUBMISSIONS_ENABLED: 'true',
      CONTACT_PRIVACY_APPROVED: 'true',
    });
    expect(result.readiness).toBe('UNSAFE');
    const codes = new Set(result.findings.map((f) => f.code));
    expect(codes.has('MISSING_TURNSTILE_SECRET_KEY')).toBe(true);
    expect(codes.has('MISSING_RESEND_API_KEY')).toBe(true);
    expect(codes.has('MISSING_RATE_LIMIT_SECRET')).toBe(true);
  });
});
