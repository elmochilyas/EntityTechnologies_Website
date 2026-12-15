import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { readConfig } from '../server/config';
import { sitemapUrl } from '../server/seo';
import type { AppEnv } from '../server/db/types';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

export const GET: APIRoute = async () => {
  try {
    const config = readConfig(appEnv);
    if (config.ENVIRONMENT !== 'production') {
      return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
    }
    const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview\nSitemap: ${sitemapUrl(appEnv)}\n`;
    return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate' } });
  } catch { return new Response('Robots policy unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }); }
};
