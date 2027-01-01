import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { changeOfferPublication, getOffer } from '../../../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../../../server/auth/require-admin';
import { success, failure } from '../../../../../server/http';
import { submitIndexNow } from '../../../../../server/seo/indexnow';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative() }).strict();
export const POST: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision is required', 422);
    const id = params.id ?? '';
    const before = await getOffer(appEnv.DB, id);
    const result = await changeOfferPublication(appEnv.DB, { id, expectedRevision: parsed.data.expectedRevision, actor: identity.email, archive: false });
    const affected = ['/', ...(before.publishedCategory ? [`/${before.publishedCategory}`] : [])];
    const indexNow = await submitIndexNow(appEnv, appEnv.DB, affected, 'offer.unpublish');
    return success({ ...result, indexNow: { submitted: indexNow.submitted, httpStatus: indexNow.httpStatus } });
  } catch (error) { return adminError(error); }
};
