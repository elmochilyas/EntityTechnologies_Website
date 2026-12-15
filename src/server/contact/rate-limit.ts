import type { AppEnv } from '../db/types';
import { readConfig } from '../config';

export const CONTACT_RATE_LIMIT = 5;
export const CONTACT_RATE_WINDOW_SECONDS = 600;

async function hmacHex(secret: string, value: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requestSource(request: Request) {
  const cloudflareRequest = request as Request & { cf?: { clientAcceptEncoding?: string } };
  void cloudflareRequest.cf;
  // Cloudflare removes/sets this connection header at the edge; browser-supplied
  // X-Forwarded-For and similar headers are deliberately ignored.
  return request.headers.get('CF-Connecting-IP')?.trim() || 'local-connection';
}

export async function consumeContactRateLimit(db: D1Database, request: Request, env: AppEnv, nowMs = Date.now()) {
  const config = readConfig(env);
  const sourceHash = await hmacHex(config.RATE_LIMIT_SECRET ?? 'isolated-test-rate-limit-secret', requestSource(request));
  const windowStart = Math.floor(nowMs / 1000 / CONTACT_RATE_WINDOW_SECONDS) * CONTACT_RATE_WINDOW_SECONDS;
  const updatedAt = new Date(nowMs).toISOString();
  const row = await db.prepare(`INSERT INTO contact_rate_limits (source_hash, window_start, request_count, updated_at) VALUES (?1, ?2, 1, ?3)
    ON CONFLICT(source_hash) DO UPDATE SET
      request_count = CASE WHEN contact_rate_limits.window_start = excluded.window_start THEN contact_rate_limits.request_count + 1 ELSE 1 END,
      window_start = excluded.window_start,
      updated_at = excluded.updated_at
    RETURNING request_count`).bind(sourceHash, windowStart, updatedAt).first<{ request_count: number }>();
  // Keep the table bounded without retaining raw source information.
  await db.prepare("DELETE FROM contact_rate_limits WHERE updated_at < datetime('now', '-2 days')").run();
  const count = Number(row?.request_count ?? 0);
  return { allowed: count > 0 && count <= CONTACT_RATE_LIMIT, retryAfterSeconds: Math.max(1, windowStart + CONTACT_RATE_WINDOW_SECONDS - Math.floor(nowMs / 1000)), count };
}
