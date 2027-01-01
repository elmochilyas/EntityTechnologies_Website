import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { pageSlugSchema } from '../../../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { publishPage } from '../../../../../server/content/repository';
import { requireAdmin, assertSameOrigin } from '../../../../../server/auth/require-admin';
import { success, failure } from '../../../../../server/http';
import { canonicalRoutes } from '../../../../../server/seo';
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
    const parsedSlug = pageSlugSchema.safeParse(params.slug);
    if (!parsedSlug.success) return failure('NOT_FOUND', 'Unknown page', 404);
    const slug = parsedSlug.data;
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision is required', 422);
    const result = await publishPage(appEnv.DB, { slug, expectedRevision: parsed.data.expectedRevision, actor: identity.email });
    const indexNow = await submitIndexNow(appEnv, appEnv.DB, [canonicalRoutes[slug]], 'page.publish');
    return success({ ...result, indexNow: { submitted: indexNow.submitted, httpStatus: indexNow.httpStatus } });
  } catch (error) { return adminError(error); }
};
