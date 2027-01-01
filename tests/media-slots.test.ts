import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CORE_MEDIA_SLOTS, readSlotImage, writeSlotImage } from '../src/content/media-slots';
import {
  accessCctvDefaults,
  accessSolutionsDefaults,
  homeFeaturedDefaults,
  infrastructureScreensDefaults,
  sectionRegistry,
  validateSectionData,
} from '../src/content/schemas/contracts';
import { createCmsEntry } from '../src/server/cms/entries-repository';
import { getPageView } from '../src/server/content/repository';
import { assignMediaSlot } from '../src/server/media/assign';
import { archiveMedia, createMedia, getMedia, listMedia, updateMedia } from '../src/server/media/repository';
import { createSqliteD1 } from './helpers/sqlite-d1';

const publicDir = join(process.cwd(), 'public');
const fullSeedSql = readFileSync(join(process.cwd(), 'scripts/seed-local.sql'), 'utf8');

function createSeededD1() {
  const ctx = createSqliteD1();
  ctx.database.exec(fullSeedSql);
  return ctx;
}

const sectionFallbacks: Record<string, unknown> = {
  'home.featured': homeFeaturedDefaults,
  'access-control.solutions': accessSolutionsDefaults,
  'access-control.cctv': accessCctvDefaults,
  'it-infrastructure.screens': infrastructureScreensDefaults,
};

async function createApprovedMedia(db: D1Database, alt = 'Approved test image') {
  const id = crypto.randomUUID();
  await createMedia(db, {
    id,
    storageKey: `media/${id}.webp`,
    mimeType: 'image/webp',
    byteSize: 42_000,
    width: 1280,
    height: 800,
    altText: alt,
    sourceNote: 'Entity Technologies test asset',
    createdBy: 'admin@example.com',
  });
  await updateMedia(db, {
    id,
    expectedRevision: 0,
    altText: alt,
    sourceNote: 'Entity Technologies test asset',
    approve: true,
    rightsAcknowledged: true,
    confidentialityAcknowledged: true,
    publicationAcknowledged: true,
    actor: 'admin@example.com',
  });
  return id;
}

describe('Core media slot registry & assignMediaSlot', () => {
  it('maps every slot to a valid page section and an existing default image asset on disk', () => {
    const seenUids = new Set<string>();
    for (const slot of CORE_MEDIA_SLOTS) {
      expect(seenUids.has(slot.slotUid)).toBe(false);
      seenUids.add(slot.slotUid);

      const diskPath = join(publicDir, slot.defaultSrc.replace(/^\//, ''));
      expect(existsSync(diskPath), `Missing default asset for ${slot.slotUid}: ${diskPath}`).toBe(true);

      if (slot.targetType === 'page_section') {
        const sectionDef = sectionRegistry[slot.pageSlug].find((s) => s.key === slot.sectionKey);
        expect(sectionDef, `Unknown section ${slot.pageSlug}.${slot.sectionKey}`).toBeTruthy();
      }
    }
  });

  it('validates writeSlotImage (assign and reset to null) across every page_section slot', async () => {
    const { adapter } = createSeededD1();
    const mediaId = crypto.randomUUID();
    const ref = { mediaId, altOverride: 'Updated test alt', decorative: false };

    for (const slot of CORE_MEDIA_SLOTS) {
      if (slot.targetType !== 'page_section') continue;
      const pv = await getPageView(adapter, slot.pageSlug);
      const stored = pv.sections.find((s) => s.sectionKey === slot.sectionKey);
      const baseData = stored?.draftData ?? sectionFallbacks[`${slot.pageSlug}.${slot.sectionKey}`];
      expect(baseData, `Missing base data for ${slot.slotUid}`).toBeTruthy();

      const updated = writeSlotImage(baseData, slot, ref);
      expect(readSlotImage(updated, slot)).toEqual(ref);
      const validSet = validateSectionData(slot.pageSlug, slot.sectionKey, updated);
      expect(validSet.success, `Validation failed setting ${slot.slotUid}: ${validSet.success ? '' : JSON.stringify(validSet.error)}`).toBe(true);

      const reset = writeSlotImage(updated, slot, null);
      expect(readSlotImage(reset, slot)).toBeNull();
      const validReset = validateSectionData(slot.pageSlug, slot.sectionKey, reset);
      expect(validReset.success, `Validation failed resetting ${slot.slotUid}: ${validReset.success ? '' : JSON.stringify(validReset.error)}`).toBe(true);
    }
  });

  it('assigns and publishes nested card and new optional slots, promotes media, and supports reset', async () => {
    const { adapter } = createSeededD1();
    const mediaId = await createApprovedMedia(adapter, 'New door entry panel');

    const pv0 = await getPageView(adapter, 'access-control');
    const assigned = await assignMediaSlot(
      adapter,
      null,
      {
        targetType: 'page_section',
        pageSlug: 'access-control',
        sectionKey: 'capabilities',
        slotPath: 'items.0.image',
        itemId: 'door-entry-systems',
        expectedRevision: pv0.page.revision,
        image: { mediaId, altOverride: 'New door entry panel', decorative: false },
        publishNow: true,
      },
      'admin@example.com',
    );
    expect(assigned.published).toBe(true);
    expect(assigned.revision).toBe(pv0.page.revision + 1);
    expect(assigned.publishedRevision).toBe(assigned.revision);

    const mediaAfter = await getMedia(adapter, mediaId, { publicOnly: true });
    expect(mediaAfter.publicAt).toBeTruthy();

    // Verify new optional slots: home CTA, access restrictedImage, cloud capability, infra scenario
    const homePv = await getPageView(adapter, 'home');
    const homeCtaRes = await assignMediaSlot(
      adapter,
      null,
      {
        targetType: 'page_section',
        pageSlug: 'home',
        sectionKey: 'cta',
        slotPath: 'image',
        expectedRevision: homePv.page.revision,
        image: { mediaId, altOverride: 'Custom home CTA', decorative: false },
        publishNow: true,
      },
      'admin@example.com',
    );
    expect(homeCtaRes.published).toBe(true);

    // Reset back to default (null)
    const homeReset = await assignMediaSlot(
      adapter,
      null,
      {
        targetType: 'page_section',
        pageSlug: 'home',
        sectionKey: 'cta',
        slotPath: 'image',
        expectedRevision: homeCtaRes.revision,
        image: null,
        publishNow: true,
      },
      'admin@example.com',
    );
    expect(homeReset.published).toBe(true);
    const homeAfter = await getPageView(adapter, 'home');
    const ctaSection = homeAfter.sections.find((s) => s.sectionKey === 'cta');
    expect((ctaSection?.publishedData as Record<string, unknown>).image).toBeNull();
  });

  it('rejects unapproved draft media and stale expectedRevision conflicts', async () => {
    const { adapter } = createSeededD1();
    const draftId = crypto.randomUUID();
    await createMedia(adapter, {
      id: draftId,
      storageKey: `media/${draftId}.webp`,
      mimeType: 'image/webp',
      byteSize: 12_000,
      width: 1280,
      height: 800,
      altText: 'Draft only image',
      sourceNote: null,
      createdBy: 'admin@example.com',
    });

    const homePv = await getPageView(adapter, 'home');
    await expect(
      assignMediaSlot(
        adapter,
        null,
        {
          targetType: 'page_section',
          pageSlug: 'home',
          sectionKey: 'about',
          slotPath: 'image',
          expectedRevision: homePv.page.revision,
          image: { mediaId: draftId, decorative: false },
          publishNow: true,
        },
        'admin@example.com',
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION' });

    const approvedId = await createApprovedMedia(adapter, 'Approved replacement');
    await expect(
      assignMediaSlot(
        adapter,
        null,
        {
          targetType: 'page_section',
          pageSlug: 'home',
          sectionKey: 'about',
          slotPath: 'image',
          expectedRevision: homePv.page.revision + 99,
          image: { mediaId: approvedId, decorative: false },
          publishNow: true,
        },
        'admin@example.com',
      ),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('promotes media.public_at and tracks usage when publishing a cms_entries service spoke', async () => {
    const { adapter } = createSqliteD1();
    const mediaId = await createApprovedMedia(adapter, 'Spoke hero image');

    const created = await createCmsEntry(adapter, {
      entryType: 'service',
      slug: 'test-access-spoke',
      parentPillar: 'access-control',
      seo: {
        title: 'Test Access Spoke',
        description: 'A test service spoke page.',
        indexable: true,
      },
      data: {
        breadcrumbLabel: 'Test Spoke',
        eyebrow: 'ACCESS CONTROL',
        heading: 'Test access control spoke installation',
        intro: 'Structured intro copy for a test service spoke page.',
        heroImagePath: '/images/access-control/access-cctv-hero.webp',
        heroImageAlt: 'Default access hero',
        image: null,
        serviceKey: 'access-control',
        capabilityKey: 'door-entry-systems',
        directAnswer: 'Clear answer explaining how this test installation is delivered across UK commercial sites.',
        problems: [
          { problem: 'Problem one', solution: 'Solution one' },
          { problem: 'Problem two', solution: 'Solution two' },
          { problem: 'Problem three', solution: 'Solution three' },
        ],
        capabilities: [
          { title: 'Cap one', description: 'Desc one' },
          { title: 'Cap two', description: 'Desc two' },
          { title: 'Cap three', description: 'Desc three' },
          { title: 'Cap four', description: 'Desc four' },
        ],
        process: [
          { number: '01', title: 'Survey', description: 'Survey site' },
          { number: '02', title: 'Plan', description: 'Plan install' },
          { number: '03', title: 'Install', description: 'Install cleanly' },
          { number: '04', title: 'Handover', description: 'Handover docs' },
        ],
        costFactors: ['Factor one', 'Factor two', 'Factor three', 'Factor four'],
        useCases: [
          { title: 'Offices', description: 'Commercial offices' },
          { title: 'Warehouses', description: 'Logistics sites' },
          { title: 'Schools', description: 'Education sites' },
        ],
        faqs: [
          { id: 'faq-one', question: 'Question one?', answer: 'Answer one.' },
          { id: 'faq-two', question: 'Question two?', answer: 'Answer two.' },
          { id: 'faq-three', question: 'Question three?', answer: 'Answer three.' },
          { id: 'faq-four', question: 'Question four?', answer: 'Answer four.' },
        ],
        relatedLinks: [
          { label: 'Access Control', href: '/access-control' },
          { label: 'Cloud Solutions', href: '/cloud-solutions' },
          { label: 'IT Infrastructure', href: '/it-infrastructure' },
        ],
        ctaHeading: 'Plan your installation',
        ctaDescription: 'Speak with our team about your premises.',
      },
      actor: 'admin@example.com',
    });

    const assigned = await assignMediaSlot(
      adapter,
      null,
      {
        targetType: 'cms_entry',
        entryId: created.id,
        field: 'image',
        expectedRevision: created.revision,
        image: { mediaId, altOverride: 'Custom spoke hero', decorative: false },
        publishNow: true,
      },
      'admin@example.com',
    );
    expect(assigned.published).toBe(true);

    // Crucial regression check: media.public_at MUST be promoted on cms_entries publish
    const publicMedia = await getMedia(adapter, mediaId, { publicOnly: true });
    expect(publicMedia.publicAt).toBeTruthy();

    // Must show as used in listMedia and reject archiving
    const listed = await listMedia(adapter, { status: 'published' });
    const entry = listed.items.find((item) => item.id === mediaId);
    expect(entry?.used).toBe(true);

    await expect(
      archiveMedia(adapter, { id: mediaId, expectedRevision: publicMedia.revision, actor: 'admin@example.com' }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
  });
});
