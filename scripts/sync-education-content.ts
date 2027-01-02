import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  EDUCATION_PAGE_DEFAULT,
  EDUCATION_SECONDARY_KEYWORDS,
  EDUCATION_SEO_DEFAULT,
  EDUCATION_TARGET_KEYWORD,
} from '../src/content/defaults/education';
import { sectionRegistry, seoSchema, validateSectionData } from '../src/content/schemas/contracts';

export const PRODUCTION_ACCOUNT_ID = '0889c04a9fcad0ef9d87251dc786440b';
export const PRODUCTION_DATABASE_ID = '94c97ca3-96bc-4851-be4b-1ad9370ad0e5';
export const PREVIEW_DATABASE_ID = '5e17f3c9-ba13-43bf-813c-62f2c1c415fc';
export const LOCAL_DATABASE_ID = '11111111-1111-4111-8111-111111111111';

const sqlStr = (value: string) => `'${value.replace(/'/g, "''")}'`;

export function validateEducationSeedContent(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const seoResult = seoSchema.safeParse(EDUCATION_SEO_DEFAULT);
  if (!seoResult.success) {
    errors.push(`education.seo: ${seoResult.error.issues.map((i) => i.message).join('; ')}`);
  }
  for (const def of sectionRegistry.education) {
    const data = EDUCATION_PAGE_DEFAULT[def.key as keyof typeof EDUCATION_PAGE_DEFAULT];
    const result = validateSectionData('education', def.key, data);
    if (!result.success) {
      const msg = typeof result.error === 'string'
        ? result.error
        : result.error.issues.map((i) => i.message).join('; ');
      errors.push(`education.${def.key}: ${msg}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Strictly insert-only (INSERT OR IGNORE) SQL statements so existing published
 * client content or CMS edits on the Education page are never overwritten.
 */
export function buildEducationSeedStatements(timestamp = new Date().toISOString()): string[] {
  const validation = validateEducationSeedContent();
  if (!validation.ok) {
    throw new Error(`Education seed validation failed:\n${validation.errors.join('\n')}`);
  }

  const seoJson = JSON.stringify(EDUCATION_SEO_DEFAULT);
  const secondaryJson = JSON.stringify(EDUCATION_SECONDARY_KEYWORDS);
  const statements: string[] = [
    `INSERT OR IGNORE INTO pages (slug, draft_seo, published_seo, revision, published_revision, updated_at, published_at, updated_by, last_mutation_id, target_keyword, secondary_keywords) ` +
      `VALUES ('education', ${sqlStr(seoJson)}, ${sqlStr(seoJson)}, 1, 1, ${sqlStr(timestamp)}, ${sqlStr(timestamp)}, 'education-init', NULL, ${sqlStr(EDUCATION_TARGET_KEYWORD)}, ${sqlStr(secondaryJson)})`,
    `UPDATE pages SET target_keyword = ${sqlStr(EDUCATION_TARGET_KEYWORD)}, secondary_keywords = ${sqlStr(secondaryJson)} ` +
      `WHERE slug = 'education' AND target_keyword IS NULL AND secondary_keywords IS NULL`,
  ];

  for (const def of sectionRegistry.education) {
    const data = EDUCATION_PAGE_DEFAULT[def.key as keyof typeof EDUCATION_PAGE_DEFAULT];
    const dataJson = JSON.stringify(data);
    statements.push(
      `INSERT OR IGNORE INTO page_sections (page_slug, section_key, draft_data, published_data, schema_version) ` +
        `VALUES ('education', ${sqlStr(def.key)}, ${sqlStr(dataJson)}, ${sqlStr(dataJson)}, ${def.schemaVersion})`,
    );
  }

  return statements;
}

export function buildEducationUpdateStatements(timestamp = new Date().toISOString()): string[] {
  const validation = validateEducationSeedContent();
  if (!validation.ok) {
    throw new Error(`Education seed validation failed:\n${validation.errors.join('\n')}`);
  }

  const seoJson = JSON.stringify(EDUCATION_SEO_DEFAULT);
  const secondaryJson = JSON.stringify(EDUCATION_SECONDARY_KEYWORDS);
  const statements: string[] = [
    ...buildEducationSeedStatements(timestamp),
  ];

  for (const def of sectionRegistry.education) {
    const data = EDUCATION_PAGE_DEFAULT[def.key as keyof typeof EDUCATION_PAGE_DEFAULT];
    const dataJson = JSON.stringify(data);
    statements.push(
      `UPDATE page_sections SET draft_data = ${sqlStr(dataJson)}, published_data = ${sqlStr(dataJson)}, schema_version = ${def.schemaVersion} ` +
        `WHERE page_slug = 'education' AND section_key = ${sqlStr(def.key)}`,
    );
  }

  statements.push(
    `UPDATE pages SET draft_seo = ${sqlStr(seoJson)}, published_seo = ${sqlStr(seoJson)}, ` +
      `revision = revision + 1, published_revision = revision + 1, ` +
      `updated_at = ${sqlStr(timestamp)}, published_at = ${sqlStr(timestamp)}, ` +
      `updated_by = 'education-refresh', target_keyword = ${sqlStr(EDUCATION_TARGET_KEYWORD)}, ` +
      `secondary_keywords = ${sqlStr(secondaryJson)} ` +
      `WHERE slug = 'education'`,
  );

  return statements;
}

function main() {
  const args = process.argv.slice(2);
  const confirmProd = args.includes('--confirm-production');
  const confirmPreview = args.includes('--confirm-preview');
  const local = args.includes('--local');
  const updateEducation = args.includes('--update-education');
  const printSql = args.includes('--print-sql');

  const statements = updateEducation ? buildEducationUpdateStatements() : buildEducationSeedStatements();
  if (printSql) {
    console.log(statements.map((s) => `${s};`).join('\n\n'));
    return;
  }

  const modeLabel = updateEducation ? 'seed + UPDATE education' : 'INSERT OR IGNORE';
  console.log(`Validated Education page SEO and ${sectionRegistry.education.length} sections (${statements.length} ${modeLabel} statements).`);

  if (!confirmProd && !confirmPreview && !local) {
    console.log('[DRY-RUN] Pass --local, --confirm-preview, --confirm-production, or --print-sql to execute.');
    return;
  }

  const cfEntry = resolve('node_modules/cf/bin/cf');
  if (local) {
    const persistTo = resolve('.cloudflare/state');
    for (const sql of statements) {
      execFileSync(process.execPath, [cfEntry, 'd1', 'raw', LOCAL_DATABASE_ID, '--quiet', '--local', '--persist-to', persistTo, '--sql', sql], { stdio: 'ignore', maxBuffer: 1024 * 1024 });
    }
    console.log(`Local D1 Education page ${updateEducation ? 'update' : 'seed'} complete.`);
    return;
  }

  if (process.env.CLOUDFLARE_ACCOUNT_ID !== PRODUCTION_ACCOUNT_ID) {
    console.error(`Refusing remote write: set CLOUDFLARE_ACCOUNT_ID=${PRODUCTION_ACCOUNT_ID}`);
    process.exitCode = 1;
    return;
  }

  const targetDb = confirmProd ? PRODUCTION_DATABASE_ID : PREVIEW_DATABASE_ID;
  const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: PRODUCTION_ACCOUNT_ID };
  for (const sql of statements) {
    execFileSync(process.execPath, [cfEntry, 'd1', 'raw', targetDb, '--sql', sql], { env, stdio: 'pipe', maxBuffer: 2 * 1024 * 1024 });
  }
  console.log(`Remote ${confirmProd ? 'production' : 'preview'} D1 Education page ${updateEducation ? 'update' : 'seed (insert-only)'} complete.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
