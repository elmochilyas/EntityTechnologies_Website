import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../../server/auth/require-admin';
import { getEnquiry } from '../../../../../server/contact/repository';
import { attemptEnquiryNotification } from '../../../../../server/email/resend';
import { failure, success } from '../../../../../server/http';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ confirmation: z.literal('retry') }).strict();
const idSchema = z.string().uuid();
export const POST: APIRoute = async ({ request, params }) => {
  try {
    await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv);
    const enquiryId = idSchema.safeParse(params.id); if (!enquiryId.success) return failure('NOT_FOUND', 'Enquiry not found', 404);
    const parsed = schema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('CONFIRMATION_REQUIRED', 'Confirm the notification retry after checking the provider records', 422);
    const enquiry = await getEnquiry(appEnv.DB, enquiryId.data);
    const outcome = await attemptEnquiryNotification(appEnv.DB, enquiry, appEnv, { allowOutsideIdempotencyWindow: true });
    return success({ outcome });
  } catch (error) { return adminError(error); }
};
