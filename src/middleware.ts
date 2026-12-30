import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { requireAdmin } from './server/auth/require-admin';
import type { AppEnv } from './server/db/types';
import { analyticsConfig, readConfig } from './server/config';

const isAdminPath = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/api/admin' || pathname.startsWith('/api/admin/');
const applySecurityHeaders = (response: Response, request: Request, env: AppEnv) => {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  let environment: string | null = null;
  try { environment = readConfig(env).ENVIRONMENT; } catch { /* keep strict production policy when configuration cannot be read */ }
  let analyticsEnabled: boolean;
  try { analyticsEnabled = analyticsConfig(env).enabled; } catch { analyticsEnabled = false; }
  const inlineScriptPolicy = environment === 'local' || environment === 'test' ? " 'unsafe-inline'" : '';
  const analyticsScriptPolicy = analyticsEnabled ? ' https://www.googletagmanager.com' : '';
  const analyticsConnectPolicy = analyticsEnabled ? ' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com' : '';
  const analyticsImgPolicy = analyticsEnabled ? ' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com' : '';
  headers.set('Content-Security-Policy', `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://challenges.cloudflare.com${analyticsScriptPolicy}${inlineScriptPolicy}; connect-src 'self' https://challenges.cloudflare.com${analyticsConnectPolicy}; frame-src https://challenges.cloudflare.com; img-src 'self' data:${analyticsImgPolicy}; font-src 'self'; style-src 'self' 'unsafe-inline'`);
  const pathname = new URL(request.url).pathname;
  if (isAdminPath(pathname) || pathname.startsWith('/admin/preview')) { headers.set('Cache-Control', 'no-store'); headers.set('X-Robots-Tag', 'noindex, nofollow'); }
  if (environment === 'staging') headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (environment === 'production') headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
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
