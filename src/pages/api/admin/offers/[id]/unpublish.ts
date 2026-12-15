import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../../server/admin/api';
import { changeOfferPublication } from '../../../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../../../server/auth/require-admin';
import { success, failure } from '../../../../../server/http';
import type { AppEnv } from '../../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative() }).strict();
export const POST: APIRoute = async ({ request, params }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const parsed = schema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('VALIDATION_FAILED', 'A valid revision is required', 422); return success(await changeOfferPublication(appEnv.DB, { id: params.id ?? '', expectedRevision: parsed.data.expectedRevision, actor: identity.email, archive: false })); } catch (error) { return adminError(error); } };
