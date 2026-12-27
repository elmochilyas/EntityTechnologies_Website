import { env } from 'cloudflare:workers';
import { getMediaForFile } from '../../server/media/repository';
import { ContentError } from '../../server/content/repository';
import type { AppEnv } from '../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
export const GET: APIRoute = async ({ params }) => {
  try {
    const media = await getMediaForFile(appEnv.DB, params.id ?? '', true);
    const object = await appEnv.MEDIA.get(media.storageKey);
    if (!object || !('body' in object) || !object.body) return new Response('Not found', { status: 404 });
    return new Response(object.body, { headers: { 'Content-Type': media.mimeType, 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800', 'X-Content-Type-Options': 'nosniff' } });
  } catch (error) {
    if (error instanceof ContentError && error.code === 'NOT_FOUND') return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    return new Response('Media unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
