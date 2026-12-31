import { indexNowKey, readConfig } from '../config';
import type { AppEnv, IndexNowSubmissionRecord } from '../db/types';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/IndexNow';

export interface IndexNowResult {
  submitted: boolean;
  httpStatus: number | null;
  excerpt: string;
  urls: string[];
}

export async function submitIndexNow(
  env: AppEnv,
  db: D1Database,
  pathsOrUrls: string[],
  triggerAction: string,
  fetchImpl: typeof fetch = fetch,
): Promise<IndexNowResult> {
  const key = indexNowKey(env);
  let config;
  try {
    config = readConfig(env);
  } catch {
    return { submitted: false, httpStatus: null, excerpt: 'Configuration unavailable', urls: [] };
  }

  const origin = new URL(config.SITE_ORIGIN);
  const host = origin.hostname;
  const originStr = origin.toString().replace(/\/$/, '');

  const normalized = [...new Set(
    pathsOrUrls
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        if (item.startsWith('http://') || item.startsWith('https://')) {
          try {
            const parsed = new URL(item);
            if (parsed.hostname !== host) return null;
            parsed.search = '';
            parsed.hash = '';
            const cleanPath = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
            return `${originStr}${cleanPath}`;
          } catch {
            return null;
          }
        }
        const pathOnly = item.split('?')[0]?.split('#')[0] ?? '/';
        const cleanPath = pathOnly === '/' ? '/' : `/${pathOnly.replace(/^\/+|\/+$/g, '')}`;
        return `${originStr}${cleanPath}`;
      })
      .filter((u): u is string => Boolean(u)),
  )].slice(0, 100);

  if (!normalized.length) {
    return { submitted: false, httpStatus: null, excerpt: 'No valid canonical URLs to submit', urls: [] };
  }

  if (config.ENVIRONMENT !== 'production' || !key) {
    const excerpt = !key ? 'INDEXNOW_KEY not configured' : `Skipped in ${config.ENVIRONMENT} environment`;
    await recordSubmission(db, normalized, triggerAction, null, excerpt);
    return { submitted: false, httpStatus: null, excerpt, urls: normalized };
  }

  const payload = {
    host,
    key,
    keyLocation: `${originStr}/${key}.txt`,
    urlList: normalized,
  };

  let status: number | null = null;
  let excerpt: string;
  try {
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    status = res.status;
    const text = (await res.text().catch(() => '')).slice(0, 240);
    excerpt = text || res.statusText || `HTTP ${res.status}`;
  } catch (error) {
    excerpt = error instanceof Error ? error.message.slice(0, 240) : 'Network error';
  }

  await recordSubmission(db, normalized, triggerAction, status, excerpt);
  return {
    submitted: status !== null && status >= 200 && status < 300,
    httpStatus: status,
    excerpt,
    urls: normalized,
  };
}

async function recordSubmission(
  db: D1Database,
  urls: string[],
  triggerAction: string,
  httpStatus: number | null,
  responseExcerpt: string,
) {
  try {
    await db
      .prepare(
        'INSERT INTO indexnow_submissions (id, urls_json, trigger_action, http_status, response_excerpt, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)',
      )
      .bind(
        crypto.randomUUID(),
        JSON.stringify(urls),
        triggerAction.slice(0, 80),
        httpStatus,
        responseExcerpt.slice(0, 240),
        new Date().toISOString(),
      )
      .run();
  } catch {
    // Non-fatal logging failure should not break publishing.
  }
}

export async function listIndexNowSubmissions(db: D1Database, limit = 15): Promise<IndexNowSubmissionRecord[]> {
  try {
    const bounded = Math.max(1, Math.min(50, Math.floor(limit)));
    const result = await db
      .prepare(
        'SELECT id, urls_json, trigger_action, http_status, response_excerpt, created_at FROM indexnow_submissions ORDER BY created_at DESC LIMIT ?1',
      )
      .bind(bounded)
      .all<Record<string, unknown>>();
    return result.results.map((row) => ({
      id: String(row.id),
      urls: (() => {
        try {
          const parsed = JSON.parse(String(row.urls_json));
          return Array.isArray(parsed) ? parsed.filter((u): u is string => typeof u === 'string') : [];
        } catch {
          return [];
        }
      })(),
      triggerAction: String(row.trigger_action),
      httpStatus: row.http_status == null ? null : Number(row.http_status),
      responseExcerpt: row.response_excerpt == null ? null : String(row.response_excerpt),
      createdAt: String(row.created_at),
    }));
  } catch {
    return [];
  }
}
