import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { requireAdmin } from './server/auth/require-admin';
import { findEnabledRedirect } from './server/cms/redirects-repository';
import type { AppEnv } from './server/db/types';
import { analyticsConfig, readConfig } from './server/config';

const isAdminPath = (pathname: string) =>
  pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/api/admin' || pathname.startsWith('/api/admin/');

const isStaticAssetPath = (pathname: string) =>
  pathname.startsWith('/_astro/') ||
  pathname.startsWith('/images/') ||
  pathname.startsWith('/brand/') ||
  pathname.startsWith('/fonts/') ||
  pathname.startsWith('/.well-known/') ||
  /\.(?:css|js|mjs|webp|png|jpe?g|svg|ico|woff2?|json|xml|txt|webmanifest)$/i.test(pathname);

const BUILTIN_REDIRECTS: Record<string, string> = {
  '/guides': '/insights',
};

const applySecurityHeaders = (response: Response, request: Request, appEnv: AppEnv) => {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  let environment: string | null = null;
  try {
    environment = readConfig(appEnv).ENVIRONMENT;
  } catch {
    /* keep strict production policy when configuration cannot be read */
  }
  let analyticsEnabled: boolean;
  try {
    analyticsEnabled = analyticsConfig(appEnv).enabled;
  } catch {
    analyticsEnabled = false;
  }
  const inlineScriptPolicy = environment === 'local' || environment === 'test' ? " 'unsafe-inline'" : '';
  const analyticsScriptPolicy = analyticsEnabled ? ' https://www.googletagmanager.com' : '';
  const analyticsConnectPolicy = analyticsEnabled
    ? ' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com'
    : '';
  const analyticsImgPolicy = analyticsEnabled
    ? ' https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com'
    : '';
  headers.set(
    'Content-Security-Policy',
    `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://challenges.cloudflare.com${analyticsScriptPolicy}${inlineScriptPolicy}; connect-src 'self' https://challenges.cloudflare.com${analyticsConnectPolicy}; frame-src https://challenges.cloudflare.com; img-src 'self' data:${analyticsImgPolicy}; font-src 'self'; style-src 'self' 'unsafe-inline'`,
  );

  const url = new URL(request.url);
  const pathname = url.pathname;
  if (isAdminPath(pathname) || pathname.startsWith('/admin/preview')) {
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (environment === 'staging') {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (response.status === 404 || response.status >= 500) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Cache-Control', 'private, no-store');
  } else if (pathname === '/contact' && url.search.length > 1) {
    headers.set('X-Robots-Tag', 'noindex, follow');
    headers.set('Cache-Control', 'private, no-store');
  } else if (
    response.status === 200 &&
    !isStaticAssetPath(pathname) &&
    !pathname.startsWith('/api/') &&
    !headers.has('Cache-Control')
  ) {
    headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
  }

  if (environment === 'production') {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};

function redirectResponse(request: Request, targetPath: string, status: 301 | 302, appEnv: AppEnv) {
  const url = new URL(request.url);
  let location = `${targetPath}${url.search}`;
  try {
    const config = readConfig(appEnv);
    if (config.ENVIRONMENT === 'production') {
      const origin = new URL(config.SITE_ORIGIN).toString().replace(/\/$/, '');
      location = `${origin}${targetPath}${url.search}`;
    }
  } catch {
    /* fall back to relative location */
  }
  return applySecurityHeaders(
    new Response(null, { status, headers: { Location: location, 'Cache-Control': status === 301 ? 'public, max-age=300' : 'no-store' } }),
    request,
    appEnv,
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const appEnv = env as unknown as AppEnv;
  const url = new URL(context.request.url);
  const pathname = url.pathname;

  if (isAdminPath(pathname)) {
    try {
      await requireAdmin(context.request, appEnv);
      return applySecurityHeaders(await next(), context.request, appEnv);
    } catch {
      return applySecurityHeaders(new Response('Unauthorised', { status: 401, headers: { 'Cache-Control': 'no-store' } }), context.request, appEnv);
    }
  }

  // Normalise non-root trailing slashes using permanent 301 redirects (preserving query strings).
  if (
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    pathname !== '/' &&
    pathname.endsWith('/') &&
    !pathname.startsWith('/api/') &&
    !isStaticAssetPath(pathname)
  ) {
    const stripped = pathname.replace(/\/+$/, '') || '/';
    return redirectResponse(context.request, stripped, 301, appEnv);
  }

  // Built-in alias redirects and CMS-managed SEO redirects.
  if (
    (context.request.method === 'GET' || context.request.method === 'HEAD') &&
    !pathname.startsWith('/api/') &&
    !isStaticAssetPath(pathname) &&
    pathname !== '/'
  ) {
    const builtin = BUILTIN_REDIRECTS[pathname];
    if (builtin) {
      return redirectResponse(context.request, builtin, 301, appEnv);
    }
    if (!['/access-control', '/cloud-solutions', '/it-infrastructure', '/education', '/contact', '/privacy-policy', '/about', '/insights', '/case-studies'].includes(pathname)) {
      const dbRedirect = await findEnabledRedirect(appEnv.DB, pathname);
      if (dbRedirect) {
        return redirectResponse(context.request, dbRedirect.targetPath, dbRedirect.statusCode, appEnv);
      }
    }
  }

  return applySecurityHeaders(await next(), context.request, appEnv);
});
