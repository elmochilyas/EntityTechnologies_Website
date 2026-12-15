import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { requireAdmin } from './server/auth/require-admin';
import type { AppEnv } from './server/db/types';
import { readConfig } from './server/config';

const isAdminPath = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/api/admin' || pathname.startsWith('/api/admin/');
const applySecurityHeaders = (response: Response, request: Request, env: AppEnv) => {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  let inlineScriptPolicy = '';
  try { const environment = readConfig(env).ENVIRONMENT; inlineScriptPolicy = environment === 'local' || environment === 'test' ? " 'unsafe-inline'" : ''; } catch { /* keep the strict production policy when configuration cannot be read */ }
  headers.set('Content-Security-Policy', `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://challenges.cloudflare.com${inlineScriptPolicy}; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'`);
  const pathname = new URL(request.url).pathname;
  if (isAdminPath(pathname) || pathname.startsWith('/admin/preview')) { headers.set('Cache-Control', 'no-store'); headers.set('X-Robots-Tag', 'noindex, nofollow'); }
  try { if (readConfig(env).ENVIRONMENT === 'production') headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains'); } catch { /* The route-specific config check remains fail-closed. */ }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};

export const onRequest = defineMiddleware(async (context, next) => {
  if (!isAdminPath(new URL(context.request.url).pathname)) return applySecurityHeaders(await next(), context.request, env as unknown as AppEnv);
  try {
    await requireAdmin(context.request, env as unknown as AppEnv);
    return applySecurityHeaders(await next(), context.request, env as unknown as AppEnv);
  } catch {
    return applySecurityHeaders(new Response('Unauthorised', { status: 401, headers: { 'Cache-Control': 'no-store' } }), context.request, env as unknown as AppEnv);
  }
});
