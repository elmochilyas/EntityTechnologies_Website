import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ALL_PHASE02_ENTRIES, CORE_PAGE_SEO_UPDATES, UPGRADED_FAQS, validateAllPhase02Content } from '../src/content/phase02-content';

export const PRODUCTION_ACCOUNT_ID = '0889c04a9fcad0ef9d87251dc786440b';
export const PRODUCTION_DATABASE_ID = '94c97ca3-96bc-4851-be4b-1ad9370ad0e5';
export const PREVIEW_DATABASE_ID = '5e17f3c9-ba13-43bf-813c-62f2c1c415fc';
export const LOCAL_DATABASE_ID = '11111111-1111-4111-8111-111111111111';

const sqlStr = (value: string) => `'${value.replace(/'/g, "''")}'`;

export function buildPhase02SqlStatements(timestamp = new Date().toISOString()): string[] {
  const validation = validateAllPhase02Content();
  if (!validation.ok) {
    throw new Error(`Phase 02 content validation failed:\n${validation.errors.join('\n')}`);
  }

  const statements: string[] = [];

  // 1. Update core page SEO titles/descriptions & target/secondary keywords (preserving shareImageId/indexable via json_set).
  for (const core of CORE_PAGE_SEO_UPDATES) {
    const secJson = JSON.stringify(core.secondaryKeywords);
    statements.push(
      `UPDATE pages SET draft_seo = json_set(draft_seo, '$.title', ${sqlStr(core.seo.title)}, '$.description', ${sqlStr(core.seo.description)}), published_seo = json_set(published_seo, '$.title', ${sqlStr(core.seo.title)}, '$.description', ${sqlStr(core.seo.description)}), target_keyword = ${sqlStr(core.targetKeyword)}, secondary_keywords = ${sqlStr(secJson)}, updated_at = ${sqlStr(timestamp)}, published_at = ${sqlStr(timestamp)}, updated_by = 'phase02-seo-sync' WHERE slug = ${sqlStr(core.slug)}`,
    );
  }

  // 2. Upgrade all 19 core FAQ answers (7 Access, 6 Cloud, 6 Infrastructure) preserving IDs & counts.
  for (const [slug, faqData] of Object.entries(UPGRADED_FAQS)) {
    const faqJson = JSON.stringify(faqData);
    statements.push(
      `UPDATE page_sections SET draft_data = ${sqlStr(faqJson)}, published_data = ${sqlStr(faqJson)} WHERE page_slug = ${sqlStr(slug)} AND section_key = 'faq'`,
    );
  }

  // 3. Upsert Phase 02 CMS entries (service spokes, about, published guides, and draft entries).
  for (const entry of ALL_PHASE02_ENTRIES) {
    const isPub = entry.status === 'published';
    const seoJson = JSON.stringify(entry.seo);
    const dataJson = JSON.stringify(entry.data);
    const secJson = JSON.stringify(entry.secondaryKeywords);
    const pillarSql = entry.parentPillar ? sqlStr(entry.parentPillar) : 'NULL';
    const pubSeoSql = isPub ? sqlStr(seoJson) : 'NULL';
    const pubDataSql = isPub ? sqlStr(dataJson) : 'NULL';
    const pubAtSql = isPub ? sqlStr(timestamp) : 'NULL';
    const pubRev = isPub ? 1 : 0;

    statements.push(
      `INSERT INTO cms_entries (id, slug, entry_type, parent_pillar, status, draft_seo, published_seo, draft_data, published_data, target_keyword, secondary_keywords, revision, published_revision, created_at, updated_at, published_at, content_modified_at, updated_by, last_mutation_id) ` +
      `VALUES (${sqlStr(entry.id)}, ${sqlStr(entry.slug)}, ${sqlStr(entry.entryType)}, ${pillarSql}, ${sqlStr(entry.status)}, ${sqlStr(seoJson)}, ${pubSeoSql}, ${sqlStr(dataJson)}, ${pubDataSql}, ${sqlStr(entry.targetKeyword)}, ${sqlStr(secJson)}, 1, ${pubRev}, ${sqlStr(timestamp)}, ${sqlStr(timestamp)}, ${pubAtSql}, ${pubAtSql}, 'phase02-seo-sync', NULL) ` +
      `ON CONFLICT(entry_type, slug) DO UPDATE SET ` +
      `parent_pillar = excluded.parent_pillar, ` +
      `status = excluded.status, ` +
      `draft_seo = excluded.draft_seo, ` +
      `published_seo = CASE WHEN excluded.status = 'published' THEN excluded.published_seo ELSE cms_entries.published_seo END, ` +
      `draft_data = excluded.draft_data, ` +
      `published_data = CASE WHEN excluded.status = 'published' THEN excluded.published_data ELSE cms_entries.published_data END, ` +
      `target_keyword = excluded.target_keyword, ` +
      `secondary_keywords = excluded.secondary_keywords, ` +
      `content_modified_at = CASE WHEN excluded.status = 'published' AND (cms_entries.published_data IS NOT excluded.published_data OR cms_entries.published_seo IS NOT excluded.published_seo) THEN excluded.content_modified_at ELSE cms_entries.content_modified_at END, ` +
      `updated_at = excluded.updated_at, ` +
      `updated_by = 'phase02-seo-sync'`,
    );
  }

  return statements;
}

function main() {
  const args = process.argv.slice(2);
  const confirmProd = args.includes('--confirm-production');
  const confirmPreview = args.includes('--confirm-preview');
  const local = args.includes('--local');

  const validation = validateAllPhase02Content();
  if (!validation.ok) {
    console.error('Phase 02 content validation failed:\n' + validation.errors.join('\n'));
    process.exitCode = 1;
    return;
  }

  const statements = buildPhase02SqlStatements();
  const publishedCount = ALL_PHASE02_ENTRIES.filter((e) => e.status === 'published').length;
  const draftCount = ALL_PHASE02_ENTRIES.filter((e) => e.status === 'draft').length;
  console.log(`Validated ${validation.count} Phase 02 CMS entries (${publishedCount} published, ${draftCount} draft), ${CORE_PAGE_SEO_UPDATES.length} core page SEO updates, and 3 FAQ sets (${statements.length} SQL statements).`);

  if (!confirmProd && !confirmPreview && !local) {
    console.log('[DRY-RUN] Pass --local, --confirm-preview, or --confirm-production to execute.');
    return;
  }

  const cfEntry = resolve('node_modules/cf/bin/cf');
  if (local) {
    const persistTo = resolve('.cloudflare/state');
    for (const sql of statements) {
      execFileSync(process.execPath, [cfEntry, 'd1', 'raw', LOCAL_DATABASE_ID, '--quiet', '--local', '--persist-to', persistTo, '--sql', sql], { stdio: 'ignore', maxBuffer: 1024 * 1024 });
    }
    console.log('Local D1 Phase 02 content sync complete.');
    return;
  }

  if (process.env.CLOUDFLARE_ACCOUNT_ID !== PRODUCTION_ACCOUNT_ID) {
    console.error(`Refusing remote write: set CLOUDFLARE_ACCOUNT_ID=${PRODUCTION_ACCOUNT_ID}`);
    process.exitCode = 1;
    return;
  }

  const targetDb = confirmProd ? PRODUCTION_DATABASE_ID : PREVIEW_DATABASE_ID;
  const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: PRODUCTION_ACCOUNT_ID };
  for (const [idx, sql] of statements.entries()) {
    execFileSync(process.execPath, [cfEntry, 'd1', 'raw', targetDb, '--sql', sql], { env, stdio: 'pipe', maxBuffer: 2 * 1024 * 1024 });
    if ((idx + 1) % 5 === 0 || idx === statements.length - 1) {
      console.log(`  Executed ${idx + 1}/${statements.length} statements on ${confirmProd ? 'production' : 'preview'} D1.`);
    }
  }
  console.log(`Remote ${confirmProd ? 'production' : 'preview'} D1 Phase 02 content sync complete.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
