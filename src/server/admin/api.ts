import { AuthError } from '../auth/require-admin';
import { ContentError } from '../content/repository';
import { failure } from '../http';

export function adminError(error: unknown) {
  if (error instanceof AuthError) return failure(error.status === 401 ? 'UNAUTHENTICATED' : 'FORBIDDEN', error.message, error.status);
  if (error instanceof ContentError) {
    const status = error.code === 'CONFLICT' ? 409 : error.code === 'NOT_FOUND' ? 404 : error.code === 'VALIDATION' ? 422 : 503;
    return failure(error.code, error.message, status);
  }
  if (error instanceof Error && error.message === 'Unsupported media type') return failure('UNSUPPORTED_MEDIA', 'A JSON request is required', 415);
  if (error instanceof SyntaxError) return failure('MALFORMED_REQUEST', 'The request body is not valid JSON', 400);
  if (error instanceof Error && error.message === 'The request body is too large') return failure('REQUEST_TOO_LARGE', 'The request is too large', 413);
  return failure('BAD_REQUEST', 'The request could not be processed', 400);
}

export async function readAdminJson(request: Request, maximumBytes = 64_000) {
  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) throw new Error('Unsupported media type');
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > maximumBytes) throw new Error('The request body is too large');
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > maximumBytes) throw new Error('The request body is too large');
  return JSON.parse(body) as unknown;
}
