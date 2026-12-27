import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { adminError } from '../../../server/admin/api';
import { assertSameOrigin, requireAdmin } from '../../../server/auth/require-admin';
import { createMedia, listMedia } from '../../../server/media/repository';
import { inspectImage, MAX_IMAGE_BYTES, MediaValidationError, stripImageMetadata } from '../../../server/media/image';
import { failure, success } from '../../../server/http';
import type { AppEnv } from '../../../server/db/types';
import type { APIRoute } from 'astro';

export const prerender = false;
const appEnv = env as unknown as AppEnv;
const metadataSchema = z.object({ altText: z.string().trim().min(1).max(200), sourceNote: z.string().trim().max(500).optional().default('') }).strict();
const MAX_MULTIPART_BYTES = MAX_IMAGE_BYTES + 256 * 1024;

function mediaRequestError(error: unknown) {
  if (error instanceof MediaValidationError) return failure(error.status === 415 ? 'UNSUPPORTED_MEDIA' : 'INVALID_MEDIA', error.message, error.status);
  return adminError(error);
}

export const GET: APIRoute = async ({ request, url }) => {
  try {
    await requireAdmin(request, appEnv);
    const filters: { status?: string; search?: string; page: number } = { page: Number(url.searchParams.get('page') ?? 1) };
    const status = url.searchParams.get('status'); const search = url.searchParams.get('search');
    if (status) filters.status = status; if (search) filters.search = search;
    return success(await listMedia(appEnv.DB, filters));
  } catch (error) { return mediaRequestError(error); }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const identity = await requireAdmin(request, appEnv);
    assertSameOrigin(request, appEnv);
    const contentType = request.headers.get('Content-Type') ?? '';
    if (!contentType.toLowerCase().startsWith('multipart/form-data;')) return failure('UNSUPPORTED_MEDIA', 'A multipart image upload is required', 415);
    const declaredLength = Number(request.headers.get('Content-Length') ?? 0);
    if (declaredLength > MAX_MULTIPART_BYTES) return failure('REQUEST_TOO_LARGE', 'The upload is too large', 413);
    const body = await request.arrayBuffer();
    if (body.byteLength > MAX_MULTIPART_BYTES) return failure('REQUEST_TOO_LARGE', 'The upload is too large', 413);
    const form = await new Response(body, { headers: { 'Content-Type': contentType } }).formData();
    const files = form.getAll('file').filter((value): value is File => typeof File !== 'undefined' && value instanceof File);
    if (files.length !== 1) return failure('VALIDATION_FAILED', 'Choose exactly one image file', 422);
    const file = files[0];
    if (!file) return failure('VALIDATION_FAILED', 'Choose exactly one image file', 422);
    if (file.size < 1 || file.size > MAX_IMAGE_BYTES) return failure('REQUEST_TOO_LARGE', 'The image must be no larger than 5 MiB', 413);
    const metadata = metadataSchema.safeParse({ altText: form.get('altText') ?? '', sourceNote: form.get('sourceNote') ?? '' });
    if (!metadata.success) return failure('VALIDATION_FAILED', 'The image metadata is invalid', 422);
    const bytes = await file.arrayBuffer();
    const inspected = inspectImage(bytes, file.type || undefined);
    const cleaned = stripImageMetadata(bytes, inspected);
    const mediaId = crypto.randomUUID();
    const storageKey = `media/${mediaId}.${inspected.extension}`;
    try {
      const stored = await appEnv.MEDIA.put(storageKey, cleaned, { httpMetadata: { contentType: inspected.mimeType, cacheControl: 'private, no-store' } });
      if (!stored) throw new Error('r2_write_failed');
      try {
        const media = await createMedia(appEnv.DB, { id: mediaId, storageKey, mimeType: inspected.mimeType, byteSize: cleaned.byteLength, width: inspected.width, height: inspected.height, altText: metadata.data.altText, sourceNote: metadata.data.sourceNote || null, createdBy: identity.email });
        return success({ media }, 201);
      } catch (error) {
        try { await appEnv.MEDIA.delete(storageKey); } catch { /* The object is unreleased and cleanup will be retried operationally. */ }
        throw error;
      }
    } catch (error) {
      if (error instanceof MediaValidationError) throw error;
      return failure('STORAGE_UNAVAILABLE', 'The image could not be stored temporarily', 503);
    }
  } catch (error) { return mediaRequestError(error); }
};
