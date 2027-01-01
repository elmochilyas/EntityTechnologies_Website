import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { pageSlugSchema, seoSchema } from '../../../../../content/schemas/contracts';
import { secondaryKeywordsSchema } from '../../../../../content/schemas/cms-entries';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { saveSeoDraft } from '../../../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../../../server/auth/require-admin';
import { success, failure } from '../../../../../server/http';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({
  expectedRevision: z.number().int().nonnegative(),
  data: seoSchema,
  targetKeyword: z.string().trim().max(120).optional(),
  secondaryKeywords: secondaryKeywordsSchema,
  confirmDeindex: z.string().trim().max(20).optional(),
}).strict();
export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsedSlug = pageSlugSchema.safeParse(params.slug);
    if (!parsedSlug.success) return failure('NOT_FOUND', 'Unknown page', 404);
    const slug = parsedSlug.data;
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'The SEO metadata is invalid', 422);
    if (!parsed.data.data.indexable && parsed.data.confirmDeindex !== 'DEINDEX') {
      return failure(
        'DEINDEX_CONFIRMATION_REQUIRED',
        'To disable indexing on a core production page, explicitly confirm by sending confirmDeindex: "DEINDEX".',
        422,
      );
    }
    return success(await saveSeoDraft(appEnv.DB, {
      slug,
      data: parsed.data.data,
      expectedRevision: parsed.data.expectedRevision,
      actor: identity.email,
      ...(parsed.data.targetKeyword !== undefined ? { targetKeyword: parsed.data.targetKeyword } : {}),
      ...(parsed.data.secondaryKeywords !== undefined ? { secondaryKeywords: parsed.data.secondaryKeywords } : {}),
    }));
  } catch (error) { return adminError(error); }
};
