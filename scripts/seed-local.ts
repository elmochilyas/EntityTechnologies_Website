import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildPhase02SqlStatements } from './sync-phase02-content';
import { buildEducationSeedStatements } from './sync-education-content';

const databaseId = '11111111-1111-4111-8111-111111111111';
const persistTo = resolve('.cloudflare/state');
const commonArgs = ['--quiet', '--local', '--persist-to', persistTo];
const cfCommand = process.execPath;
const cfEntry = resolve('node_modules/cf/bin/cf');
const cfOptions = { stdio: 'inherit' as const };

function splitSqlStatements(input: string) {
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

execFileSync(cfCommand, [cfEntry, 'd1', 'migrations', 'apply', databaseId, ...commonArgs, '--dir', 'migrations'], cfOptions);
const sql = readFileSync(resolve('scripts/seed-local.sql'), 'utf8');
const statements = splitSqlStatements(sql.replace(/^\s*--.*$/gm, ''));
for (const statement of statements) {
  execFileSync(cfCommand, [cfEntry, 'd1', 'raw', databaseId, ...commonArgs, '--sql', statement], { stdio: 'ignore', maxBuffer: 1024 * 1024 });
}
const phase02Statements = buildPhase02SqlStatements('2026-12-31T00:00:00.000Z');
for (const statement of phase02Statements) {
  execFileSync(cfCommand, [cfEntry, 'd1', 'raw', databaseId, ...commonArgs, '--sql', statement], { stdio: 'ignore', maxBuffer: 1024 * 1024 });
}
const educationStatements = buildEducationSeedStatements('2027-01-02T00:00:00.000Z');
for (const statement of educationStatements) {
  execFileSync(cfCommand, [cfEntry, 'd1', 'raw', databaseId, ...commonArgs, '--sql', statement], { stdio: 'ignore', maxBuffer: 1024 * 1024 });
}
