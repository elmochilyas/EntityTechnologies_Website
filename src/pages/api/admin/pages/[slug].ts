import { env } from 'cloudflare:workers';
import { pageSlugSchema } from '../../../../content/schemas/contracts';
import { adminError } from '../../../../server/admin/api';
import { getAdminPage } from '../../../../server/admin/repository';
import { requireAdmin } from '../../../../server/auth/require-admin';
import { failure, success } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
export const GET: APIRoute = async ({ request, params }) => {
  try {
    await requireAdmin(request, appEnv);
    const parsedSlug = pageSlugSchema.safeParse(params.slug);
    if (!parsedSlug.success) return failure('NOT_FOUND', 'Unknown page', 404);
    const slug = parsedSlug.data;
    const page = await getAdminPage(appEnv.DB, slug);
    return success({ page: page.page, sections: page.sections });
  } catch (error) { return adminError(error); }
};
