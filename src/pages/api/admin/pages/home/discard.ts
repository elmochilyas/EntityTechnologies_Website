import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { requireAdmin, assertSameOrigin, AuthError } from '../../../../../server/auth/require-admin';
import { ContentError, discardDraft } from '../../../../../server/content/repository';
import { boundedJson, failure, success } from '../../../../../server/http';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative() }).strict();
export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = schema.safeParse(await boundedJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision is required', 422);
    return success(await discardDraft(appEnv.DB, { slug: 'home', expectedRevision: parsed.data.expectedRevision, actor: identity.email }));
  } catch (error) {
    if (error instanceof AuthError) return failure(error.status === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN', error.message, error.status);
    if (error instanceof ContentError) return failure(error.code, error.message, error.code === 'CONFLICT' ? 409 : error.code === 'VALIDATION' ? 422 : error.code === 'NOT_FOUND' ? 404 : 503);
    return failure('BAD_REQUEST', 'The request could not be processed', 400);
  }
};
