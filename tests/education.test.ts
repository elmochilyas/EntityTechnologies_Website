import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EDUCATION_PAGE_DEFAULT, EDUCATION_SEO_DEFAULT } from '../src/content/defaults/education';
import { getSlotsForPage } from '../src/content/media-slots';
import {
  educationAudiencesSchema,
  educationHeroSchema,
  educationServicesSchema,
  enquiryFormSchema,
  sectionRegistry,
  validateSectionData,
} from '../src/content/schemas/contracts';
import { getEnquiry, insertEnquiry, listEnquiries } from '../src/server/contact/repository';
import { handleContactSubmission } from '../src/server/contact/service';
import {
  discardDraft,
  getPageView,
  getPublishedEducation,
  publishPage,
  saveSectionDraft,
} from '../src/server/content/repository';
import { assignMediaSlot } from '../src/server/media/assign';
import { createMedia, getMedia, updateMedia } from '../src/server/media/repository';
import { buildEmail, notificationFingerprint } from '../src/server/email/resend';
import { getSitemapRecords } from '../src/server/seo';
import type { AdminEnquiry, AppEnv } from '../src/server/db/types';
import { createSqliteD1 } from './helpers/sqlite-d1';

const seedSql = readFileSync(join(process.cwd(), 'scripts/seed-local.sql'), 'utf8');
const publicDir = join(process.cwd(), 'public');

function createSeededEnv() {
  const ctx = createSqliteD1();
  ctx.database.exec(seedSql);
  const env: AppEnv = {
    DB: ctx.adapter,
    MEDIA: {} as R2Bucket,
    ENVIRONMENT: 'test',
    SITE_ORIGIN: 'https://www.entitytechnologiesltd.co.uk',
    MAIL_FROM: 'Entity <notifications@send.entitytechnologiesltd.co.uk>',
    ENQUIRY_RECIPIENT: 'enquiry@entitytechnologiesltd.co.uk',
    RESEND_API_KEY: 're_test_key',
    TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
    RATE_LIMIT_SECRET: 'test-rate-limit-secret',
    CONTACT_SUBMISSIONS_ENABLED: 'true',
    CONTACT_PRIVACY_APPROVED: 'true',
  };
  return { ...ctx, env };
}

describe('Education page schemas & media slots', () => {
  it('validates all 7 Education sections and rejects malformed/XSS/duplicate items', () => {
    for (const def of sectionRegistry.education) {
      const data = EDUCATION_PAGE_DEFAULT[def.key as keyof typeof EDUCATION_PAGE_DEFAULT];
      expect(validateSectionData('education', def.key, data).success, `education.${def.key}`).toBe(true);
    }

    expect(educationHeroSchema.safeParse({ ...EDUCATION_PAGE_DEFAULT.hero, heading: '<script>x</script>' }).success).toBe(false);
    expect(
      educationAudiencesSchema.safeParse({
        ...EDUCATION_PAGE_DEFAULT.audiences,
        items: [
          EDUCATION_PAGE_DEFAULT.audiences.items[0],
          EDUCATION_PAGE_DEFAULT.audiences.items[0],
          EDUCATION_PAGE_DEFAULT.audiences.items[2],
          EDUCATION_PAGE_DEFAULT.audiences.items[3],
        ],
      }).success,
    ).toBe(false);
    expect(
      educationServicesSchema.safeParse({
        ...EDUCATION_PAGE_DEFAULT.services,
        items: EDUCATION_PAGE_DEFAULT.services.items.slice(0, 6),
      }).success,
    ).toBe(false);
  });

  it('registers all 9 Education media slots pointing to real WebP/PNG assets on disk', () => {
    const slots = getSlotsForPage('education');
    expect(slots).toHaveLength(9);
    for (const slot of slots) {
      const diskPath = join(publicDir, slot.defaultSrc.replace(/^\//, ''));
      expect(existsSync(diskPath), `Missing asset for ${slot.slotUid}: ${diskPath}`).toBe(true);
    }
  });
});

describe('Education CMS lifecycle & sitemap integration', () => {
  it('supports draft save, publish, discard, CAS conflict, media assignment and sitemap inclusion', async () => {
    const { adapter } = createSeededEnv();

    const initial = await getPublishedEducation(adapter);
    expect(initial.page.publishedSeo.title).toBe(EDUCATION_SEO_DEFAULT.title);
    expect(initial.content.audiences.items).toHaveLength(4);
    expect(initial.content.services.items).toHaveLength(7);

    // Save draft without altering published content
    const saved = await saveSectionDraft(adapter, {
      slug: 'education',
      sectionKey: 'hero',
      data: {
        ...initial.content.hero,
        supportingHeadline: 'Updated draft supporting headline.',
      },
      expectedRevision: initial.page.revision,
      actor: 'admin@example.com',
    });
    expect(saved.revision).toBe(initial.page.revision + 1);
    expect((await getPublishedEducation(adapter)).content.hero.supportingHeadline).toBe(
      EDUCATION_PAGE_DEFAULT.hero.supportingHeadline,
    );

    // Stale revision fails with CONFLICT (409)
    await expect(
      saveSectionDraft(adapter, {
        slug: 'education',
        sectionKey: 'hero',
        data: initial.content.hero,
        expectedRevision: initial.page.revision,
        actor: 'admin@example.com',
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });

    // Discard restores published headline
    const discarded = await discardDraft(adapter, {
      slug: 'education',
      expectedRevision: saved.revision,
      actor: 'admin@example.com',
    });
    expect((await getPageView(adapter, 'education')).sections.find((s) => s.sectionKey === 'hero')?.draftData).toMatchObject({
      supportingHeadline: EDUCATION_PAGE_DEFAULT.hero.supportingHeadline,
    });

    // Media assignment promotes approval/public_at and publishes
    const mediaId = crypto.randomUUID();
    await createMedia(adapter, {
      id: mediaId,
      storageKey: `media/${mediaId}.webp`,
      mimeType: 'image/webp',
      byteSize: 40_000,
      width: 1280,
      height: 960,
      altText: 'Custom education hero',
      sourceNote: 'Approved test image',
      createdBy: 'admin@example.com',
    });
    await updateMedia(adapter, {
      id: mediaId,
      expectedRevision: 0,
      altText: 'Custom education hero',
      sourceNote: 'Approved test image',
      approve: true,
      rightsAcknowledged: true,
      confidentialityAcknowledged: true,
      publicationAcknowledged: true,
      actor: 'admin@example.com',
    });
    const assigned = await assignMediaSlot(
      adapter,
      null,
      {
        targetType: 'page_section',
        pageSlug: 'education',
        sectionKey: 'hero',
        slotPath: 'image',
        expectedRevision: discarded.revision,
        image: { mediaId, altOverride: 'Custom education hero', decorative: false },
        publishNow: true,
      },
      'admin@example.com',
    );
    expect(assigned.published).toBe(true);
    expect((await getMedia(adapter, mediaId, { publicOnly: true })).publicAt).toBeTruthy();

    // Publish check & sitemap inclusion
    const published = await publishPage(adapter, {
      slug: 'education',
      expectedRevision: assigned.revision,
      actor: 'admin@example.com',
    });
    expect(published.publishedRevision).toBe(assigned.revision);
    const sitemap = await getSitemapRecords(adapter);
    expect(sitemap.some((r) => r.path === '/education' && r.seo.indexable)).toBe(true);
  });
});

describe('Education enquiry sector validation, persistence & Resend email', () => {
  it('rejects organisationType without sector=education and accepts valid Education payload', () => {
    const base = {
      fullName: 'Sarah Taylor',
      company: 'Example Academy Trust',
      email: 'sarah@example-trust.org.uk',
      phone: '01210001111',
      location: 'Birmingham',
      services: ['it-infrastructure'],
      type: 'consultation',
      offerSlug: null,
      message: 'Upgrading Wi-Fi across three school sites.',
      submissionKey: crypto.randomUUID(),
      website: '',
    };
    expect(enquiryFormSchema.safeParse({ ...base, sector: null, organisationType: 'academy' }).success).toBe(false);
    expect(enquiryFormSchema.safeParse({ ...base, sector: 'education', organisationType: 'multi-academy-trust' }).success).toBe(true);
  });

  it('persists Education sector & org type via handleContactSubmission and renders them in Resend email', async () => {
    const { adapter, env } = createSeededEnv();
    const sentEmails: Array<{ subject: string; text: string; html: string }> = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.includes('turnstile')) {
        return new Response(JSON.stringify({ success: true, action: 'contact', hostname: 'www.entitytechnologiesltd.co.uk' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('api.resend.com/emails')) {
        const parsed = JSON.parse(String(init?.body ?? '{}'));
        sentEmails.push(parsed);
        return new Response(JSON.stringify({ id: 'resend-edu-test-1' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('unexpected', { status: 500 });
    };

    const submissionKey = crypto.randomUUID();
    const req = new Request('https://www.entitytechnologiesltd.co.uk/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://www.entitytechnologiesltd.co.uk',
        'CF-Connecting-IP': '203.0.113.42',
      },
      body: JSON.stringify({
        fullName: 'James Patel',
        company: 'Midlands Academy Trust',
        email: 'j.patel@example.org.uk',
        phone: '',
        location: 'Solihull',
        services: ['it-infrastructure', 'access-control'],
        type: 'upgrade',
        sector: 'education',
        organisationType: 'multi-academy-trust',
        offerSlug: null,
        preferredContact: 'email',
        message: 'Consistent networking and access control across four sites.',
        submissionKey,
        website: '',
        turnstileToken: 'valid-token',
      }),
    });

    const res = await handleContactSubmission(req, env, { fetchImpl, allowTestCollection: true });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { ok: boolean; data: { reference: string; notificationPending: boolean } };
    expect(body.ok).toBe(true);
    expect(body.data.notificationPending).toBe(false);

    const saved = await getEnquiry(adapter, body.data.reference);
    expect(saved.sector).toBe('education');
    expect(saved.organisationType).toBe('multi-academy-trust');

    const inbox = await listEnquiries(adapter, { pageSize: 10 });
    expect(inbox.items.find((i) => i.id === saved.id)?.sector).toBe('education');

    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]!.subject).toContain('(Education)');
    expect(sentEmails[0]!.text).toContain('Sector: Education');
    expect(sentEmails[0]!.text).toContain('Organisation type: Multi-Academy Trust');
    expect(sentEmails[0]!.html).toContain('Multi-Academy Trust');
  });

  it('preserves historical non-education enquiry notificationFingerprint unchanged', async () => {
    const { adapter, env } = createSeededEnv();
    const baseEnquiry: Omit<AdminEnquiry, 'sector' | 'organisationType'> = {
      id: 'hist-1',
      submissionKey: crypto.randomUUID(),
      fullName: 'Alex Morgan',
      company: 'Example Ltd',
      email: 'alex@example.com',
      phone: null,
      location: 'London',
      services: ['cloud-solutions'],
      type: 'consultation',
      offerId: null,
      offerName: null,
      message: 'Cloud migration enquiry.',
      status: 'new',
      emailStatus: 'pending',
      createdAt: '2026-12-30T10:00:00.000Z',
      updatedAt: '2026-12-30T10:00:00.000Z',
      emailAttempts: 0,
      emailAttemptKey: null,
      emailFirstAttemptAt: null,
      emailLastAttemptAt: null,
      providerId: null,
      emailErrorCode: null,
      notificationFingerprint: null,
    };
    const fpNull = await notificationFingerprint({ ...baseEnquiry, sector: null, organisationType: null }, env);
    const fpEdu = await notificationFingerprint({ ...baseEnquiry, sector: 'education', organisationType: 'school' }, env);
    expect(fpEdu).not.toBe(fpNull);

    // Ensure non-education email omits Education label
    const email = buildEmail({ ...baseEnquiry, sector: null, organisationType: null }, env);
    expect(email.subject).not.toContain('(Education)');
    expect(email.text).not.toContain('Sector:');

    // Ensure DB accepts NULL sector/orgType seamlessly
    const inserted = await insertEnquiry(adapter, {
      id: 'hist-db-1',
      submissionKey: baseEnquiry.submissionKey,
      payloadHash: 'abc',
      fullName: baseEnquiry.fullName,
      company: baseEnquiry.company,
      email: baseEnquiry.email,
      phone: null,
      location: baseEnquiry.location,
      services: baseEnquiry.services,
      type: baseEnquiry.type,
      offerId: null,
      offerName: null,
      message: baseEnquiry.message,
      notificationFingerprint: fpNull,
      createdAt: baseEnquiry.createdAt,
    });
    expect(inserted.sector).toBeNull();
    expect(inserted.organisationType).toBeNull();
  });
});
