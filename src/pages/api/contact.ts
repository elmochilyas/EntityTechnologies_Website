import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import type { AppEnv } from '../../server/db/types';
import { handleContactSubmission } from '../../server/contact/service';

export const prerender = false;
export const POST: APIRoute = ({ request }) => handleContactSubmission(request, env as unknown as AppEnv);
