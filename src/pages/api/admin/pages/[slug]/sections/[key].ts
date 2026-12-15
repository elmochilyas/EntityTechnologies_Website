import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { pageSlugSchema } from '../../../../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../../../../server/admin/api';
import { saveSectionDraft } from '../../../../../../server/content/repository';
import { requireAdmin, assertSameOrigin } from '../../../../../../server/auth/require-admin';
import { success, failure } from '../../../../../../server/http';
import type { AppEnv } from '../../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative(), data: z.unknown() }).strict();
export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsedSlug = pageSlugSchema.safeParse(params.slug);
    if (!parsedSlug.success) return failure('NOT_FOUND', 'Unknown page', 404);
    const slug = parsedSlug.data;
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'The section payload is invalid', 422);
    return success(await saveSectionDraft(appEnv.DB, { slug, sectionKey: params.key ?? '', data: parsed.data.data, expectedRevision: parsed.data.expectedRevision, actor: identity.email }));
  } catch (error) { return adminError(error); }
};
