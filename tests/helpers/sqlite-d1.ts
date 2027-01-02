import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type Statement = { sql: string; params: unknown[] };

class Prepared {
  private readonly state: Statement;
  constructor(private readonly database: Database.Database, sql: string) { this.state = { sql, params: [] }; }
  private values() { return /\?\d+/.test(this.state.sql) ? Object.fromEntries(this.state.params.map((value, index) => [String(index + 1), value])) : this.state.params; }
  bind(...values: unknown[]) { this.state.params = values; return this; }
  first<T = unknown>(column?: string): Promise<T | null> {
    const row = this.database.prepare(this.state.sql).get(this.values()) as Record<string, unknown> | undefined;
    return Promise.resolve((column ? row?.[column] : row) as T | null);
  }
  all<T = unknown>() {
    return Promise.resolve({ results: this.database.prepare(this.state.sql).all(this.values()) as T[], success: true, meta: {} });
  }
  run() {
    const info = this.database.prepare(this.state.sql).run(this.values());
    return Promise.resolve({ success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid), duration: 0 } }) as Promise<unknown>;
  }
  raw<T = unknown>(): Promise<T[]> { return Promise.resolve(this.database.prepare(this.state.sql).raw().all(this.values()) as T[]); }
  columnNames(): Promise<string[]> { return Promise.resolve(this.database.prepare(this.state.sql).columns().map((column: { name: string }) => column.name)); }
}

export function createSqliteD1() {
  const database = new Database(':memory:');
  let batchLock = Promise.resolve();
  database.pragma('foreign_keys = ON');
  const migrationPath = fileURLToPath(new URL('../../migrations/0001_initial.sql', import.meta.url));
  const casMigrationPath = fileURLToPath(new URL('../../migrations/0002_admin_cas.sql', import.meta.url));
  const task05MigrationPath = fileURLToPath(new URL('../../migrations/0003_task05.sql', import.meta.url));
  const phase02MigrationPath = fileURLToPath(new URL('../../migrations/0004_phase02_seo_cms.sql', import.meta.url));
  const educationMigrationPath = fileURLToPath(new URL('../../migrations/0005_education.sql', import.meta.url));
  const seedPath = fileURLToPath(new URL('../fixtures/content.sql', import.meta.url));
  database.exec(readFileSync(migrationPath, 'utf8'));
  database.exec(readFileSync(casMigrationPath, 'utf8'));
  database.exec(readFileSync(task05MigrationPath, 'utf8'));
  database.exec(readFileSync(phase02MigrationPath, 'utf8'));
  database.exec(readFileSync(educationMigrationPath, 'utf8'));
  database.exec(readFileSync(seedPath, 'utf8'));
  const adapter = {
    prepare(sql: string) { return new Prepared(database, sql); },
    batch(statements: D1PreparedStatement[]) {
      const run = batchLock.then(async () => {
        const results: D1Result[] = [];
        database.exec('BEGIN');
        try {
          for (const statement of statements) {
            const sqlText = ((statement as unknown as { state?: { sql?: string } }).state?.sql ?? '').trim().toUpperCase();
            results.push((sqlText.startsWith('SELECT') ? await statement.all() : await statement.run()) as D1Result);
          }
          database.exec('COMMIT');
        } catch (error) {
          database.exec('ROLLBACK');
          throw error;
        }
        return results;
      });
      batchLock = run.then(() => undefined, () => undefined);
      return run;
    },
    async exec(query: string) { database.exec(query); return { count: 0, duration: 0 }; },
    async dump() { return new ArrayBuffer(0); },
  } as unknown as D1Database;
  return { database, adapter };
}
