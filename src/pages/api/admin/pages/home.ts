import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { heroSchema } from '../../../../content/schemas/contracts';
import { requireAdmin, assertSameOrigin, AuthError } from '../../../../server/auth/require-admin';
import { ContentError, discardDraft, getDraftHero, publishPage, saveSectionDraft } from '../../../../server/content/repository';
import { boundedJson, failure, success } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const mutationSchema = z.object({ expectedRevision: z.number().int().nonnegative(), data: heroSchema }).strict();
const revisionSchema = z.object({ expectedRevision: z.number().int().nonnegative() }).strict();

function mapError(error: unknown) {
  if (error instanceof AuthError) return failure(error.status === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN', error.message, error.status);
  if (error instanceof ContentError) {
    const status = error.code === 'CONFLICT' ? 409 : error.code === 'NOT_FOUND' ? 404 : error.code === 'VALIDATION' ? 422 : 503;
    return failure(error.code, error.message, status);
  }
  return failure('BAD_REQUEST', 'The request could not be processed', 400);
}

export const GET: APIRoute = async ({ request }) => {
  try {
    await requireAdmin(request, appEnv);
    const view = await getDraftHero(appEnv.DB);
    return success({ slug: view.page.page.slug, revision: view.page.page.revision, publishedRevision: view.page.page.publishedRevision, draft: view.hero });
  } catch (error) {
    return mapError(error);
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = mutationSchema.safeParse(await boundedJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'The hero content is invalid', 422, { data: 'Please check the highlighted fields.' });
    const result = await saveSectionDraft(appEnv.DB, { slug: 'home', sectionKey: 'hero', data: parsed.data.data, expectedRevision: parsed.data.expectedRevision, actor: identity.email });
    return success(result);
  } catch (error) {
    return mapError(error);
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = revisionSchema.safeParse(await boundedJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision is required', 422);
    const path = new URL(request.url).pathname;
    const result = path.endsWith('/publish')
      ? await publishPage(appEnv.DB, { slug: 'home', expectedRevision: parsed.data.expectedRevision, actor: identity.email })
      : await discardDraft(appEnv.DB, { slug: 'home', expectedRevision: parsed.data.expectedRevision, actor: identity.email });
    return success(result);
  } catch (error) {
    return mapError(error);
  }
};
