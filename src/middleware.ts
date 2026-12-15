import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { requireAdmin } from './server/auth/require-admin';
import type { AppEnv } from './server/db/types';

const isAdminPath = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/api/admin' || pathname.startsWith('/api/admin/');

export const onRequest = defineMiddleware(async (context, next) => {
  if (!isAdminPath(new URL(context.request.url).pathname)) return next();
  try {
    await requireAdmin(context.request, env as unknown as AppEnv);
    return next();
  } catch {
    return new Response('Unauthorised', { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
});
