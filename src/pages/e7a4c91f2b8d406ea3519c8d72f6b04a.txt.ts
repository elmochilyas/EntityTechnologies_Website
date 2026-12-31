import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { indexNowKey } from '../server/config';
import type { AppEnv } from '../server/db/types';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

export const GET: APIRoute = async () => {
  const key = indexNowKey(appEnv);
  if (!key || key !== 'e7a4c91f2b8d406ea3519c8d72f6b04a') {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  return new Response(key, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
