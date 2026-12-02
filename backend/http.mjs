export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers }
  });
}

export async function readBytes(request, maxBytes) {
  if (Number(request.headers.get('Content-Length')) > maxBytes) throw new HttpError(413, 'Request is too large');
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  let size = 0;
  const parts = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'Request is too large');
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return bytes;
}

export async function readBody(request, maxBytes) {
  return new TextDecoder().decode(await readBytes(request, maxBytes));
}

export async function readJson(request, maxBytes) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new HttpError(415, 'Send a JSON request');
  }
  const raw = await readBody(request, maxBytes);
  try {
    const value = JSON.parse(raw, (key, item) => {
      if (['__proto__', 'prototype', 'constructor'].includes(key)) throw new Error();
      return item;
    });
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch { /* Return a single validation message. */ }
  throw new HttpError(400, 'Request data is invalid');
}

export const today = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());
