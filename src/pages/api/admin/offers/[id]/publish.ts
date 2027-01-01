import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { getOffer, publishOffer } from '../../../../../server/admin/repository';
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
    const result = await publishOffer(appEnv.DB, { id, expectedRevision: parsed.data.expectedRevision, actor: identity.email });
    const updated = await getOffer(appEnv.DB, id);
    const affected = ['/', ...(updated.publishedCategory ? [`/${updated.publishedCategory}`] : [])];
    const indexNow = await submitIndexNow(appEnv, appEnv.DB, affected, 'offer.publish');
    return success({ ...result, indexNow: { submitted: indexNow.submitted, httpStatus: indexNow.httpStatus } });
  } catch (error) { return adminError(error); }
};
