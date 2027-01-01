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
    const disallowTraining = config.AI_TRAINING_CRAWLERS_DISALLOW === 'true';
    const blocks = [
      // Search & AI retrieval crawlers explicitly allowed (separate from training bots).
      'User-agent: Googlebot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: Bingbot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: OAI-SearchBot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: ChatGPT-User\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: PerplexityBot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: Claude-SearchBot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      'User-agent: Applebot\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      ...(disallowTraining
        ? [
            'User-agent: GPTBot\nDisallow: /',
            'User-agent: ClaudeBot\nDisallow: /',
            'User-agent: Google-Extended\nDisallow: /',
          ]
        : []),
      'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nDisallow: /admin/preview',
      `Sitemap: ${sitemapUrl(appEnv)}`,
    ];
    return new Response(`${blocks.join('\n\n')}\n`, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300, must-revalidate' },
    });
  } catch { return new Response('Robots policy unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } }); }
};
