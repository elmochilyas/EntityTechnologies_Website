import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { entryCanonicalPath } from '../../../../../content/schemas/cms-entries';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../../server/auth/require-admin';
import { changeCmsEntryStatus } from '../../../../../server/cms/entries-repository';
import { failure, success } from '../../../../../server/http';
import { submitIndexNow } from '../../../../../server/seo/indexnow';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({
  expectedRevision: z.number().int().nonnegative(),
  status: z.enum(['draft', 'archived']),
}).strict();

export const POST: APIRoute = async ({ request, params }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision and target status are required', 422);
    const result = await changeCmsEntryStatus(appEnv.DB, {
      id: params.id ?? '',
      expectedRevision: parsed.data.expectedRevision,
      status: parsed.data.status,
      actor: identity.email,
    });
    const paths = [entryCanonicalPath(result.entryType, result.slug)];
    if (result.entryType === 'guide') paths.push('/insights');
    if (result.entryType === 'case_study') paths.push('/case-studies');
    const indexNow = await submitIndexNow(appEnv, appEnv.DB, paths, `cms_entry.${result.status}`);
    return success({ ...result, indexNow: { submitted: indexNow.submitted, httpStatus: indexNow.httpStatus } });
  } catch (error) {
    return adminError(error);
  }
};
