import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { offerSchema, offerSlugSchema } from '../../../../content/schemas/contracts';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { getOffer, saveOfferDraft } from '../../../../server/admin/repository';
import { requireAdmin, assertSameOrigin } from '../../../../server/auth/require-admin';
import { success, failure } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const patchSchema = z.object({ expectedRevision: z.number().int().nonnegative(), slug: offerSlugSchema.optional(), data: offerSchema }).strict();
export const GET: APIRoute = async ({ request, params }) => { try { await requireAdmin(request, appEnv); return success({ offer: await getOffer(appEnv.DB, params.id ?? '') }); } catch (error) { return adminError(error); } };
export const PATCH: APIRoute = async ({ request, params }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const parsed = patchSchema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('VALIDATION_FAILED', 'The offer is incomplete or invalid', 422); const options: { id: string; data: unknown; expectedRevision: number; actor: string; slug?: string } = { id: params.id ?? '', data: parsed.data.data, expectedRevision: parsed.data.expectedRevision, actor: identity.email }; if (parsed.data.slug) options.slug = parsed.data.slug; return success(await saveOfferDraft(appEnv.DB, options)); } catch (error) { return adminError(error); } };
