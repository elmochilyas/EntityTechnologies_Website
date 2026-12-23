import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildProductionSeedStatements,
  CONFIRMED_COMPANY_SETTINGS,
  shouldAbortOnExistingRows,
} from '../scripts/seed-production';

describe('seed-production safeguards', () => {
  it('populates 5 pages, 47 real sections, and confirmed company settings on a disposable DB', () => {
    const sql = readFileSync(resolve('scripts/seed-local.sql'), 'utf8');
    const statements = buildProductionSeedStatements(sql);

    expect(statements.length).toBeGreaterThanOrEqual(40);
    for (const stmt of statements) {
      const upper = stmt.toUpperCase();
      expect(upper.startsWith('PRAGMA ')).toBe(false);
      expect(upper.startsWith('DELETE ')).toBe(false);
      expect(upper.startsWith('DROP ')).toBe(false);
      expect(upper.startsWith('TRUNCATE ')).toBe(false);
      expect(upper.includes('INTO ENQUIRIES')).toBe(false);
      expect(upper.includes('INTO OFFERS')).toBe(false);
      expect(upper.includes('INTO MEDIA')).toBe(false);
    }

    const db = new Database(':memory:');
    try {
      for (const migration of ['0001_initial.sql', '0002_admin_cas.sql', '0003_task05.sql']) {
        db.exec(readFileSync(resolve('migrations', migration), 'utf8'));
      }
      for (const stmt of statements) {
        db.exec(`${stmt};`);
      }

      const countOf = (table: string) =>
        (db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number }).count;

      expect(countOf('pages')).toBe(5);
      expect(countOf('page_sections')).toBe(47);
      expect(countOf('site_settings')).toBe(1);
      expect(countOf('offers')).toBe(0);
      expect(countOf('media')).toBe(0);
      expect(countOf('enquiries')).toBe(0);

      const disabledRows = db
        .prepare(`SELECT page_slug, section_key FROM page_sections WHERE published_data = '{"enabled":false}' ORDER BY page_slug, section_key`)
        .all() as Array<{ page_slug: string; section_key: string }>;
      expect(disabledRows).toEqual([
        { page_slug: 'access-control', section_key: 'commitments' },
        { page_slug: 'access-control', section_key: 'environments' },
        { page_slug: 'contact', section_key: 'location' },
        { page_slug: 'home', section_key: 'industries' },
      ]);

      const companyRow = db
        .prepare("SELECT value FROM site_settings WHERE key = 'public_company'")
        .get() as { value: string } | undefined;
      expect(companyRow).toBeDefined();
      expect(JSON.parse(companyRow!.value)).toEqual(CONFIRMED_COMPANY_SETTINGS);
      expect(companyRow!.value).not.toContain('Enquiry@entitytechnologiesltd.co.uk');
      expect(companyRow!.value).not.toContain('publicEmail');
      expect(companyRow!.value).not.toContain('registrationNumber');
    } finally {
      db.close();
    }
  });

  it('aborts whenever existing production content is present', () => {
    expect(shouldAbortOnExistingRows(0)).toBe(false);
    expect(shouldAbortOnExistingRows(1)).toBe(true);
    expect(shouldAbortOnExistingRows(5)).toBe(true);
  });
});
