import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError, readAdminJson } from '../../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../../server/auth/require-admin';
import { deleteEnquiry, getEnquiry, updateEnquiryStatus } from '../../../../server/contact/repository';
import { failure, success } from '../../../../server/http';
import type { AppEnv } from '../../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const idSchema = z.string().uuid();
const patchSchema = z.object({ status: z.enum(['new', 'in_progress', 'resolved', 'archived']) }).strict();
const deleteSchema = z.object({ confirmation: z.literal('delete') }).strict();
function id(value: string | undefined) { const parsed = idSchema.safeParse(value); return parsed.success ? parsed.data : null; }

export const GET: APIRoute = async ({ request, params }) => { try { await requireAdmin(request, appEnv); const enquiryId = id(params.id); if (!enquiryId) return failure('NOT_FOUND', 'Enquiry not found', 404); return success({ enquiry: await getEnquiry(appEnv.DB, enquiryId) }); } catch (error) { return adminError(error); } };
export const PATCH: APIRoute = async ({ request, params }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const enquiryId = id(params.id); if (!enquiryId) return failure('NOT_FOUND', 'Enquiry not found', 404); const parsed = patchSchema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('VALIDATION_FAILED', 'The enquiry status is invalid', 422); const enquiry = await updateEnquiryStatus(appEnv.DB, { id: enquiryId, status: parsed.data.status, actor: identity.email }); return success({ enquiry }); } catch (error) { return adminError(error); } };
export const DELETE: APIRoute = async ({ request, params }) => { try { const identity = await requireAdmin(request, appEnv); assertSameOrigin(request, appEnv); const enquiryId = id(params.id); if (!enquiryId) return failure('NOT_FOUND', 'Enquiry not found', 404); const parsed = deleteSchema.safeParse(await readAdminJson(request)); if (!parsed.success) return failure('CONFIRMATION_REQUIRED', 'Confirm deletion of this enquiry', 422); return success(await deleteEnquiry(appEnv.DB, { id: enquiryId, actor: identity.email })); } catch (error) { return adminError(error); } };
