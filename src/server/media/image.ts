export class MediaValidationError extends Error {
  constructor(public readonly status: 415 | 422, message: string) { super(message); this.name = 'MediaValidationError'; }
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 6000;
export const MAX_IMAGE_HEIGHT = 6000;
export const MAX_IMAGE_PIXELS = 24_000_000;

export interface ValidatedImage {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  extension: 'jpg' | 'png' | 'webp';
  width: number;
  height: number;
}
type SafeBytes = Uint8Array & { [index: number]: number };
const byte = (bytes: SafeBytes, offset: number) => bytes[offset] ?? 0;

function u16(bytes: SafeBytes, offset: number) { return byte(bytes, offset) | (byte(bytes, offset + 1) << 8); }
function u24(bytes: SafeBytes, offset: number) { return byte(bytes, offset) | (byte(bytes, offset + 1) << 8) | (byte(bytes, offset + 2) << 16); }
function u32be(bytes: SafeBytes, offset: number) { return (byte(bytes, offset) * 0x1000000) + (byte(bytes, offset + 1) << 16) + (byte(bytes, offset + 2) << 8) + byte(bytes, offset + 3); }
function u32le(bytes: SafeBytes, offset: number) { return byte(bytes, offset) | (byte(bytes, offset + 1) << 8) | (byte(bytes, offset + 2) << 16) | (byte(bytes, offset + 3) * 0x1000000); }
function ascii(bytes: SafeBytes, offset: number, value: string) { return value.split('').every((character, index) => byte(bytes, offset + index) === character.charCodeAt(0)); }

function dimensions(width: number, height: number, mimeType: ValidatedImage['mimeType'], extension: ValidatedImage['extension']): ValidatedImage {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > MAX_IMAGE_WIDTH || height > MAX_IMAGE_HEIGHT || width * height > MAX_IMAGE_PIXELS) {
    throw new MediaValidationError(422, 'The image dimensions are too large');
  }
  return { mimeType, extension, width, height };
}

function parsePng(bytes: SafeBytes): ValidatedImage {
  if (bytes.length < 33 || !ascii(bytes, 0, '\x89PNG\r\n\x1a\n') || u32be(bytes, 8) !== 13 || !ascii(bytes, 12, 'IHDR')) throw new MediaValidationError(422, 'The PNG image is malformed');
  const width = u32be(bytes, 16); const height = u32be(bytes, 20);
  if (byte(bytes, 24) === 0 || byte(bytes, 25) > 6) throw new MediaValidationError(422, 'The PNG image is malformed');
  return dimensions(width, height, 'image/png', 'png');
}

function parseJpeg(bytes: SafeBytes): ValidatedImage {
  if (bytes.length < 4 || byte(bytes, 0) !== 0xff || byte(bytes, 1) !== 0xd8 || byte(bytes, 2) !== 0xff) throw new MediaValidationError(422, 'The JPEG image is malformed');
  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (byte(bytes, offset) !== 0xff) throw new MediaValidationError(422, 'The JPEG image is malformed');
    while (byte(bytes, offset) === 0xff) offset += 1;
    const marker = byte(bytes, offset++);
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker >= 0xd0 && marker <= 0xd7) continue;
    if (offset + 1 >= bytes.length) break;
    const length = (byte(bytes, offset) << 8) | byte(bytes, offset + 1);
    if (length < 2 || offset + length > bytes.length) throw new MediaValidationError(422, 'The JPEG image is malformed');
    const sof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
    if (sof) {
      if (length < 8) throw new MediaValidationError(422, 'The JPEG image is malformed');
      return dimensions((byte(bytes, offset + 5) << 8) | byte(bytes, offset + 6), (byte(bytes, offset + 3) << 8) | byte(bytes, offset + 4), 'image/jpeg', 'jpg');
    }
    offset += length;
  }
  throw new MediaValidationError(422, 'The JPEG image dimensions could not be read');
}

function webpFrameDimensions(bytes: SafeBytes, chunk: string, payload: number, size: number): ValidatedImage {
  if (chunk === 'VP8L') {
    if (size < 5 || byte(bytes, payload) !== 0x2f) throw new MediaValidationError(422, 'The WebP image is malformed');
    const width = 1 + (byte(bytes, payload + 1) | ((byte(bytes, payload + 2) & 0x3f) << 8));
    const height = 1 + ((byte(bytes, payload + 2) >> 6) | (byte(bytes, payload + 3) << 2) | ((byte(bytes, payload + 4) & 0xf) << 10));
    return dimensions(width, height, 'image/webp', 'webp');
  }
  if (size < 10 || byte(bytes, payload + 3) !== 0x9d || byte(bytes, payload + 4) !== 0x01 || byte(bytes, payload + 5) !== 0x2a) throw new MediaValidationError(422, 'The WebP image is malformed');
  return dimensions(u16(bytes, payload + 6) & 0x3fff, u16(bytes, payload + 8) & 0x3fff, 'image/webp', 'webp');
}

const WEBP_LOSSY_CHUNK = 'VP8 ';

function parseWebp(bytes: SafeBytes): ValidatedImage {
  if (bytes.length < 24 || !ascii(bytes, 0, 'RIFF') || !ascii(bytes, 8, 'WEBP')) throw new MediaValidationError(422, 'The WebP image is malformed');
  const fileSize = u32le(bytes, 4) + 8;
  if (fileSize > bytes.length || fileSize < 20) throw new MediaValidationError(422, 'The WebP image is malformed');
  let result: ValidatedImage | null = null;
  let offset = 12;
  while (offset + 8 <= fileSize) {
    const chunk = fourCc(bytes, offset);
    const size = u32le(bytes, offset + 4);
    const payload = offset + 8;
    const paddedEnd = payload + size + (size % 2);
    if (paddedEnd > fileSize) throw new MediaValidationError(422, 'The WebP image is malformed');
    if (chunk === 'VP8X') {
      if (size < 10) throw new MediaValidationError(422, 'The WebP image is malformed');
      result ??= dimensions(1 + u24(bytes, payload + 4), 1 + u24(bytes, payload + 7), 'image/webp', 'webp');
    } else if (chunk === 'VP8L' || chunk === WEBP_LOSSY_CHUNK) {
      const frame = webpFrameDimensions(bytes, chunk, payload, size);
      result ??= frame;
    } else if (chunk === 'ANMF') {
      if (size < 16) throw new MediaValidationError(422, 'The WebP image is malformed');
      const subOffset = payload + 16;
      if (subOffset + 8 <= payload + size) {
        const subChunk = fourCc(bytes, subOffset);
        const subSize = u32le(bytes, subOffset + 4);
        if ((subChunk === 'VP8L' || subChunk === WEBP_LOSSY_CHUNK) && subOffset + 8 + subSize <= payload + size) {
          const frame = webpFrameDimensions(bytes, subChunk, subOffset + 8, subSize);
          result ??= frame;
        }
      }
    }
    offset = paddedEnd;
  }
  if (!result) throw new MediaValidationError(422, 'The WebP image is malformed');
  return result;
}

export function inspectImage(bytes: ArrayBuffer | Uint8Array, declaredMimeType?: string): ValidatedImage {
  const data = (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)) as SafeBytes;
  if (data.byteLength > MAX_IMAGE_BYTES) throw new MediaValidationError(422, 'The image is too large');
  let result: ValidatedImage;
  if (data.length >= 8 && ascii(data, 0, '\x89PNG\r\n\x1a\n')) result = parsePng(data);
  else if (data.length >= 3 && byte(data, 0) === 0xff && byte(data, 1) === 0xd8 && byte(data, 2) === 0xff) result = parseJpeg(data);
  else if (data.length >= 12 && ascii(data, 0, 'RIFF') && ascii(data, 8, 'WEBP')) result = parseWebp(data);
  else throw new MediaValidationError(415, 'Only JPEG, PNG and WebP images are supported');
  if (declaredMimeType && declaredMimeType !== result.mimeType) throw new MediaValidationError(415, 'The declared image type does not match the file');
  return result;
}

function fourCc(bytes: SafeBytes, offset: number) {
  return String.fromCharCode(byte(bytes, offset), byte(bytes, offset + 1), byte(bytes, offset + 2), byte(bytes, offset + 3));
}

function concatBytes(parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.byteLength; }
  return out;
}

const PNG_KEEP_CHUNKS = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS']);

function stripPng(data: SafeBytes): Uint8Array {
  const parts: Uint8Array[] = [data.slice(0, 8)];
  let offset = 8;
  let sawIend = false;
  while (offset + 8 <= data.length) {
    const length = u32be(data, offset);
    const type = fourCc(data, offset + 4);
    const end = offset + 12 + length;
    if (end > data.length) throw new MediaValidationError(422, 'The PNG image is malformed');
    if (PNG_KEEP_CHUNKS.has(type)) parts.push(data.slice(offset, end));
    offset = end;
    if (type === 'IEND') { sawIend = true; break; }
  }
  if (!sawIend) throw new MediaValidationError(422, 'The PNG image is malformed');
  return concatBytes(parts);
}

function stripJpeg(data: SafeBytes): Uint8Array {
  const parts: Uint8Array[] = [data.slice(0, 2)];
  let offset = 2;
  let terminated = false;
  while (offset + 1 < data.length) {
    if (byte(data, offset) !== 0xff) throw new MediaValidationError(422, 'The JPEG image is malformed');
    const segmentStart = offset;
    let markerIndex = offset + 1;
    while (markerIndex < data.length && byte(data, markerIndex) === 0xff) markerIndex += 1;
    if (markerIndex >= data.length) throw new MediaValidationError(422, 'The JPEG image is malformed');
    const marker = byte(data, markerIndex);
    if (marker === 0xd9) { parts.push(data.slice(segmentStart, markerIndex + 1)); terminated = true; break; }
    if (marker === 0xda) {
      let end = data.length;
      for (let index = markerIndex + 1; index + 1 < data.length; index += 1) {
        if (byte(data, index) === 0xff && byte(data, index + 1) === 0xd9) { end = index + 2; break; }
      }
      parts.push(data.slice(segmentStart, end));
      terminated = true;
      break;
    }
    if (marker >= 0xd0 && marker <= 0xd7) { parts.push(data.slice(segmentStart, markerIndex + 1)); offset = markerIndex + 1; continue; }
    if (markerIndex + 2 >= data.length) throw new MediaValidationError(422, 'The JPEG image is malformed');
    const length = (byte(data, markerIndex + 1) << 8) | byte(data, markerIndex + 2);
    if (length < 2) throw new MediaValidationError(422, 'The JPEG image is malformed');
    const end = markerIndex + 1 + length;
    if (end > data.length) throw new MediaValidationError(422, 'The JPEG image is malformed');
    if (marker !== 0xe1 && marker !== 0xfe) parts.push(data.slice(segmentStart, end));
    offset = end;
  }
  if (!terminated) throw new MediaValidationError(422, 'The JPEG image is malformed');
  return concatBytes(parts);
}

function stripWebp(data: SafeBytes): Uint8Array {
  const riffEnd = u32le(data, 4) + 8;
  const body: Uint8Array[] = [data.slice(8, 12)];
  let offset = 12;
  let sawChunk = false;
  while (offset + 8 <= riffEnd) {
    const type = fourCc(data, offset);
    const size = u32le(data, offset + 4);
    const paddedEnd = offset + 8 + size + (size % 2);
    if (paddedEnd > riffEnd) throw new MediaValidationError(422, 'The WebP image is malformed');
    if (type !== 'EXIF' && type !== 'XMP ') body.push(data.slice(offset, paddedEnd));
    if (type !== 'EXIF' && type !== 'XMP ') sawChunk = true;
    offset = paddedEnd;
  }
  if (!sawChunk) throw new MediaValidationError(422, 'The WebP image is malformed');
  const payload = concatBytes(body);
  const out = new Uint8Array(8 + payload.byteLength);
  out.set(data.slice(0, 4), 0);
  const total = payload.byteLength;
  out[4] = total & 0xff; out[5] = (total >> 8) & 0xff; out[6] = (total >> 16) & 0xff; out[7] = (total >> 24) & 0xff;
  out.set(payload, 8);
  return out;
}

export function stripImageMetadata(bytes: ArrayBuffer | Uint8Array, validated: ValidatedImage): Uint8Array {
  const data = (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)) as SafeBytes;
  const cleaned = validated.mimeType === 'image/png' ? stripPng(data) : validated.mimeType === 'image/jpeg' ? stripJpeg(data) : stripWebp(data);
  inspectImage(cleaned, validated.mimeType);
  return cleaned;
}
