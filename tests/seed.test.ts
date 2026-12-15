import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getSectionDefinition, pageSlugSchema, sectionRegistry, validateSectionData } from '../src/content/schemas/contracts';

function createSeedDatabase() {
  const database = new Database(':memory:');
  database.exec(readFileSync('migrations/0001_initial.sql', 'utf8'));
  const seed = readFileSync('scripts/seed-local.sql', 'utf8');
  database.exec(seed);
  return { database, seed };
}

describe('approved page seed', () => {
  it('initialises every Home and Access Control section with valid published data', () => {
    const { database } = createSeedDatabase();
    for (const slug of ['home', 'access-control'] as const) {
      const page = pageSlugSchema.parse(slug);
      for (const definition of sectionRegistry[page]) {
        const row = database.prepare('SELECT published_data FROM page_sections WHERE page_slug = ? AND section_key = ?').get(slug, definition.key) as { published_data: string } | undefined;
        expect(row, `${slug}.${definition.key} should be seeded`).toBeTruthy();
        if (definition.implemented) expect(validateSectionData(page, definition.key, JSON.parse(row!.published_data)).success, `${slug}.${definition.key} should validate`).toBe(true);
      }
    }
  });

  it('is idempotent and preserves a changed draft section', () => {
    const { database, seed } = createSeedDatabase();
    const before = database.prepare('SELECT COUNT(*) AS count FROM page_sections').get() as { count: number };
    database.prepare('UPDATE page_sections SET draft_data = ? WHERE page_slug = ? AND section_key = ?').run('{"custom":"administrator edit"}', 'home', 'about');
    database.exec(seed);
    const after = database.prepare('SELECT COUNT(*) AS count FROM page_sections').get() as { count: number };
    const edited = database.prepare('SELECT draft_data FROM page_sections WHERE page_slug = ? AND section_key = ?').get('home', 'about') as { draft_data: string };
    expect(after.count).toBe(before.count);
    expect(edited.draft_data).toBe('{"custom":"administrator edit"}');
  });

  it('keeps unsupported future sections unimplemented', () => {
    expect(getSectionDefinition('cloud-solutions', 'hero')?.implemented).toBe(false);
    expect(getSectionDefinition('it-infrastructure', 'hero')?.implemented).toBe(false);
  });
});
