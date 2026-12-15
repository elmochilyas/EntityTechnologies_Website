import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../server/admin/api';
import { getAdminSettings, saveAdminSettings } from '../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../server/auth/require-admin';
import { success, failure } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const schema = z.object({ expectedRevision: z.number().int().nonnegative(), data: z.unknown() }).strict();
export const GET: APIRoute = async ({ request }) => { try { await requireAdmin(request, appEnv); return success(await getAdminSettings(appEnv.DB)); } catch (error) { return adminError(error); } };
export const PATCH: APIRoute = async ({ request }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const parsed = schema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('VALIDATION_FAILED', 'The settings payload is invalid', 422); return success(await saveAdminSettings(appEnv.DB, { data: parsed.data.data, expectedRevision: parsed.data.expectedRevision, actor: identity.email })); } catch (error) { return adminError(error); } };
