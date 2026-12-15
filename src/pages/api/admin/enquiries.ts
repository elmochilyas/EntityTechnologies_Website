import { env } from 'cloudflare:workers';
import { adminError } from '../../../server/admin/api';
import { requireAdmin } from '../../../server/auth/require-admin';
import { listEnquiries } from '../../../server/contact/repository';
import { success } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
export const GET: APIRoute = async ({ request, url }) => { try { await requireAdmin(request, appEnv); const filters: { search?: string; status?: string; emailStatus?: string; page: number } = { page: Number(url.searchParams.get('page') ?? 1) }; const search = url.searchParams.get('search'); const status = url.searchParams.get('status'); const emailStatus = url.searchParams.get('emailStatus'); if (search) filters.search = search; if (status) filters.status = status; if (emailStatus) filters.emailStatus = emailStatus; return success(await listEnquiries(appEnv.DB, filters)); } catch (error) { return adminError(error); } };
