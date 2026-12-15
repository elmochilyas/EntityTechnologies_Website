import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { offerSchema, offerSlugSchema } from '../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../server/admin/api';
import { createOffer, listOffers } from '../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../server/auth/require-admin';
import { success, failure } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const createSchema = z.object({ slug: offerSlugSchema, data: offerSchema }).strict();
export const GET: APIRoute = async ({ request, url }) => { try { await requireAdmin(request, appEnv); const filters: { category?: string; status?: string; page: number } = { page: Number(url.searchParams.get('page') ?? 1) }; const category = url.searchParams.get('category'); const status = url.searchParams.get('status'); if (category) filters.category = category; if (status) filters.status = status; return success(await listOffers(appEnv.DB, filters)); } catch (error) { return adminError(error); } };
export const POST: APIRoute = async ({ request }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const parsed = createSchema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('VALIDATION_FAILED', 'The offer is incomplete or invalid', 422); return success(await createOffer(appEnv.DB, { slug: parsed.data.slug, data: parsed.data.data, actor: identity.email }), 201); } catch (error) { return adminError(error); } };
