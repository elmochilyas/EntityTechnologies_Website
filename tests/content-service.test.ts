import { describe, expect, it } from 'vitest';
import { ContentError, discardDraft, getDraftHero, getPublishedHero, getPublishedOffers, publishPage, saveSectionDraft } from '../src/server/content/repository';
import { createSqliteD1 } from './helpers/sqlite-d1';
import { homeHeroDefaults } from '../src/content/schemas/contracts';

describe('draft and publication service', () => {
  it('keeps public content isolated until publish, then updates without rebuild', async () => {
    const { adapter } = createSqliteD1();
    const original = await getPublishedHero(adapter);
    const changed = { ...homeHeroDefaults, lines: ['A safer business.', 'A more connected team.', 'A clearer tomorrow.'] };
    const saved = await saveSectionDraft(adapter, { slug: 'home', sectionKey: 'hero', data: changed, expectedRevision: original.page.page.revision, actor: 'test@example.invalid' });
    expect((await getPublishedHero(adapter)).hero.lines).toEqual(original.hero.lines);
    expect((await getDraftHero(adapter)).hero.lines).toEqual(changed.lines);
    await publishPage(adapter, { slug: 'home', expectedRevision: saved.revision, actor: 'test@example.invalid' });
    expect((await getPublishedHero(adapter)).hero.lines).toEqual(changed.lines);
    const audit = (adapter as unknown as { prepare: (sql: string) => { bind: (...values: unknown[]) => { all: () => Promise<{ results: unknown[] }> } } }).prepare('SELECT * FROM audit_logs').bind().all();
    expect((await audit).results).toHaveLength(2);
  });

  it('rejects one of two stale writes and leaves the stale revision unchanged', async () => {
    const { adapter } = createSqliteD1();
    const first = await getDraftHero(adapter);
    const one = { ...homeHeroDefaults, lines: ['First draft.', 'Connect your people.', 'Build for tomorrow.'] };
    const two = { ...homeHeroDefaults, lines: ['Second draft.', 'Connect your people.', 'Build for tomorrow.'] };
    const results = await Promise.allSettled([
      saveSectionDraft(adapter, { slug: 'home', sectionKey: 'hero', data: one, expectedRevision: first.page.page.revision, actor: 'one@example.invalid' }),
      saveSectionDraft(adapter, { slug: 'home', sectionKey: 'hero', data: two, expectedRevision: first.page.page.revision, actor: 'two@example.invalid' }),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason).toBeInstanceOf(ContentError);
    expect(rejected?.status === 'rejected' && rejected.reason.code).toBe('CONFLICT');
    expect((await getDraftHero(adapter)).page.page.revision).toBe(1);
    expect((await (adapter as unknown as { prepare: (sql: string) => { bind: (...values: unknown[]) => { all: () => Promise<{ results: unknown[] }> } } }).prepare('SELECT * FROM audit_logs').bind().all()).results).toHaveLength(1);
  });

  it('discards a later draft back to the published version', async () => {
    const { adapter } = createSqliteD1();
    const changed = { ...homeHeroDefaults, lines: ['Published version.', 'Connect your people.', 'Build for tomorrow.'] };
    const published = await saveSectionDraft(adapter, { slug: 'home', sectionKey: 'hero', data: changed, expectedRevision: 0, actor: 'test@example.invalid' });
    await publishPage(adapter, { slug: 'home', expectedRevision: published.revision, actor: 'test@example.invalid' });
    const later = { ...changed, lines: ['Unpublished version.', 'Connect your people.', 'Build for tomorrow.'] };
    const draft = await saveSectionDraft(adapter, { slug: 'home', sectionKey: 'hero', data: later, expectedRevision: 1, actor: 'test@example.invalid' });
    await discardDraft(adapter, { slug: 'home', expectedRevision: draft.revision, actor: 'test@example.invalid' });
    expect((await getDraftHero(adapter)).hero.lines).toEqual(changed.lines);
    expect((await getPublishedHero(adapter)).hero.lines).toEqual(changed.lines);
  });

  it('only returns valid published offers and filters by service category', async () => {
    const { adapter, database } = createSqliteD1();
    const offer = JSON.stringify({
      name: 'Approved access offer', headline: 'A considered access approach', category: 'access-control', summary: 'A published test offer.', description: 'A published test offer for repository filtering.', inclusions: ['Assessment'], image: null, ctaLabel: 'Discuss this offer', featured: true, position: 1,
    });
    database.prepare("INSERT INTO offers (id, slug, draft_data, published_data, published_category, published_featured, published_position, status, created_at, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)").run('offer-1', 'approved-access-offer', offer, offer, 'access-control', 1, 1, new Date().toISOString(), new Date().toISOString(), new Date().toISOString());
    database.prepare("INSERT INTO offers (id, slug, draft_data, published_category, status, created_at, updated_at) VALUES (?, ?, ?, ?, 'draft', ?, ?)").run('offer-2', 'draft-cloud-offer', offer.replace('access-control', 'cloud-solutions'), 'cloud-solutions', new Date().toISOString(), new Date().toISOString());
    expect((await getPublishedOffers(adapter)).map((item) => item.slug)).toEqual(['approved-access-offer']);
    expect((await getPublishedOffers(adapter, 'cloud-solutions')).map((item) => item.slug)).toEqual([]);
    expect((await getPublishedOffers(adapter, 'access-control')).map((item) => item.category)).toEqual(['access-control']);
  });
});
