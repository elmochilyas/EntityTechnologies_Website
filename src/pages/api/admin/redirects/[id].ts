import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import { deleteRedirect, toggleRedirect } from '../../../../server/cms/redirects-repository';
import { failure, success } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const patchSchema = z.object({ enabled: z.boolean() }).strict();

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = patchSchema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'enabled boolean is required', 422);
    await toggleRedirect(appEnv.DB, params.id ?? '', parsed.data.enabled, identity.email);
    return success({ id: params.id, enabled: parsed.data.enabled });
  } catch (error) {
    return adminError(error);
  }
};

export const DELETE: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    await deleteRedirect(appEnv.DB, params.id ?? '', identity.email);
    return success({ id: params.id, deleted: true });
  } catch (error) {
    return adminError(error);
  }
};
