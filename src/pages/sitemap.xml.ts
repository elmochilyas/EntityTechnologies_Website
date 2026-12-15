import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { readConfig } from '../server/config';
import { getSitemapRecords } from '../server/seo';
import { canonicalUrl } from '../server/seo';
import type { AppEnv } from '../server/db/types';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character] ?? character);
}

export const GET: APIRoute = async () => {
  let config;
  try { config = readConfig(appEnv); } catch { return new Response('Sitemap unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }); }
  if (config.ENVIRONMENT === 'staging') return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
  try {
    const records = await getSitemapRecords(appEnv.DB);
    const urls = records.filter((record) => record.seo.indexable).map((record) => `  <url><loc>${escapeXml(canonicalUrl(appEnv, record.slug === 'home' ? '/' : `/${record.slug}`))}</loc>${record.publishedAt ? `<lastmod>${escapeXml(record.publishedAt)}</lastmod>` : ''}</url>`).join('\n');
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    const headers = new Headers({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate' });
    if (config.ENVIRONMENT !== 'production') headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(body, { headers });
  } catch { return new Response('Sitemap unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }); }
};
