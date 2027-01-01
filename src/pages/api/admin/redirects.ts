import { env } from 'cloudflare:workers';
import { adminError, readAdminJson } from '../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../server/auth/require-admin';
import { createRedirect, listRedirects } from '../../../server/cms/redirects-repository';
import { success } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

export const GET: APIRoute = async ({ request }) => {
  try {
    await requireAdmin(request, appEnv);
    return success(await listRedirects(appEnv.DB));
  } catch (error) {
    return adminError(error);
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const body = await readAdminJson(request);
    return success(await createRedirect(appEnv.DB, body, identity.email), 201);
  } catch (error) {
    return adminError(error);
  }
};
