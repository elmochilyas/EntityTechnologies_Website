import { describe, expect, it } from 'vitest';
import { generateKeyPair, SignJWT } from 'jose';
import { assertSameOrigin, AuthError, requireAdmin } from '../src/server/auth/require-admin';
import type { AppEnv } from '../src/server/db/types';

const baseEnv = (): AppEnv => ({ DB: {} as D1Database, MEDIA: {} as R2Bucket, ENVIRONMENT: 'test', SITE_ORIGIN: 'https://example.test', ACCESS_ISSUER: 'https://team.cloudflareaccess.com', ACCESS_AUD: 'audience', ADMIN_EMAILS: 'owner@example.test' });

describe('admin authentication', () => {
  it('allows only a valid configured identity', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const token = await new SignJWT({ email: 'owner@example.test' }).setProtectedHeader({ alg: 'RS256' }).setIssuer('https://team.cloudflareaccess.com').setAudience('audience').setSubject('subject').setExpirationTime('5m').sign(privateKey);
    const identity = await requireAdmin(new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': token } }), baseEnv(), { verificationKey: publicKey });
    expect(identity.email).toBe('owner@example.test');
  });

  it('rejects missing, expired, wrong issuer, wrong audience and forged tokens', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const env = baseEnv();
    const make = (issuer: string, audience: string, expired = false) => new SignJWT({ email: 'owner@example.test' }).setProtectedHeader({ alg: 'RS256' }).setIssuer(issuer).setAudience(audience).setExpirationTime(expired ? '0s' : '5m').sign(privateKey);
    await expect(requireAdmin(new Request('https://example.test/admin'), env)).rejects.toMatchObject({ status: 401 });
    await expect(requireAdmin(new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': await make(env.ACCESS_ISSUER!, env.ACCESS_AUD!, true) } }), env, { verificationKey: publicKey })).rejects.toMatchObject({ status: 401 });
    await expect(requireAdmin(new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': await make('https://wrong.test', env.ACCESS_AUD!) } }), env, { verificationKey: publicKey })).rejects.toMatchObject({ status: 401 });
    await expect(requireAdmin(new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': await make(env.ACCESS_ISSUER!, 'wrong') } }), env, { verificationKey: publicKey })).rejects.toMatchObject({ status: 401 });
    await expect(requireAdmin(new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': await make(env.ACCESS_ISSUER!, env.ACCESS_AUD!) } }), env, { verificationKey: await generateKeyPair('RS256').then((pair) => pair.publicKey) })).rejects.toMatchObject({ status: 401 });
  });

  it('rejects a valid token whose email is not allowlisted, and any token when the allowlist is empty', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const tokenFor = async (email: string) => new SignJWT({ email }).setProtectedHeader({ alg: 'RS256' }).setIssuer('https://team.cloudflareaccess.com').setAudience('audience').setSubject('subject').setExpirationTime('5m').sign(privateKey);
    const withToken = async (email: string) => new Request('https://example.test/admin', { headers: { 'Cf-Access-Jwt-Assertion': await tokenFor(email) } });
    await expect(requireAdmin(await withToken('attacker@evil.test'), baseEnv(), { verificationKey: publicKey })).rejects.toMatchObject({ status: 403 });
    await expect(requireAdmin(await withToken('owner@example.test'), { ...baseEnv(), ADMIN_EMAILS: '' }, { verificationKey: publicKey })).rejects.toMatchObject({ status: 403 });
    const withoutAllowlist = baseEnv(); delete withoutAllowlist.ADMIN_EMAILS;
    await expect(requireAdmin(await withToken('owner@example.test'), withoutAllowlist, { verificationKey: publicKey })).rejects.toMatchObject({ status: 403 });
    await expect(requireAdmin(await withToken('owner@example.test'), { ...baseEnv(), ADMIN_EMAILS: '  ,  ' }, { verificationKey: publicKey })).rejects.toMatchObject({ status: 403 });
  });

  it('rejects a missing or cross-origin mutation origin', () => {
    expect(() => assertSameOrigin(new Request('https://example.test/api/admin'), baseEnv())).toThrow(AuthError);
    expect(() => assertSameOrigin(new Request('https://example.test/api/admin', { headers: { Origin: 'https://evil.test' } }), baseEnv())).toThrow(AuthError);
    expect(() => assertSameOrigin(new Request('https://example.test/api/admin', { headers: { Origin: 'https://example.test' } }), baseEnv())).not.toThrow();
  });
});
