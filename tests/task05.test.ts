import { describe, expect, it, vi } from 'vitest';
import { inspectImage, stripImageMetadata } from '../src/server/media/image';
import { purgeExpiredEnquiries } from '../src/server/contact/repository';
import { createSqliteD1 } from './helpers/sqlite-d1';
import { handleContactSubmission } from '../src/server/contact/service';
import { buildEmail } from '../src/server/email/resend';
import type { AdminEnquiry, AppEnv } from '../src/server/db/types';
import { archiveMedia, createMedia, getMedia, listMedia, updateMedia } from '../src/server/media/repository';

const envFor = (db: D1Database): AppEnv => ({ DB: db, MEDIA: { put: vi.fn(), get: vi.fn(), delete: vi.fn() } as unknown as R2Bucket, ENVIRONMENT: 'test', SITE_ORIGIN: 'https://example.com', TURNSTILE_SECRET_KEY: 'test-secret', RATE_LIMIT_SECRET: 'rate-secret', RESEND_API_KEY: 're_test_key', MAIL_FROM: 'Entity <no-reply@example.com>', ENQUIRY_RECIPIENT: 'owner@example.com' });
const png = () => { const bytes = new Uint8Array(33); bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); bytes[11] = 13; bytes.set([0x49, 0x48, 0x44, 0x52], 12); bytes[16] = 0; bytes[17] = 0; bytes[18] = 0; bytes[19] = 2; bytes[20] = 0; bytes[21] = 0; bytes[22] = 0; bytes[23] = 3; bytes[24] = 8; bytes[25] = 2; return bytes; };

describe('Task 05 media and contact foundations', () => {
  it('reads PNG dimensions and rejects a MIME mismatch', () => {
    expect(inspectImage(png(), 'image/png')).toMatchObject({ mimeType: 'image/png', width: 2, height: 3 });
    expect(() => inspectImage(png(), 'image/jpeg')).toThrow('does not match');
  });

  it('persists a contact enquiry, accepts a notification and safely replays it', async () => {
    const { adapter } = createSqliteD1(); const appEnv = envFor(adapter);
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => String(input).includes('siteverify')
      ? new Response(JSON.stringify({ success: true, action: 'contact' }), { status: 200 })
      : new Response(JSON.stringify({ id: 'email_test_123' }), { status: 200 }));
    const submissionKey = crypto.randomUUID();
    const body = { fullName: 'Ada Example', company: '', email: 'ada@example.com', phone: '', location: 'Project location', services: ['cloud-solutions'], type: 'consultation', offerSlug: '', message: 'Please help us plan this cloud project.', submissionKey, turnstileToken: 'turnstile-token', website: '' };
    const request = () => new Request('https://example.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://example.com', 'CF-Connecting-IP': '203.0.113.10' }, body: JSON.stringify(body) });
    const created = await handleContactSubmission(request(), appEnv, { fetchImpl, allowTestCollection: true });
    expect(created.status).toBe(201);
    const createdBody = await created.json() as { ok: boolean; data: { reference: string; notificationPending: boolean } };
    expect(createdBody.data.reference).toMatch(/^[0-9a-f-]{36}$/);
    expect(createdBody.data.notificationPending).toBe(false);
    expect((await adapter.prepare('SELECT COUNT(*) AS count FROM enquiries').first<{ count: number }>())?.count).toBe(1);
    const replay = await handleContactSubmission(request(), appEnv, { fetchImpl, allowTestCollection: true });
    expect(replay.status).toBe(200);
    expect((await replay.json() as { data: { reference: string } }).data.reference).toBe(createdBody.data.reference);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('accepts optional empty message when capability topic is supplied and renders clean fallback email', async () => {
    const { adapter } = createSqliteD1();
    const appEnv = envFor(adapter);
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) =>
      String(input).includes('siteverify')
        ? new Response(JSON.stringify({ success: true, action: 'contact' }), { status: 200 })
        : new Response(JSON.stringify({ id: 'email_test_cap' }), { status: 200 }),
    );
    const submissionKey = crypto.randomUUID();
    const body = {
      fullName: 'Ben Example',
      company: '',
      email: 'ben@example.com',
      phone: '',
      location: '',
      services: ['access-control'],
      type: null,
      capability: 'magnetic-locks',
      offerSlug: '',
      message: '',
      submissionKey,
      turnstileToken: 'turnstile-token',
      website: '',
    };
    const response = await handleContactSubmission(
      new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://example.com', 'CF-Connecting-IP': '203.0.113.11' },
        body: JSON.stringify(body),
      }),
      appEnv,
      { fetchImpl, allowTestCollection: true },
    );
    expect(response.status).toBe(201);
    const stored = await adapter.prepare('SELECT message FROM enquiries WHERE submission_key = ?1').bind(submissionKey).first<{ message: string }>();
    expect(stored?.message).toBe('Selected topic: Magnetic locks');

    const emptyEmail = buildEmail(
      { id: '22222222-2222-4222-8222-222222222222', fullName: 'Sam', company: null, email: 'sam@example.com', phone: null, location: null, services: ['unsure'], type: null, offerName: null, message: '', createdAt: '2026-12-17T12:00:00.000Z' } as unknown as AdminEnquiry,
      appEnv,
    );
    expect(emptyEmail.text).toContain('Not provided');
  });

  it('persists location and preferred contact method, enforces phone when telephone is preferred, and validates errors', async () => {
    const { adapter } = createSqliteD1();
    const appEnv = envFor(adapter);
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) =>
      String(input).includes('siteverify')
        ? new Response(JSON.stringify({ success: true, action: 'contact' }), { status: 200 })
        : new Response(JSON.stringify({ id: 'email_test_pref' }), { status: 200 }),
    );
    const post = (payload: Record<string, unknown>, ip: string) =>
      handleContactSubmission(
        new Request('https://example.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: 'https://example.com', 'CF-Connecting-IP': ip },
          body: JSON.stringify(payload),
        }),
        appEnv,
        { fetchImpl, allowTestCollection: true },
      );

    // Missing required fields -> 422
    const missing = await post({}, '203.0.113.20');
    expect(missing.status).toBe(422);
    expect((await missing.json() as { error: { code: string } }).error.code).toBe('VALIDATION_FAILED');

    // Invalid email -> 422
    const badEmail = await post({
      fullName: 'Clara Example', company: 'Example Ltd', email: 'not-an-email', phone: '07999090222',
      location: 'London', services: ['access-control'], type: 'new-installation', offerSlug: '',
      preferredContact: 'email', message: 'Doors', submissionKey: crypto.randomUUID(), turnstileToken: 'tok', website: '',
    }, '203.0.113.21');
    expect(badEmail.status).toBe(422);
    expect((await badEmail.json() as { error: { fields: Record<string, string> } }).error.fields.email).toBeTruthy();

    // Preferred contact phone without phone number -> 422
    const missingPhone = await post({
      fullName: 'Clara Example', company: 'Example Ltd', email: 'clara@example.com', phone: '',
      location: 'London', services: ['access-control'], type: 'new-installation', offerSlug: '',
      preferredContact: 'phone', message: 'Doors', submissionKey: crypto.randomUUID(), turnstileToken: 'tok', website: '',
    }, '203.0.113.22');
    expect(missingPhone.status).toBe(422);
    expect((await missingPhone.json() as { error: { fields: Record<string, string> } }).error.fields.phone).toMatch(/telephone/i);

    // Turnstile failure -> 422
    const turnstileFailImpl = vi.fn(async () => new Response(JSON.stringify({ success: false }), { status: 200 }));
    const turnstileFail = await handleContactSubmission(
      new Request('https://example.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://example.com', 'CF-Connecting-IP': '203.0.113.23' },
        body: JSON.stringify({
          fullName: 'Clara Example', company: 'Example Ltd', email: 'clara@example.com', phone: '07999 090222',
          location: '10 High Street, Manchester', services: ['access-control'], type: 'new-installation', offerSlug: '',
          preferredContact: 'phone', message: 'Need Paxton entry for 4 doors.', submissionKey: crypto.randomUUID(),
          turnstileToken: 'bad-tok', website: '',
        }),
      }),
      appEnv,
      { fetchImpl: turnstileFailImpl, allowTestCollection: true },
    );
    expect(turnstileFail.status).toBe(422);
    expect((await turnstileFail.json() as { error: { code: string } }).error.code).toBe('TURNSTILE_FAILED');

    // Valid submission with location + preferredContact=phone -> 201 and formatted message + email
    const key = crypto.randomUUID();
    const valid = await post({
      fullName: 'Clara Example', company: 'Example Ltd', email: 'clara@example.com', phone: '07999 090222',
      location: '10 High Street, Manchester', services: ['access-control'], type: 'new-installation', offerSlug: '',
      preferredContact: 'phone', message: 'Need Paxton entry for 4 doors.', submissionKey: key,
      turnstileToken: 'tok', website: '',
    }, '203.0.113.24');
    expect(valid.status).toBe(201);
    const stored = await adapter.prepare('SELECT location, phone, message FROM enquiries WHERE submission_key = ?1').bind(key).first<{ location: string; phone: string; message: string }>();
    expect(stored).toMatchObject({
      location: '10 High Street, Manchester',
      phone: '07999 090222',
      message: 'Preferred contact method: Telephone\n\nNeed Paxton entry for 4 doors.',
    });
    const email = buildEmail(
      { id: '33333333-3333-4333-8333-333333333333', fullName: 'Clara Example', company: 'Example Ltd', email: 'clara@example.com', phone: stored!.phone, location: stored!.location, services: ['access-control'], type: 'new-installation', offerName: null, message: stored!.message, createdAt: '2026-12-27T12:00:00.000Z' } as unknown as AdminEnquiry,
      appEnv,
    );
    expect(email.text).toContain('Preferred contact method: Telephone');
    expect(email.text).toContain('10 High Street, Manchester');
    expect(email.html).toContain('Preferred contact method: Telephone');
    expect(email.html).toContain('10 High Street, Manchester');

    // Duplicate submissionKey with different payload -> 409
    const conflict = await post({
      fullName: 'Clara Different', company: 'Example Ltd', email: 'clara@example.com', phone: '07999 090222',
      location: 'London', services: ['access-control'], type: 'new-installation', offerSlug: '',
      preferredContact: 'phone', message: 'Changed details.', submissionKey: key,
      turnstileToken: 'tok', website: '',
    }, '203.0.113.25');
    expect(conflict.status).toBe(409);
    expect((await conflict.json() as { error: { code: string } }).error.code).toBe('SUBMISSION_CONFLICT');
  });

  it('escapes enquiry content and keeps the recipient server-controlled', () => {
    const enquiry = { id: '11111111-1111-4111-8111-111111111111', fullName: '<script>alert(1)</script>', company: null, email: 'customer@example.com', phone: null, location: null, services: ['access-control'], type: 'other', offerName: null, message: '<img src=x>\nPlease call', createdAt: '2026-12-15T12:00:00.000Z' } as unknown as AdminEnquiry;
    const email = buildEmail(enquiry, { DB: {} as D1Database, MEDIA: {} as R2Bucket, ENVIRONMENT: 'test', SITE_ORIGIN: 'https://example.com', MAIL_FROM: 'Entity <no-reply@example.com>', ENQUIRY_RECIPIENT: 'owner@example.com' });
    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
    expect(email.to).toEqual(['owner@example.com']);
    expect(email.reply_to).toBe('customer@example.com');
  });

  it('keeps media private until approved and blocks archiving referenced assets', async () => {
    const { adapter } = createSqliteD1();
    const mediaId = crypto.randomUUID();
    await createMedia(adapter, { id: mediaId, storageKey: `media/${mediaId}.png`, mimeType: 'image/png', byteSize: 33, width: 2, height: 3, altText: 'Test image', sourceNote: 'Owner-supplied test fixture', createdBy: 'admin@example.com' });
    expect((await listMedia(adapter, { status: 'draft' })).items[0]?.approvalState).toBe('draft');
    await expect(archiveMedia(adapter, { id: mediaId, expectedRevision: 0, actor: 'admin@example.com' })).resolves.toEqual({ revision: 1 });
    expect(await getMedia(adapter, mediaId)).toMatchObject({ archivedAt: expect.any(String), publicAt: null });

    const usedId = crypto.randomUUID();
    await createMedia(adapter, { id: usedId, storageKey: `media/${usedId}.png`, mimeType: 'image/png', byteSize: 33, width: 2, height: 3, altText: 'Used test image', sourceNote: 'Owner-supplied test fixture', createdBy: 'admin@example.com' });
    await updateMedia(adapter, { id: usedId, expectedRevision: 0, altText: 'Used test image', sourceNote: 'Owner-supplied test fixture', approve: true, rightsAcknowledged: true, confidentialityAcknowledged: true, publicationAcknowledged: true, actor: 'admin@example.com' });
    await adapter.prepare("UPDATE page_sections SET draft_data = ?1 WHERE page_slug = 'home' AND section_key = 'hero'").bind(JSON.stringify({ image: { mediaId: usedId } })).run();
    await expect(archiveMedia(adapter, { id: usedId, expectedRevision: 1, actor: 'admin@example.com' })).rejects.toThrow('referenced');
  });

  it('does not serve archived media through the public media lookup', async () => {
    const { adapter } = createSqliteD1();
    const mediaId = crypto.randomUUID();
    await createMedia(adapter, { id: mediaId, storageKey: `media/${mediaId}.png`, mimeType: 'image/png', byteSize: 33, width: 2, height: 3, altText: 'Published then archived', sourceNote: 'Owner-supplied test fixture', createdBy: 'admin@example.com' });
    await adapter.prepare("UPDATE media SET approval_state = 'approved', public_at = '2026-01-01T00:00:00.000Z' WHERE id = ?1").bind(mediaId).run();
    expect(await getMedia(adapter, mediaId, { publicOnly: true })).toMatchObject({ id: mediaId });
    await archiveMedia(adapter, { id: mediaId, expectedRevision: 0, actor: 'admin@example.com' });
    await expect(getMedia(adapter, mediaId, { publicOnly: true })).rejects.toThrow('Media asset not found');
  });

  it('strips PNG ancillary chunks, JPEG APP1 and WebP EXIF while keeping images valid', () => {
    const concat = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((sum, part) => sum + part.byteLength, 0)); let offset = 0; for (const part of parts) { out.set(part, offset); offset += part.byteLength; } return out; };
    const chunk = (type: string, data: Uint8Array) => { const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, data.length); return concat(len, new TextEncoder().encode(type), data, new Uint8Array(4)); };
    const pngWithMeta = concat(png(), chunk('tEXt', new TextEncoder().encode('Comment\0GPS-SECRET')), chunk('IEND', new Uint8Array(0)), new TextEncoder().encode('EVIL-TAIL'));
    const cleanedPng = stripImageMetadata(pngWithMeta, inspectImage(pngWithMeta, 'image/png'));
    expect(inspectImage(cleanedPng, 'image/png')).toMatchObject({ width: 2, height: 3 });
    const pngText = new TextDecoder().decode(cleanedPng);
    expect(pngText).not.toContain('GPS-SECRET');
    expect(pngText).not.toContain('EVIL-TAIL');
    expect(pngText).not.toContain('tEXt');

    const app1Data = new TextEncoder().encode('Exif\0\0GPS-SECRET');
    const app1 = concat(new Uint8Array([0xff, 0xe1, (app1Data.length + 2) >> 8, (app1Data.length + 2) & 0xff]), app1Data);
    const sof = new Uint8Array([0xff, 0xc0, 0, 8, 8, 0, 3, 0, 2, 1]);
    const scan = new Uint8Array([0xff, 0xda, 0, 6, 1, 1, 0, 0x3f, 0, 0x11, 0x22]);
    const jpeg = concat(new Uint8Array([0xff, 0xd8]), app1, sof, scan, new Uint8Array([0xff, 0xd9]), new TextEncoder().encode('EVIL-TAIL'));
    const cleanedJpeg = stripImageMetadata(jpeg, inspectImage(jpeg, 'image/jpeg'));
    expect(inspectImage(cleanedJpeg, 'image/jpeg')).toMatchObject({ width: 2, height: 3 });
    const jpegText = new TextDecoder().decode(cleanedJpeg);
    expect(jpegText).not.toContain('GPS-SECRET');
    expect(jpegText).not.toContain('EVIL-TAIL');

    const vp8xData = new Uint8Array(10); vp8xData[4] = 1; vp8xData[7] = 2;
    const webpChunk = (type: string, data: Uint8Array) => { const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, data.length, true); return concat(new TextEncoder().encode(type), len, data, data.length % 2 ? new Uint8Array(1) : new Uint8Array(0)); };
    const webpBody = concat(new TextEncoder().encode('WEBP'), webpChunk('VP8X', vp8xData), webpChunk('EXIF', new TextEncoder().encode('GPS-SECRET!')));
    const riffLen = new Uint8Array(4); new DataView(riffLen.buffer).setUint32(0, webpBody.length, true);
    const webp = concat(new TextEncoder().encode('RIFF'), riffLen, webpBody);
    const cleanedWebp = stripImageMetadata(webp, inspectImage(webp, 'image/webp'));
    expect(inspectImage(cleanedWebp, 'image/webp')).toMatchObject({ width: 2, height: 3 });
    const webpText = new TextDecoder().decode(cleanedWebp);
    expect(webpText).not.toContain('GPS-SECRET');
    expect(webpText).not.toContain('EXIF');

    const vp8Frame = new Uint8Array(10); vp8Frame.set([0x9d, 0x01, 0x2a], 3); vp8Frame[6] = 0x71; vp8Frame[7] = 0x17;
    const oversizeBody = concat(new TextEncoder().encode('WEBP'), webpChunk('VP8X', vp8xData), webpChunk('VP8 ', vp8Frame));
    const oversizeLen = new Uint8Array(4); new DataView(oversizeLen.buffer).setUint32(0, oversizeBody.length, true);
    const oversizeWebp = concat(new TextEncoder().encode('RIFF'), oversizeLen, oversizeBody);
    expect(() => inspectImage(oversizeWebp, 'image/webp')).toThrow('dimensions');
    const smallFrame = new Uint8Array(10); smallFrame.set([0x9d, 0x01, 0x2a], 3); smallFrame[6] = 1; smallFrame[8] = 1;
    const lossyBody = concat(new TextEncoder().encode('WEBP'), webpChunk('VP8 ', smallFrame));
    const lossyLen = new Uint8Array(4); new DataView(lossyLen.buffer).setUint32(0, lossyBody.length, true);
    expect(inspectImage(concat(new TextEncoder().encode('RIFF'), lossyLen, lossyBody), 'image/webp')).toMatchObject({ width: 1, height: 1 });
  });

  it('purges resolved enquiries past retention and keeps recent or unresolved ones', async () => {
    const { adapter } = createSqliteD1();
    const insert = async (status: string, createdAt: string) => {
      const id = crypto.randomUUID();
      await adapter.prepare("INSERT INTO enquiries (id, submission_key, payload_hash, full_name, email, services_json, message, status, created_at, updated_at) VALUES (?1, ?2, 'h', 'Old', 'o@example.com', '[]', 'msg', ?3, ?4, ?4)").bind(id, crypto.randomUUID(), status, createdAt).run();
      return id;
    };
    const oldResolved = await insert('resolved', '2020-01-01T00:00:00.000Z');
    const oldNew = await insert('new', '2020-01-01T00:00:00.000Z');
    const recentResolved = await insert('resolved', new Date().toISOString());
    expect(await purgeExpiredEnquiries(adapter)).toBe(1);
    expect(await adapter.prepare('SELECT COUNT(*) AS count FROM enquiries').first<{ count: number }>()).toMatchObject({ count: 2 });
    expect(await adapter.prepare('SELECT id FROM enquiries WHERE id = ?1').bind(oldResolved).first()).toBeUndefined();
    expect(await adapter.prepare('SELECT id FROM enquiries WHERE id = ?1').bind(oldNew).first()).toBeTruthy();
    expect(await adapter.prepare('SELECT id FROM enquiries WHERE id = ?1').bind(recentResolved).first()).toBeTruthy();
  });

  it('enforces a global daily submission cap across distributed sources', async () => {
    const { adapter } = createSqliteD1();
    const appEnv = envFor(adapter);
    const nowIso = new Date().toISOString();
    for (let index = 0; index < 100; index += 1) {
      await adapter.prepare("INSERT INTO enquiries (id, submission_key, payload_hash, full_name, email, services_json, message, created_at, updated_at) VALUES (?1, ?2, 'h', 'Existing', 'existing@example.com', '[]', 'msg', ?3, ?3)").bind(crypto.randomUUID(), crypto.randomUUID(), nowIso).run();
    }
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => String(input).includes('siteverify')
      ? new Response(JSON.stringify({ success: true, action: 'contact' }), { status: 200 })
      : new Response(JSON.stringify({ id: 'email_should_not_send' }), { status: 200 }));
    const body = { fullName: 'Ada Example', company: '', email: 'ada@example.com', phone: '', location: 'Project location', services: ['cloud-solutions'], type: 'consultation', offerSlug: '', message: 'Please help us plan this cloud project.', submissionKey: crypto.randomUUID(), turnstileToken: 'turnstile-token', website: '' };
    const response = await handleContactSubmission(new Request('https://example.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://example.com', 'CF-Connecting-IP': '203.0.113.99' }, body: JSON.stringify(body) }), appEnv, { fetchImpl, allowTestCollection: true });
    expect(response.status).toBe(429);
    expect((await response.json() as { error: { code: string } }).error.code).toBe('RATE_LIMITED');
    expect((await adapter.prepare('SELECT COUNT(*) AS count FROM enquiries').first<{ count: number }>())?.count).toBe(100);
  });
});
