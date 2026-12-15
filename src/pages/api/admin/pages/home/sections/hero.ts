import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { heroSchema } from '../../../../../../content/schemas/contracts';
import { requireAdmin, assertSameOrigin, AuthError } from '../../../../../../server/auth/require-admin';
import { ContentError, saveSectionDraft } from '../../../../../../server/content/repository';
import { boundedJson, failure, success } from '../../../../../../server/http';
import type { AppEnv } from '../../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const payloadSchema = z.object({ expectedRevision: z.number().int().nonnegative(), data: heroSchema }).strict();

function mapError(error: unknown) {
  if (error instanceof AuthError) return failure(error.status === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN', error.message, error.status);
  if (error instanceof ContentError) return failure(error.code, error.message, error.code === 'CONFLICT' ? 409 : error.code === 'NOT_FOUND' ? 404 : error.code === 'VALIDATION' ? 422 : 503);
  return failure('BAD_REQUEST', 'The request could not be processed', 400);
}

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = payloadSchema.safeParse(await boundedJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'The hero content is invalid', 422);
    return success(await saveSectionDraft(appEnv.DB, { slug: 'home', sectionKey: 'hero', data: parsed.data.data, expectedRevision: parsed.data.expectedRevision, actor: identity.email }));
  } catch (error) {
    return mapError(error);
  }
};
