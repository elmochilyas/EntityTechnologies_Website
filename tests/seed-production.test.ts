import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildProductionSeedStatements,
  CONFIRMED_COMPANY_SETTINGS,
  shouldAbortOnExistingRows,
} from '../scripts/seed-production';

describe('seed-production safeguards', () => {
  it('builds strictly insert-only statements with confirmed company settings and zero demo records', () => {
    const sql = readFileSync(resolve('scripts/seed-local.sql'), 'utf8');
    const statements = buildProductionSeedStatements(sql);

    expect(statements.length).toBeGreaterThanOrEqual(3);
    for (const stmt of statements) {
      const upper = stmt.toUpperCase();
      expect(upper.startsWith('PRAGMA ')).toBe(false);
      expect(upper.startsWith('UPDATE PAGE_SECTIONS')).toBe(false);
      expect(upper.startsWith('DELETE ')).toBe(false);
      expect(upper.includes('INTO ENQUIRIES')).toBe(false);
      expect(upper.includes('INTO OFFERS')).toBe(false);
      expect(upper.includes('INTO MEDIA')).toBe(false);
    }

    const companyStmt = statements.find((s) => s.includes("'public_company'"));
    expect(companyStmt).toBeDefined();
    expect(companyStmt).toContain(CONFIRMED_COMPANY_SETTINGS.displayName);
    expect(companyStmt).toContain(CONFIRMED_COMPANY_SETTINGS.publicPhone);
    expect(companyStmt).not.toContain('Enquiry@entitytechnologiesltd.co.uk');
    expect(companyStmt).not.toContain('publicEmail');
    expect(companyStmt).not.toContain('registrationNumber');
  });

  it('aborts whenever existing production content is present', () => {
    expect(shouldAbortOnExistingRows(0)).toBe(false);
    expect(shouldAbortOnExistingRows(1)).toBe(true);
    expect(shouldAbortOnExistingRows(5)).toBe(true);
  });
});
