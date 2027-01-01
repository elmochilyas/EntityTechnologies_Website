import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export type EnvMode = 'local' | 'staging' | 'preview' | 'production';
export type EnvReadiness = 'READY' | 'BLOCKED' | 'UNSAFE';

export interface EnvFinding {
  level: 'error' | 'warning' | 'info';
  code: string;
  message: string;
}

export interface EnvValidationResult {
  mode: EnvMode;
  readiness: EnvReadiness;
  findings: EnvFinding[];
}

export interface ExtractedEnvConfig {
  workerName: string | null;
  dbName: string | null;
  dbId: string | null;
  mediaBucket: string | null;
  vars: Record<string, string>;
}

const TEST_TURNSTILE_SITE_KEYS = new Set([
  '1x00000000000000000000AA',
  '2x00000000000000000000AB',
  '3x00000000000000000000FF',
]);

const WORKER_SECRET_KEYS = ['TURNSTILE_SECRET_KEY', 'RESEND_API_KEY', 'RATE_LIMIT_SECRET'] as const;

export function parseCloudflareConfigMode(source: string, mode: EnvMode): ExtractedEnvConfig {
  const vars: Record<string, string> = {};
  const workerName =
    mode === 'staging'
      ? (source.match(/name:\s*staging\s*\?\s*'([^']+)'/)?.[1] ?? null)
      : mode === 'preview'
        ? (source.match(/:\s*preview\s*\?\s*'([^']+)'/)?.[1] ?? null)
        : (source.match(/:\s*preview\s*\?\s*'[^']+'\s*:\s*'([^']+)'/)?.[1]
          ?? source.match(/name:\s*staging\s*\?\s*'[^']+'\s*:\s*'([^']+)'/)?.[1]
          ?? null);

  let block = '';
  const envStart = source.indexOf('env: staging');
  if (mode === 'staging' && envStart !== -1) {
    const previewIdx = source.indexOf(': preview', envStart);
    const prodIdx = source.indexOf(': production', envStart);
    const end = previewIdx !== -1 ? previewIdx : prodIdx;
    if (end !== -1) block = source.slice(envStart, end);
  } else if (mode === 'preview' && envStart !== -1) {
    const start = source.indexOf(': preview', envStart);
    const end = source.indexOf(': production', start);
    if (start !== -1 && end !== -1) block = source.slice(start, end);
  } else if (mode === 'production' && envStart !== -1) {
    const start = source.indexOf(': production', envStart);
    const end = source.indexOf('\n          : {', start);
    if (start !== -1 && end !== -1) block = source.slice(start, end);
  } else {
    const start = source.indexOf('\n          : {');
    if (start !== -1) block = source.slice(start);
  }

  const dbMatch = block.match(/DB:\s*bindings\.d1\(\{\s*name:\s*'([^']+)'(?:,\s*id:\s*'([^']+)')?\s*\}\)/);
  const r2Match = block.match(/MEDIA:\s*bindings\.r2\(\{\s*name:\s*'([^']+)'\s*\}\)/);
  for (const match of block.matchAll(/([A-Z0-9_]+):\s*bindings\.text\('([^']*)'\)/g)) {
    const key = match[1];
    const value = match[2];
    if (key !== undefined && value !== undefined) vars[key] = value;
  }

  return {
    workerName,
    dbName: dbMatch?.[1] ?? null,
    dbId: dbMatch?.[2] ?? null,
    mediaBucket: r2Match?.[1] ?? null,
    vars,
  };
}

export function validateEnvConfig(
  mode: EnvMode,
  config: ExtractedEnvConfig,
  runtimeEnv: Record<string, string | undefined> = {},
): EnvValidationResult {
  const findings: EnvFinding[] = [];
  const val = (key: string) => (runtimeEnv[key] !== undefined ? runtimeEnv[key] : config.vars[key]);

  if (!config.workerName) findings.push({ level: 'error', code: 'MISSING_WORKER_NAME', message: 'Worker name is missing.' });
  if (!config.dbName) findings.push({ level: 'error', code: 'MISSING_DB_BINDING', message: 'D1 database binding (DB) is missing.' });
  if (!config.mediaBucket) findings.push({ level: 'error', code: 'MISSING_MEDIA_BINDING', message: 'R2 media binding (MEDIA) is missing.' });

  const expectedEnv = mode === 'preview' ? 'staging' : mode;
  const envValue = val('ENVIRONMENT');
  if (envValue !== expectedEnv) {
    findings.push({ level: 'error', code: 'ENV_MISMATCH', message: `ENVIRONMENT is "${envValue ?? ''}", expected "${expectedEnv}".` });
  }

  const siteOrigin = val('SITE_ORIGIN') ?? '';
  let parsedOrigin: URL | null = null;
  try {
    parsedOrigin = new URL(siteOrigin);
  } catch {
    findings.push({ level: 'error', code: 'INVALID_SITE_ORIGIN', message: 'SITE_ORIGIN is missing or not a valid URL.' });
  }

  if (mode === 'local') {
    if (parsedOrigin && !['localhost', '127.0.0.1'].includes(parsedOrigin.hostname)) {
      findings.push({ level: 'warning', code: 'LOCAL_NON_LOCALHOST', message: 'Local SITE_ORIGIN does not target localhost/127.0.0.1.' });
    }
    if (val('ANALYTICS_ENABLED') === 'true') {
      findings.push({ level: 'error', code: 'UNSAFE_LOCAL_ANALYTICS', message: 'Analytics must remain disabled in local mode.' });
    }
  }

  if (mode === 'staging' || mode === 'preview' || mode === 'production') {
    if (parsedOrigin && parsedOrigin.protocol !== 'https:') {
      findings.push({ level: 'error', code: 'NON_HTTPS_ORIGIN', message: `${mode} SITE_ORIGIN must use HTTPS.` });
    }
    if (!config.dbId) {
      findings.push({
        level: 'warning',
        code: 'MISSING_DB_ID',
        message: `${mode} D1 database ID is not yet provisioned (remote DB required before deploy).`,
      });
    }
    if (!val('ACCESS_ISSUER')) {
      findings.push({ level: 'warning', code: 'MISSING_ACCESS_ISSUER', message: 'ACCESS_ISSUER is not configured (admin auth will fail closed).' });
    } else if (!val('ACCESS_ISSUER')?.startsWith('https://')) {
      findings.push({ level: 'error', code: 'INSECURE_ACCESS_ISSUER', message: 'ACCESS_ISSUER must use HTTPS.' });
    }
    if (!val('ACCESS_AUD')) {
      findings.push({ level: 'warning', code: 'MISSING_ACCESS_AUD', message: 'ACCESS_AUD is not configured (admin auth will fail closed).' });
    }
    if (!val('ADMIN_EMAILS')?.trim()) {
      findings.push({ level: 'error', code: 'MISSING_ADMIN_EMAILS', message: 'ADMIN_EMAILS allowlist is not configured; deployed admin auth fails closed without it.' });
    }
  }

  for (const secretKey of WORKER_SECRET_KEYS) {
    if (config.vars[secretKey] !== undefined) {
      findings.push({
        level: 'error',
        code: 'COMMITTED_SECRET',
        message: `${secretKey} must be stored as a Cloudflare Worker secret, never in cloudflare.config.ts.`,
      });
    }
  }

  const contactEnabled = val('CONTACT_SUBMISSIONS_ENABLED') === 'true';
  const privacyApproved = val('CONTACT_PRIVACY_APPROVED') === 'true';
  if (contactEnabled && !privacyApproved) {
    findings.push({
      level: 'error',
      code: 'UNSAFE_CONTACT_GATE',
      message: 'CONTACT_SUBMISSIONS_ENABLED is true while CONTACT_PRIVACY_APPROVED is not true.',
    });
  }
  if (contactEnabled) {
    const requiredConfigKeys = mode === 'production'
      ? (['MAIL_FROM', 'ENQUIRY_RECIPIENT', 'TURNSTILE_SITE_KEY'] as const)
      : (['MAIL_FROM', 'ENQUIRY_RECIPIENT'] as const);
    for (const key of requiredConfigKeys) {
      if (!val(key)) {
        findings.push({ level: 'error', code: `MISSING_${key}`, message: `${key} is required when contact submissions are enabled.` });
      }
    }
    if (Object.keys(runtimeEnv).length > 0) {
      for (const secretKey of WORKER_SECRET_KEYS) {
        if (!val(secretKey)) {
          findings.push({ level: 'error', code: `MISSING_${secretKey}`, message: `${secretKey} is required when contact submissions are enabled.` });
        }
      }
    } else {
      findings.push({
        level: 'info',
        code: 'CONTACT_RUNTIME_SECRETS',
        message: 'Runtime Worker secrets (TURNSTILE_SECRET_KEY, RESEND_API_KEY, RATE_LIMIT_SECRET) are enforced fail-closed at Worker runtime.',
      });
    }
  } else {
    findings.push({ level: 'info', code: 'CONTACT_DISABLED', message: 'Contact submissions are safely disabled.' });
  }

  const turnstileKey = val('TURNSTILE_SITE_KEY') ?? '';
  if (mode === 'production') {
    if (turnstileKey && TEST_TURNSTILE_SITE_KEYS.has(turnstileKey)) {
      findings.push({ level: 'error', code: 'UNSAFE_TEST_TURNSTILE', message: 'Production must not use a Cloudflare test Turnstile sitekey.' });
    }
    if (!turnstileKey) {
      findings.push({ level: 'warning', code: 'MISSING_TURNSTILE_SITE_KEY', message: 'Production TURNSTILE_SITE_KEY is not yet provisioned.' });
    }
    if (!val('ENQUIRY_RECIPIENT')) {
      findings.push({ level: 'warning', code: 'MISSING_ENQUIRY_RECIPIENT', message: 'ENQUIRY_RECIPIENT is missing.' });
    }
    if (!val('MAIL_FROM')) {
      findings.push({ level: 'warning', code: 'MISSING_MAIL_FROM', message: 'MAIL_FROM sender identity is pending Resend verification.' });
    }
  }

  const gaId = (val('GA_MEASUREMENT_ID') ?? '').trim();
  const analyticsEnabled = val('ANALYTICS_ENABLED') === 'true';
  if (gaId && !/^G-[A-Z0-9]+$/i.test(gaId)) {
    findings.push({ level: 'error', code: 'INVALID_GA_MEASUREMENT_ID', message: 'GA_MEASUREMENT_ID does not match GA4 format (G-XXXXXXXX).' });
  }
  if (analyticsEnabled && mode !== 'production') {
    findings.push({ level: 'error', code: 'UNSAFE_NON_PROD_ANALYTICS', message: `ANALYTICS_ENABLED must be false in ${mode} mode.` });
  }
  if (analyticsEnabled && !/^G-[A-Z0-9]+$/i.test(gaId)) {
    findings.push({ level: 'error', code: 'UNSAFE_ANALYTICS_NO_ID', message: 'ANALYTICS_ENABLED is true without a valid GA4 Measurement ID.' });
  }
  if (!analyticsEnabled) {
    findings.push({ level: 'info', code: 'ANALYTICS_DISABLED', message: 'Analytics collection is safely disabled.' });
  }

  if ((mode === 'staging' || mode === 'preview') && config.mediaBucket === 'entity-technologies-production-media') {
    findings.push({ level: 'error', code: 'CROSS_ENV_MEDIA', message: `${mode} must not bind the production media bucket.` });
  }
  if (mode === 'preview' && (config.dbId === '94c97ca3-96bc-4851-be4b-1ad9370ad0e5' || config.dbId === '03d3a935-8374-4c04-a382-693f0ce11f23')) {
    findings.push({ level: 'error', code: 'CROSS_ENV_DB', message: 'Preview must not bind the production or personal staging D1 database.' });
  }
  if (mode === 'preview' && config.mediaBucket === 'entity-technologies-staging-media') {
    findings.push({ level: 'error', code: 'CROSS_ENV_MEDIA', message: 'Preview must not bind the personal staging media bucket.' });
  }
  if (mode === 'production' && (config.dbId === '03d3a935-8374-4c04-a382-693f0ce11f23' || config.dbId === '5e17f3c9-ba13-43bf-813c-62f2c1c415fc')) {
    findings.push({ level: 'error', code: 'CROSS_ENV_DB', message: 'Production must not bind the staging or preview D1 database.' });
  }
  if (mode === 'production' && (config.mediaBucket === 'entity-technologies-staging-media' || config.mediaBucket === 'entity-technologies-preview-media')) {
    findings.push({ level: 'error', code: 'CROSS_ENV_MEDIA', message: 'Production must not bind the staging or preview media bucket.' });
  }

  const hasError = findings.some((f) => f.level === 'error');
  const hasWarning = findings.some((f) => f.level === 'warning');
  const readiness: EnvReadiness = hasError ? 'UNSAFE' : hasWarning ? 'BLOCKED' : 'READY';
  return { mode, readiness, findings };
}

function main() {
  const args = process.argv.slice(2);
  const all = args.includes('--all') || args.length === 0;
  const modeArgIndex = args.indexOf('--mode');
  const allModes: EnvMode[] = ['local', 'staging', 'preview', 'production'];
  const requestedModes: EnvMode[] = all
    ? allModes
    : modeArgIndex !== -1 && allModes.includes(args[modeArgIndex + 1] as EnvMode)
      ? [args[modeArgIndex + 1] as EnvMode]
      : allModes;

  const configPath = resolve('cloudflare.config.ts');
  const source = readFileSync(configPath, 'utf8');

  let hasUnsafe = false;
  for (const mode of requestedModes) {
    const extracted = parseCloudflareConfigMode(source, mode);
    const result = validateEnvConfig(mode, extracted);
    if (result.readiness === 'UNSAFE') hasUnsafe = true;
    console.log(`\n[${mode.toUpperCase()}] Readiness: ${result.readiness} (worker=${extracted.workerName ?? 'missing'}, db=${extracted.dbName ?? 'missing'}, r2=${extracted.mediaBucket ?? 'missing'})`);
    for (const finding of result.findings) {
      const prefix = finding.level === 'error' ? 'ERROR' : finding.level === 'warning' ? 'PENDING' : 'OK';
      console.log(`  - [${prefix}] ${finding.code}: ${finding.message}`);
    }
  }

  if (hasUnsafe) {
    console.error('\nEnvironment validation failed due to UNSAFE configuration.');
    process.exitCode = 1;
  } else {
    console.log('\nEnvironment validation passed (no unsafe configuration detected; secret values were never printed).');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
