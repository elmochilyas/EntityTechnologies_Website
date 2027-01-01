import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ContentError, getPageView, getPublishedCompanySettings, getPublishedInfrastructure, getPublishedOffers, publishPage, saveSectionDraft } from '../src/server/content/repository';
import { createOffer, changeOfferPublication, getAdminSettings, getAdminPages, getAuditLogs, listOffers, publishOffer, saveAdminSettings, saveOfferDraft, saveSeoDraft } from '../src/server/admin/repository';
import { createMedia, getMedia, updateMedia } from '../src/server/media/repository';
import { validateSectionData, type InfrastructureScreensContent, type ScenariosContent } from '../src/content/schemas/contracts';
import { createSqliteD1 } from './helpers/sqlite-d1';

const offer = (category: 'access-control' | 'cloud-solutions' | 'it-infrastructure', featured = false) => ({
  name: `${category} draft`, headline: 'A considered technology approach', category, summary: 'A concise approved summary.', description: 'A longer description for an isolated CMS fixture.', inclusions: ['Assessment', 'Design'], image: null, ctaLabel: 'Discuss this offer', featured, position: 1,
});

describe('Task 04 administration services', () => {
  it('loads all five seeded page editors and publishes a representative saved draft for each', async () => {
    const { adapter, database } = createSqliteD1();
    database.exec(readFileSync(fileURLToPath(new URL('../scripts/seed-local.sql', import.meta.url)), 'utf8'));
    const pages = await getAdminPages(adapter);
    expect(pages).toHaveLength(5);
    for (const view of pages) {
      const section = view.sections[0];
      if (!section) throw new Error(`No section for ${view.page.slug}`);
      const saved = await saveSectionDraft(adapter, { slug: view.page.slug, sectionKey: section.sectionKey, data: section.draftData, expectedRevision: view.page.revision, actor: 'owner@example.test' });
      await publishPage(adapter, { slug: view.page.slug, expectedRevision: saved.revision, actor: 'owner@example.test' });
      const published = await getPageView(adapter, view.page.slug);
      expect(published.page.publishedRevision).toBe(saved.revision);
      expect(published.sections.length).toBe(view.sections.length);
    }
  });

  it('keeps page SEO in the page revision and publishes it atomically', async () => {
    const { adapter } = createSqliteD1();
    const before = await getPageView(adapter, 'home');
    const saved = await saveSeoDraft(adapter, { slug: 'home', expectedRevision: 0, actor: 'owner@example.test', data: { title: 'Updated draft title', description: 'Updated draft description', indexable: false } });
    expect((await getPageView(adapter, 'home')).page.publishedSeo.title).toBe(before.page.publishedSeo.title);
    expect(saved.revision).toBe(1);
    await publishPage(adapter, { slug: 'home', expectedRevision: 1, actor: 'owner@example.test' });
    const published = await getPageView(adapter, 'home');
    expect(published.page.publishedSeo.title).toBe('Updated draft title');
    expect(published.page.publishedSeo.indexable).toBe(false);
  });

  it('runs the offer lifecycle without changing historical enquiry snapshots', async () => {
    const { adapter, database } = createSqliteD1();
    const created = await createOffer(adapter, { slug: 'secure-workplace', data: offer('access-control', true), actor: 'owner@example.test' });
    expect((await listOffers(adapter)).items[0]?.status).toBe('draft');
    await expect(getPublishedOffers(adapter)).resolves.toEqual([]);
    await publishOffer(adapter, { id: created.id, expectedRevision: 0, actor: 'owner@example.test' });
    await expect(getPublishedOffers(adapter)).resolves.toHaveLength(1);
    database.prepare('INSERT INTO enquiries (id, submission_key, payload_hash, full_name, email, services_json, offer_id, offer_name, message, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('enquiry-1', '11111111-1111-4111-8111-111111111111', 'hash', 'Fixture visitor', 'visitor@example.test', '["access-control"]', created.id, 'secure-workplace', 'A saved fixture enquiry.', new Date().toISOString(), new Date().toISOString());
    const changed = await saveOfferDraft(adapter, { id: created.id, expectedRevision: 0, data: offer('access-control', false), actor: 'owner@example.test' });
    expect(changed.revision).toBe(1);
    await publishOffer(adapter, { id: created.id, expectedRevision: 1, actor: 'owner@example.test' });
    await changeOfferPublication(adapter, { id: created.id, expectedRevision: 1, actor: 'owner@example.test', archive: true });
    await expect(getPublishedOffers(adapter)).resolves.toEqual([]);
    expect(database.prepare('SELECT offer_id, offer_name FROM enquiries WHERE id = ?').get('enquiry-1')).toEqual({ offer_id: created.id, offer_name: 'secure-workplace' });
  });

  it('rejects a second published featured offer and stale settings safely', async () => {
    const { adapter } = createSqliteD1();
    const one = await createOffer(adapter, { slug: 'one', data: offer('access-control', true), actor: 'owner@example.test' });
    const two = await createOffer(adapter, { slug: 'two', data: offer('cloud-solutions', true), actor: 'owner@example.test' });
    await publishOffer(adapter, { id: one.id, expectedRevision: 0, actor: 'owner@example.test' });
    await expect(publishOffer(adapter, { id: two.id, expectedRevision: 0, actor: 'owner@example.test' })).rejects.toMatchObject({ code: 'CONFLICT' });
    const first = await saveAdminSettings(adapter, { expectedRevision: 0, actor: 'owner@example.test', data: { displayName: 'Entity Technologies Ltd.' } });
    expect(first.revision).toBe(1);
    await expect(saveAdminSettings(adapter, { expectedRevision: 0, actor: 'other@example.test', data: { displayName: 'Another name' } })).rejects.toMatchObject({ code: 'CONFLICT' });
    await expect(saveAdminSettings(adapter, { expectedRevision: 1, actor: 'owner@example.test', data: { displayName: 'Entity Technologies Ltd.', socialLinks: [{ label: 'Unsafe', url: 'javascript:alert(1)' }] } })).rejects.toBeInstanceOf(ContentError);
    expect((await getAdminSettings(adapter)).data?.displayName).toBe('Entity Technologies Ltd.');
  });

  it('does not overwrite an existing section with a stale revision', async () => {
    const { adapter } = createSqliteD1();
    await expect(saveSeoDraft(adapter, { slug: 'home', expectedRevision: 99, actor: 'owner@example.test', data: { title: 'No', description: 'No', indexable: true } })).rejects.toMatchObject({ code: 'CONFLICT' });
    expect((await getPageView(adapter, 'home')).page.publishedSeo.title).toBe('Test homepage');
  });

  it('supports sequential save-then-publish using returned revision and inserts newly registered sections on save', async () => {
    const { adapter, database } = createSqliteD1();
    database.exec(readFileSync(fileURLToPath(new URL('../scripts/seed-local.sql', import.meta.url)), 'utf8'));
    database.prepare("DELETE FROM page_sections WHERE page_slug = 'access-control' AND section_key = 'cctv'").run();
    const before = await getPageView(adapter, 'access-control');
    const saved = await saveSectionDraft(adapter, {
      slug: 'access-control',
      sectionKey: 'cctv',
      data: {
        eyebrow: 'CCTV INSTALLATION',
        heading: 'Updated CCTV heading',
        intro: 'Updated intro copy for CCTV coverage.',
        items: [
          { id: 'indoor-monitoring', title: 'Indoor monitoring', description: 'Indoor desc', image: null },
          { id: 'outdoor-perimeter', title: 'Outdoor perimeter', description: 'Outdoor desc', image: null },
          { id: 'recording-viewing', title: 'Recording and viewing', description: 'Recording desc', image: null },
        ],
        bullets: ['Survey site', 'Route cabling', 'Test playback'],
        ctaLabel: 'Discuss CCTV',
      },
      expectedRevision: before.page.revision,
      actor: 'owner@example.test',
    });
    expect(saved.revision).toBe(before.page.revision + 1);
    const published = await publishPage(adapter, { slug: 'access-control', expectedRevision: saved.revision, actor: 'owner@example.test' });
    expect(published.publishedRevision).toBe(saved.revision);
  });

  it('logs entity_type offer and entity_id on createOffer', async () => {
    const { adapter, database } = createSqliteD1();
    const created = await createOffer(adapter, {
      slug: 'audit-logged-offer',
      data: offer('cloud-solutions'),
      actor: 'owner@example.test',
    });
    const row = database
      .prepare('SELECT actor, action, entity_type, entity_id, revision FROM audit_logs WHERE action = ? ORDER BY created_at DESC LIMIT 1')
      .get('offer.create') as { actor: string; action: string; entity_type: string; entity_id: string; revision: number } | undefined;
    expect(row).toEqual({
      actor: 'owner@example.test',
      action: 'offer.create',
      entity_type: 'offer',
      entity_id: created.id,
      revision: 0,
    });
    const logs = await getAuditLogs(adapter, 5);
    expect(logs[0]).toMatchObject({
      action: 'offer.create',
      entityType: 'offer',
      entityId: created.id,
      revision: 0,
    });
  });

  it('saves and publishes it-infrastructure screens with an approved heroImage', async () => {
    const { adapter, database } = createSqliteD1();
    database.exec(readFileSync(fileURLToPath(new URL('../scripts/seed-local.sql', import.meta.url)), 'utf8'));

    const mediaId = crypto.randomUUID();
    await createMedia(adapter, {
      id: mediaId,
      storageKey: `media/${mediaId}.png`,
      mimeType: 'image/png',
      byteSize: 1024,
      width: 1200,
      height: 800,
      altText: 'Wall-mounted interactive screen',
      sourceNote: 'Owner-supplied installation photo',
      createdBy: 'owner@example.test',
    });
    await updateMedia(adapter, {
      id: mediaId,
      expectedRevision: 0,
      altText: 'Wall-mounted interactive screen',
      sourceNote: 'Owner-supplied installation photo',
      approve: true,
      rightsAcknowledged: true,
      confidentialityAcknowledged: true,
      publicationAcknowledged: true,
      actor: 'owner@example.test',
    });

    const before = await getPageView(adapter, 'it-infrastructure');
    const screensSection = before.sections.find((section) => section.sectionKey === 'screens');
    if (!screensSection) throw new Error('Missing it-infrastructure.screens section');
    const updatedScreens: InfrastructureScreensContent = {
      ...(screensSection.draftData as InfrastructureScreensContent),
      heroImage: {
        mediaId,
        altOverride: 'Boardroom interactive display installation',
        decorative: false,
      },
    };

    const saved = await saveSectionDraft(adapter, {
      slug: 'it-infrastructure',
      sectionKey: 'screens',
      data: updatedScreens,
      expectedRevision: before.page.revision,
      actor: 'owner@example.test',
    });
    await publishPage(adapter, { slug: 'it-infrastructure', expectedRevision: saved.revision, actor: 'owner@example.test' });

    const published = await getPublishedInfrastructure(adapter);
    expect(published.content.screens.heroImage).toEqual({
      mediaId,
      altOverride: 'Boardroom interactive display installation',
      decorative: false,
    });
    expect((await getMedia(adapter, mediaId)).publicAt).toEqual(expect.any(String));
  });

  it('validates and round-trips it-infrastructure scenarios with nested bullets arrays', async () => {
    const { adapter, database } = createSqliteD1();
    database.exec(readFileSync(fileURLToPath(new URL('../scripts/seed-local.sql', import.meta.url)), 'utf8'));

    const before = await getPageView(adapter, 'it-infrastructure');
    const scenariosSection = before.sections.find((section) => section.sectionKey === 'scenarios');
    if (!scenariosSection) throw new Error('Missing it-infrastructure.scenarios section');
    const existing = scenariosSection.draftData as ScenariosContent;
    const updatedScenarios: ScenariosContent = {
      ...existing,
      items: [
        {
          ...existing.items[0]!,
          bullets: ['Full site survey', 'Cat6A structured cabling', 'Commissioned Wi-Fi coverage'],
        },
        {
          ...existing.items[1]!,
          bullets: ['Audit existing cabinets', 'Replace legacy switches', 'Minimal operational downtime'],
        },
      ],
    };

    const validated = validateSectionData('it-infrastructure', 'scenarios', updatedScenarios);
    expect(validated.success).toBe(true);

    const saved = await saveSectionDraft(adapter, {
      slug: 'it-infrastructure',
      sectionKey: 'scenarios',
      data: updatedScenarios,
      expectedRevision: before.page.revision,
      actor: 'owner@example.test',
    });
    await publishPage(adapter, { slug: 'it-infrastructure', expectedRevision: saved.revision, actor: 'owner@example.test' });

    const published = await getPublishedInfrastructure(adapter);
    expect(published.content.scenarios.items[0]?.bullets).toEqual(['Full site survey', 'Cat6A structured cabling', 'Commissioned Wi-Fi coverage']);
    expect(published.content.scenarios.items[1]?.bullets).toEqual(['Audit existing cabinets', 'Replace legacy switches', 'Minimal operational downtime']);
  });

  it('persists socialLinks array in site_settings via saveAdminSettings', async () => {
    const { adapter, database } = createSqliteD1();
    const socialLinks = [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/company/entity-technologies' },
      { label: 'X', url: 'https://x.com/entitytech' },
    ];
    const saved = await saveAdminSettings(adapter, {
      expectedRevision: 0,
      actor: 'owner@example.test',
      data: {
        displayName: 'Entity Technologies Ltd.',
        publicEmail: 'enquiry@entitytechnologiesltd.co.uk',
        socialLinks,
      },
    });
    expect(saved.revision).toBe(1);
    expect((await getAdminSettings(adapter)).data?.socialLinks).toEqual(socialLinks);
    expect((await getPublishedCompanySettings(adapter))?.socialLinks).toEqual(socialLinks);
    const rawRow = database.prepare('SELECT value FROM site_settings WHERE key = ?').get('public_company') as { value: string };
    expect(JSON.parse(rawRow.value).socialLinks).toEqual(socialLinks);
  });
});
