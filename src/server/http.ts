export function jsonResponse(body: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

export function success(data: Record<string, unknown>, status = 200) {
  return jsonResponse({ ok: true, data }, status);
}

export function failure(code: string, message: string, status: number, fields?: Record<string, string>) {
  return jsonResponse({ ok: false, error: { code, message, ...(fields ? { fields } : {}) } }, status);
}

export async function boundedJson(request: Request, maximumBytes = 16_384) {
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > maximumBytes) throw new Error('Request body is too large');
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > maximumBytes) throw new Error('Request body is too large');
  return JSON.parse(body) as unknown;
}
