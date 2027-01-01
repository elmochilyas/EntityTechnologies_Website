import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import type { AppEnv } from '../../../../server/db/types';
import { failure, success } from '../../../../server/http';
import { assignMediaSlot, assignMediaSlotSchema } from '../../../../server/media/assign';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = assignMediaSlotSchema.safeParse(await readAdminJson(request));
    if (!parsed.success) {
      return failure('VALIDATION_FAILED', parsed.error.issues[0]?.message ?? 'Invalid media assignment request', 422);
    }
    const result = await assignMediaSlot(appEnv.DB, appEnv, parsed.data, identity.email);
    return success(result);
  } catch (error) {
    return adminError(error);
  }
};
