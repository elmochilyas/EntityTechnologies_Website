import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../../server/auth/require-admin';
import { archiveMedia } from '../../../../../server/media/repository';
import { failure, success } from '../../../../../server/http';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative(), confirmation: z.literal('archive') }).strict();
export const POST: APIRoute = async ({ request, params }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const parsed = schema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('CONFIRMATION_REQUIRED', 'Confirm archiving this media asset', 422); return success(await archiveMedia(appEnv.DB, { id: params.id ?? '', expectedRevision: parsed.data.expectedRevision, actor: identity.email })); } catch (error) { return adminError(error); } };
