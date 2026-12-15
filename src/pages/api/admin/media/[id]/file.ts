import { env } from 'cloudflare:workers';
import { adminError } from '../../../../../server/admin/api';
import { requireAdmin } from '../../../../../server/auth/require-admin';
import { getMediaForFile } from '../../../../../server/media/repository';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
export const GET: APIRoute = async ({ request, params }) => {
  try {
    await requireAdmin(request, appEnv);
    const media = await getMediaForFile(appEnv.DB, params.id ?? '');
    const object = await appEnv.MEDIA.get(media.storageKey);
    if (!object || !('body' in object) || !object.body) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
    const headers = new Headers({ 'Content-Type': media.mimeType, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' });
    return new Response(object.body, { headers });
  } catch (error) { return adminError(error); }
};
