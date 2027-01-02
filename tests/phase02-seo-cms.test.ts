import { describe, expect, it, vi } from 'vitest';
import { createSqliteD1 } from './helpers/sqlite-d1';
const createTestDatabase = () => ({ db: createSqliteD1().adapter });
async function seedAllCorePages(db: D1Database) {
  for (const slug of ['access-control', 'cloud-solutions', 'it-infrastructure', 'education', 'contact'] as const) {
    const seo = JSON.stringify({ title: `${slug} title long enough`, description: `Valid description for ${slug} page long enough for health checks.`, indexable: true });
    await db.prepare('INSERT OR IGNORE INTO pages (slug, draft_seo, published_seo, revision, published_revision, published_at) VALUES (?1, ?2, ?2, 1, 1, ?3)')
      .bind(slug, seo, '2026-12-01T00:00:00.000Z').run();
  }
}
import {
  changeCmsEntryStatus,
  createCmsEntry,
  getAdminCmsEntry,
  getPublishedCmsEntry,
  publishCmsEntry,
  saveCmsEntryDraft,
} from '../src/server/cms/entries-repository';
import {
  createRedirect,
  deleteRedirect,
  findEnabledRedirect,
  listRedirects,
  toggleRedirect,
} from '../src/server/cms/redirects-repository';
import { runSeoHealthCheck } from '../src/server/seo/health';
import { listIndexNowSubmissions, submitIndexNow } from '../src/server/seo/indexnow';
import { formatUkPhoneE164, getSitemapRecords } from '../src/server/seo';
import { SERVICE_ENTRY_SEEDS } from '../src/content/phase02-services';
import { validateAllPhase02Content } from '../src/content/phase02-content';
import type { AppEnv } from '../src/server/db/types';

function makeProdEnv(db: D1Database): AppEnv {
  return {
    DB: db,
    MEDIA: {} as R2Bucket,
    ENVIRONMENT: 'production',
    SITE_ORIGIN: 'https://www.entitytechnologiesltd.co.uk',
    ACCESS_ISSUER: 'https://proud-pond-c695.cloudflareaccess.com',
    ACCESS_AUD: 'aud-123',
    ADMIN_EMAILS: 'admin@example.com',
    MAIL_FROM: 'Entity <notifications@send.entitytechnologiesltd.co.uk>',
    ENQUIRY_RECIPIENT: 'Enquiry@entitytechnologiesltd.co.uk',
    TURNSTILE_SECRET_KEY: 'ts-secret',
    RATE_LIMIT_SECRET: 'rl-secret',
    INDEXNOW_KEY: 'e7a4c91f2b8d406ea3519c8d72f6b04a',
  };
}

describe('Phase 02 content, CMS entries, redirects, health and IndexNow', () => {
  it('validates all seeded Phase 02 entries cleanly with Zod', () => {
    const res = validateAllPhase02Content();
    expect(res).toEqual({ ok: true, count: 19 });
  });

  it('formats UK telephone numbers to E.164', () => {
    expect(formatUkPhoneE164('01213141218')).toBe('+441213141218');
    expect(formatUkPhoneE164('0121 314 1218')).toBe('+441213141218');
    expect(formatUkPhoneE164('+441213141218')).toBe('+441213141218');
  });

  it('supports cms_entries CRUD, optimistic concurrency, publish, and preserves content_modified_at when unchanged', async () => {
    const { db } = createTestDatabase();
    const sample = SERVICE_ENTRY_SEEDS[0]!;

    const created = await createCmsEntry(db, {
      entryType: 'service',
      slug: 'test-paxton-spoke',
      parentPillar: 'access-control',
      seo: sample.seo,
      data: sample.data,
      targetKeyword: 'test paxton spoke',
      secondaryKeywords: ['paxton test'],
      actor: 'tester@example.com',
    });
    expect(created.revision).toBe(0);

    // Draft must not be publicly readable.
    expect(await getPublishedCmsEntry(db, 'service', 'test-paxton-spoke')).toBeNull();

    // Update draft and check revision bump.
    const saved = await saveCmsEntryDraft(db, {
      id: created.id,
      expectedRevision: 0,
      seo: { ...sample.seo, title: 'Updated Paxton Test Spoke' },
      data: sample.data,
      actor: 'tester@example.com',
    });
    expect(saved.revision).toBe(1);

    // Stale revision must conflict.
    await expect(
      saveCmsEntryDraft(db, {
        id: created.id,
        expectedRevision: 0,
        seo: sample.seo,
        data: sample.data,
        actor: 'tester@example.com',
      }),
    ).rejects.toThrow(/changed/);

    // Publish and verify public visibility.
    const pub1 = await publishCmsEntry(db, { id: created.id, expectedRevision: 1, actor: 'tester@example.com' });
    expect(pub1.publishedRevision).toBe(1);
    const live = await getPublishedCmsEntry(db, 'service', 'test-paxton-spoke');
    expect(live?.publishedSeo?.title).toBe('Updated Paxton Test Spoke');

    // Re-publish unchanged content preserves content_modified_at.
    await new Promise((r) => setTimeout(r, 15));
    const pub2 = await publishCmsEntry(db, { id: created.id, expectedRevision: 1, actor: 'tester@example.com' });
    expect(pub2.contentModifiedAt).toBe(pub1.contentModifiedAt);

    // Unpublish removes public visibility.
    await changeCmsEntryStatus(db, { id: created.id, expectedRevision: 1, status: 'draft', actor: 'tester@example.com' });
    expect(await getPublishedCmsEntry(db, 'service', 'test-paxton-spoke')).toBeNull();
    const adminRow = await getAdminCmsEntry(db, created.id);
    expect(adminRow.status).toBe('draft');

    // Reserved core slugs are blocked.
    await expect(
      createCmsEntry(db, {
        entryType: 'service',
        slug: 'access-control',
        parentPillar: 'access-control',
        seo: sample.seo,
        data: sample.data,
        actor: 'tester@example.com',
      }),
    ).rejects.toThrow(/reserved/);
  });

  it('validates redirect rules against loops, chains and protected system routes', async () => {
    const { db } = createTestDatabase();

    await expect(
      createRedirect(db, { sourcePath: '/access-control', targetPath: '/new', statusCode: 301 }, 'admin@example.com'),
    ).rejects.toThrow(/cannot be redirected/);

    await expect(
      createRedirect(db, { sourcePath: '/same', targetPath: '/same', statusCode: 301 }, 'admin@example.com'),
    ).rejects.toThrow(/identical/);

    const r1 = await createRedirect(db, { sourcePath: '/old-a', targetPath: '/access-control', statusCode: 301 }, 'admin@example.com');
    expect(await findEnabledRedirect(db, '/old-a')).toEqual({ targetPath: '/access-control', statusCode: 301 });

    // Chain detection: cannot redirect to an existing source.
    await expect(
      createRedirect(db, { sourcePath: '/old-b', targetPath: '/old-a', statusCode: 301 }, 'admin@example.com'),
    ).rejects.toThrow(/chain/);

    await toggleRedirect(db, r1.id, false, 'admin@example.com');
    expect(await findEnabledRedirect(db, '/old-a')).toBeNull();
    expect((await listRedirects(db)).length).toBe(1);

    await deleteRedirect(db, r1.id, 'admin@example.com');
    expect((await listRedirects(db)).length).toBe(0);
  });

  it('reports duplicate titles and keyword cannibalisation via runSeoHealthCheck', async () => {
    const { db } = createTestDatabase();
    await seedAllCorePages(db);
    const sample = SERVICE_ENTRY_SEEDS[0]!;
    const a = await createCmsEntry(db, {
      entryType: 'service',
      slug: 'dup-one',
      parentPillar: 'access-control',
      seo: { title: 'Duplicate Test Title For Health Check', description: 'Unique valid description long enough to satisfy health diagnostics thresholds easily.', indexable: true },
      data: sample.data,
      targetKeyword: 'shared keyword test',
      actor: 'admin@example.com',
    });
    const b = await createCmsEntry(db, {
      entryType: 'service',
      slug: 'dup-two',
      parentPillar: 'access-control',
      seo: { title: 'Duplicate Test Title For Health Check', description: 'Another unique valid description long enough to satisfy health diagnostics thresholds easily.', indexable: true },
      data: sample.data,
      targetKeyword: 'shared keyword test',
      actor: 'admin@example.com',
    });
    await publishCmsEntry(db, { id: a.id, expectedRevision: 0, actor: 'admin@example.com' });
    await publishCmsEntry(db, { id: b.id, expectedRevision: 0, actor: 'admin@example.com' });

    const report = await runSeoHealthCheck(db);
    expect(report.issues.some((i) => i.code === 'DUPLICATE_TITLE')).toBe(true);
    expect(report.issues.some((i) => i.code === 'KEYWORD_CANNIBALISATION')).toBe(true);
  });

  it('produces per-page accurate lastmod in getSitemapRecords without site_settings contamination', async () => {
    const { db } = createTestDatabase();
    await seedAllCorePages(db);
    // Update site_settings to a far-future timestamp; contact lastmod must NOT jump to it.
    await db.prepare("UPDATE site_settings SET updated_at = '2099-01-01T00:00:00.000Z' WHERE key = 'public_company'").run();
    await db.prepare("UPDATE pages SET published_at = '2026-12-01T00:00:00.000Z' WHERE slug = 'contact'").run();

    const records = await getSitemapRecords(db, { includePrivacyPolicy: true });
    const contact = records.find((r) => r.path === '/contact');
    const privacy = records.find((r) => r.path === '/privacy-policy');
    expect(contact?.lastmod).toBe('2026-12-01T00:00:00.000Z');
    expect(privacy).toBeTruthy();
    expect(privacy?.lastmod).toBeNull();
  });

  it('logs IndexNow submissions via mocked fetch', async () => {
    const { db } = createTestDatabase();
    const env = makeProdEnv(db);
    const mockFetch = vi.fn(async () => new Response('', { status: 202, statusText: 'Accepted' })) as unknown as typeof fetch;

    const result = await submitIndexNow(env, db, ['/access-control', '/paxton-access-control'], 'unit.test', mockFetch);
    expect(result.submitted).toBe(true);
    expect(result.httpStatus).toBe(202);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const logs = await listIndexNowSubmissions(db, 5);
    expect(logs.length).toBe(1);
    expect(logs[0]?.triggerAction).toBe('unit.test');
    expect(logs[0]?.httpStatus).toBe(202);
  });
});
