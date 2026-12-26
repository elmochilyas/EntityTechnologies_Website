import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ContentError, getPageView, getPublishedOffers, publishPage, saveSectionDraft } from '../src/server/content/repository';
import { createOffer, changeOfferPublication, getAdminSettings, getAdminPages, listOffers, publishOffer, saveAdminSettings, saveOfferDraft, saveSeoDraft } from '../src/server/admin/repository';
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
});
