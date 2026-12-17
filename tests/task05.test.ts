import { describe, expect, it, vi } from 'vitest';
import { inspectImage } from '../src/server/media/image';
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
    expect(fetchImpl).toHaveBeenCalledTimes(2);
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
});
