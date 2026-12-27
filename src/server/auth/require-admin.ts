import { createRemoteJWKSet, jwtVerify } from 'jose';
import { readConfig } from '../config';
import type { AppEnv } from '../db/types';

export class AuthError extends Error {
  constructor(public readonly status: 401 | 403, message = 'Administrator authentication required') {
    super(message);
    this.name = 'AuthError';
  }
}

export interface AdminIdentity {
  email: string;
  subject?: string;
}

interface VerificationOptions {
  testIdentity?: AdminIdentity;
  jwks?: ReturnType<typeof createRemoteJWKSet>;
  verificationKey?: Parameters<typeof jwtVerify>[1];
}

export async function requireAdmin(request: Request, env: AppEnv, options: VerificationOptions = {}) {
  const config = readConfig(env);
  if (options.testIdentity && (config.ENVIRONMENT === 'test' || config.ENVIRONMENT === 'local')) {
    return options.testIdentity;
  }
  if (!config.ACCESS_ISSUER || !config.ACCESS_AUD) throw new AuthError(401, 'Administrator authentication is not configured');

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) throw new AuthError(401);
  try {
    const issuer = new URL(config.ACCESS_ISSUER);
    const jwks = options.jwks ?? createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer));
    const verified = await jwtVerify(token, options.verificationKey ?? jwks, {
      issuer: config.ACCESS_ISSUER,
      audience: config.ACCESS_AUD,
      algorithms: ['RS256'],
    });
    const email = typeof verified.payload.email === 'string' ? verified.payload.email : undefined;
    const subject = typeof verified.payload.sub === 'string' ? verified.payload.sub : undefined;
    if (!email) throw new AuthError(403, 'Administrator identity is incomplete');
    const allowlist = (config.ADMIN_EMAILS ?? '')
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (allowlist.length === 0) throw new AuthError(403, 'Administrator allowlist is not configured');
    if (!allowlist.includes(email.toLowerCase())) throw new AuthError(403, 'Administrator identity is not allowed');
    return subject ? { email, subject } satisfies AdminIdentity : { email } satisfies AdminIdentity;
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(401, 'Invalid administrator token');
  }
}

export function assertSameOrigin(request: Request, env: AppEnv) {
  const origin = request.headers.get('Origin');
  if (!origin || origin !== readConfig(env).SITE_ORIGIN) throw new AuthError(403, 'Invalid request origin');
}
