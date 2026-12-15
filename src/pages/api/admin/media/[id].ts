import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import { getMedia, updateMedia } from '../../../../server/media/repository';
import { readAdminJson } from '../../../../server/admin/api';
import { success, failure } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const patchSchema = z.object({ expectedRevision: z.number().int().nonnegative(), altText: z.string().trim().min(1).max(200), sourceNote: z.string().trim().max(500).optional().nullable(), approve: z.boolean(), rightsAcknowledged: z.boolean().default(false), confidentialityAcknowledged: z.boolean().default(false), publicationAcknowledged: z.boolean().default(false) }).strict().refine((value) => !value.approve || (value.rightsAcknowledged && value.confidentialityAcknowledged && value.publicationAcknowledged), 'Approval acknowledgements are required');

export const GET: APIRoute = async ({ request, params }) => { try { await requireAdmin(request, appEnv); return success({ media: await getMedia(appEnv.DB, params.id ?? '') }); } catch (error) { return adminError(error); } };
export const PATCH: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv);
    const parsed = patchSchema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'The media update is invalid', 422);
    return success(await updateMedia(appEnv.DB, { ...parsed.data, id: params.id ?? '', actor: identity.email, sourceNote: parsed.data.sourceNote ?? null }));
  } catch (error) { return adminError(error); }
};
