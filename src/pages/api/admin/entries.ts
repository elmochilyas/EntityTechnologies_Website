import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { cmsEntryTypeSchema, entrySlugSchema, secondaryKeywordsSchema } from '../../../content/schemas/cms-entries';
import { seoSchema } from '../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../server/auth/require-admin';
import { createCmsEntry, listAdminCmsEntries } from '../../../server/cms/entries-repository';
import { failure, success } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;

const createSchema = z
  .object({
    entryType: cmsEntryTypeSchema,
    slug: entrySlugSchema,
    parentPillar: z.enum(['access-control', 'cloud-solutions', 'it-infrastructure']).nullable().optional(),
    seo: seoSchema,
    data: z.unknown(),
    targetKeyword: z.string().trim().max(120).nullable().optional(),
    secondaryKeywords: secondaryKeywordsSchema,
  })
  .strict();

export const GET: APIRoute = async ({ request, url }) => {
  try {
    await requireAdmin(request, appEnv);
    const entryType = url.searchParams.get('entryType');
    const status = url.searchParams.get('status');
    return success(await listAdminCmsEntries(appEnv.DB, {
      ...(entryType ? { entryType } : {}),
      ...(status ? { status } : {}),
    }));
  } catch (error) {
    return adminError(error);
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = createSchema.safeParse(await readAdminJson(request, 128_000));
    if (!parsed.success) return failure('VALIDATION_FAILED', parsed.error.issues[0]?.message ?? 'Invalid entry payload', 422);
    const created = await createCmsEntry(appEnv.DB, {
      entryType: parsed.data.entryType,
      slug: parsed.data.slug,
      parentPillar: parsed.data.parentPillar ?? null,
      seo: parsed.data.seo,
      data: parsed.data.data,
      targetKeyword: parsed.data.targetKeyword ?? null,
      secondaryKeywords: parsed.data.secondaryKeywords ?? [],
      actor: identity.email,
    });
    return success(created, 201);
  } catch (error) {
    return adminError(error);
  }
};
