import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { contactSubmissionsEnabled, readConfig } from '../server/config';
import { canonicalUrl, getSitemapRecords } from '../server/seo';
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
    const includePrivacyPolicy = config.ENVIRONMENT === 'production' && contactSubmissionsEnabled(appEnv);
    const records = await getSitemapRecords(appEnv.DB, { includePrivacyPolicy });
    const seen = new Set<string>();
    const urls = records
      .filter((record) => record.seo.indexable)
      .filter((record) => {
        if (seen.has(record.path)) return false;
        seen.add(record.path);
        return true;
      })
      .map((record) => `  <url><loc>${escapeXml(canonicalUrl(appEnv, record.path))}</loc>${record.lastmod ? `<lastmod>${escapeXml(record.lastmod)}</lastmod>` : ''}</url>`)
      .join('\n');
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    const headers = new Headers({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate' });
    if (config.ENVIRONMENT !== 'production') headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(body, { headers });
  } catch { return new Response('Sitemap unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }); }
};
