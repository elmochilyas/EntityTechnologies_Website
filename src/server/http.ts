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
  if (!request.body) return JSON.parse('') as unknown;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = []; let total = 0;
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      total += next.value.byteLength;
      if (total > maximumBytes) { await reader.cancel(); throw new Error('Request body is too large'); }
      chunks.push(next.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}
