import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import { failure, success } from '../../../../server/http';
import { getSitemapRecords } from '../../../../server/seo';
import { submitIndexNow } from '../../../../server/seo/indexnow';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({
  urls: z.array(z.string().trim().min(1).max(300)).max(100).optional(),
}).strict();

export const POST: APIRoute = async ({ request }) => {
  try {
    await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const parsed = schema.safeParse(await readAdminJson(request));
    if (!parsed.success) return failure('VALIDATION_FAILED', 'Invalid IndexNow submission request', 422);
    let paths = parsed.data.urls ?? [];
    if (!paths.length) {
      const records = await getSitemapRecords(appEnv.DB, { includePrivacyPolicy: false });
      paths = records.filter((r) => r.seo.indexable).map((r) => r.path);
    }
    const result = await submitIndexNow(appEnv, appEnv.DB, paths, 'admin.manual');
    return success(result);
  } catch (error) {
    return adminError(error);
  }
};
