import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const PRODUCTION_ACCOUNT_ID = '0889c04a9fcad0ef9d87251dc786440b';
export const PRODUCTION_DATABASE_ID = '94c97ca3-96bc-4851-be4b-1ad9370ad0e5';
export const PREVIEW_DATABASE_ID = '5e17f3c9-ba13-43bf-813c-62f2c1c415fc';

export const CONFIRMED_COMPANY_SETTINGS = {
  displayName: 'Entity Technologies',
  publicEmail: 'enquiry@entitytechnologiesltd.co.uk',
  publicPhone: '01213141218',
  serviceAreas: ['United Kingdom'],
};

export function splitSqlStatements(input: string): string[] {
  const statements: string[] = [];
  let start = 0;
  let inString = false;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (character === "'") {
      if (inString && input[index + 1] === "'") {
        index += 1;
      } else {
        inString = !inString;
      }
    } else if (character === ';' && !inString) {
      statements.push(input.slice(start, index).trim());
      start = index + 1;
    }
  }
  const finalStatement = input.slice(start).trim();
  if (finalStatement) statements.push(finalStatement);
  return statements.filter(Boolean);
}

/**
 * Filters SQL statements so production initialisation is strictly insert-only
 * and never contains PRAGMA directives, demo enquiries, offers, or destructive UPDATEs.
 */
export function buildProductionSeedStatements(localSeedSql: string): string[] {
  const withoutComments = localSeedSql.replace(/^\s*--.*$/gm, '');
  const raw = splitSqlStatements(withoutComments);
  const safeStatements = raw.filter((stmt) => {
    const upper = stmt.toUpperCase();
    if (upper.startsWith('PRAGMA ')) return false;
    if (upper.includes('INTO ENQUIRIES') || upper.includes('INTO OFFERS') || upper.includes('INTO MEDIA')) return false;
    if (upper.startsWith('DELETE ') || upper.startsWith('DROP ') || upper.startsWith('TRUNCATE ')) return false;
    return upper.startsWith('INSERT OR IGNORE INTO PAGES')
      || upper.startsWith('INSERT OR IGNORE INTO PAGE_SECTIONS')
      || upper.startsWith('UPDATE PAGES SET REVISION = 1')
      || upper.startsWith('UPDATE PAGE_SECTIONS');
  });

  const companyJson = JSON.stringify(CONFIRMED_COMPANY_SETTINGS).replace(/'/g, "''");
  safeStatements.push(
    `INSERT OR IGNORE INTO site_settings (key, value, revision, updated_at, updated_by) VALUES ('public_company', '${companyJson}', 1, datetime('now'), 'production-init')`,
  );

  return safeStatements;
}

export function shouldAbortOnExistingRows(existingPageCount: number): boolean {
  return existingPageCount > 0;
}

function main() {
  const args = process.argv.slice(2);
  const confirmProduction = args.includes('--confirm-production');
  const confirmPreview = args.includes('--confirm-preview');
  const dbArgIdx = args.indexOf('--database-id');
  const targetDbId = confirmPreview
    ? PREVIEW_DATABASE_ID
    : dbArgIdx !== -1 && args[dbArgIdx + 1]
      ? args[dbArgIdx + 1]!
      : PRODUCTION_DATABASE_ID;
  const targetLabel = targetDbId === PREVIEW_DATABASE_ID ? 'preview' : 'production';
  const confirmed = confirmProduction || confirmPreview;
  const dryRun = args.includes('--dry-run') || !confirmed;

  if (confirmProduction && targetDbId !== PRODUCTION_DATABASE_ID) {
    console.error('Refusing to run: --confirm-production only permits the production database ID.');
    process.exitCode = 1;
    return;
  }

  if (confirmPreview && targetDbId !== PREVIEW_DATABASE_ID) {
    console.error('Refusing to run: --confirm-preview only permits the preview database ID.');
    process.exitCode = 1;
    return;
  }

  const sql = readFileSync(resolve('scripts/seed-local.sql'), 'utf8');
  const statements = buildProductionSeedStatements(sql);

  console.log(`Prepared ${statements.length} insert-only ${targetLabel} initialisation statements.`);
  console.log(`Target account: ${PRODUCTION_ACCOUNT_ID}`);
  console.log(`Target D1 database: ${targetDbId}`);
  console.log(`Confirmed company settings: ${JSON.stringify(CONFIRMED_COMPANY_SETTINGS)}`);
  console.log('Excluded: PRAGMA statements, DELETE/DROP/TRUNCATE, demo enquiries, offers, media.');

  if (dryRun) {
    console.log('\n[DRY-RUN] No remote database writes executed.');
    console.log(`To apply once to the empty ${targetLabel} database:`);
    console.log(`  CLOUDFLARE_ACCOUNT_ID=${PRODUCTION_ACCOUNT_ID} npm run seed:production -- --confirm-${targetLabel}`);
    return;
  }

  if (process.env.CLOUDFLARE_ACCOUNT_ID !== PRODUCTION_ACCOUNT_ID) {
    console.error(`Refusing to run: set CLOUDFLARE_ACCOUNT_ID=${PRODUCTION_ACCOUNT_ID} explicitly.`);
    process.exitCode = 1;
    return;
  }

  const cfEntry = resolve('node_modules/cf/bin/cf');
  const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: PRODUCTION_ACCOUNT_ID };
  const countRaw = execFileSync(
    process.execPath,
    [cfEntry, 'd1', 'raw', targetDbId, '--sql', 'SELECT COUNT(*) AS count FROM pages;'],
    { env, encoding: 'utf8' },
  );
  const parsed = JSON.parse(countRaw);
  const existingPages = Number(parsed?.[0]?.results?.rows?.[0]?.[0] ?? -1);
  if (Number.isNaN(existingPages) || existingPages < 0) {
    console.error('Could not verify existing page count; aborting safely.');
    process.exitCode = 1;
    return;
  }
  if (shouldAbortOnExistingRows(existingPages)) {
    console.error(`Aborting safely: ${targetLabel} database already contains ${existingPages} page row(s). Never overwrite existing content.`);
    process.exitCode = 1;
    return;
  }

  for (const statement of statements) {
    execFileSync(
      process.execPath,
      [cfEntry, 'd1', 'raw', targetDbId, '--sql', statement],
      { env, stdio: 'inherit', maxBuffer: 1024 * 1024 },
    );
  }
  console.log(`\n${targetLabel[0]!.toUpperCase()}${targetLabel.slice(1)} baseline initialisation complete.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
