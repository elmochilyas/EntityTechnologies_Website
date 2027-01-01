import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { secondaryKeywordsSchema } from '../../../../content/schemas/cms-entries';
import { seoSchema } from '../../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import { getAdminCmsEntry, saveCmsEntryDraft } from '../../../../server/cms/entries-repository';
import { failure, success } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

const patchSchema = z
  .object({
    expectedRevision: z.number().int().nonnegative(),
    parentPillar: z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']).nullable().optional(),
    seo: seoSchema,
    data: z.unknown(),
    targetKeyword: z.string().trim().max(120).nullable().optional(),
    secondaryKeywords: secondaryKeywordsSchema,
  })
  .strict();

export const GET: APIRoute = async ({ request, params }) => {
  try {
    await requireAdmin(request, appEnv);
    return success(await getAdminCmsEntry(appEnv.DB, params.id ?? ''));
  } catch (error) {
    return adminError(error);
  }
};

export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = patchSchema.safeParse(await readAdminJson(request, 128_000));
    if (!parsed.success) return failure('VALIDATION_FAILED', parsed.error.issues[0]?.message ?? 'Invalid entry update', 422);
    const result = await saveCmsEntryDraft(appEnv.DB, {
      id: params.id ?? '',
      expectedRevision: parsed.data.expectedRevision,
      ...(parsed.data.parentPillar !== undefined ? { parentPillar: parsed.data.parentPillar } : {}),
      seo: parsed.data.seo,
      data: parsed.data.data,
      ...(parsed.data.targetKeyword !== undefined ? { targetKeyword: parsed.data.targetKeyword } : {}),
      ...(parsed.data.secondaryKeywords !== undefined ? { secondaryKeywords: parsed.data.secondaryKeywords } : {}),
      actor: identity.email,
    });
    return success(result);
  } catch (error) {
    return adminError(error);
  }
};
