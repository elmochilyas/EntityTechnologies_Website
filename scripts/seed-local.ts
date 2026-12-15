import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const databaseId = '11111111-1111-4111-8111-111111111111';
const persistTo = resolve('.cloudflare/state');
const commonArgs = ['--local', '--persist-to', persistTo];
const cfCommand = process.execPath;
const cfEntry = resolve('node_modules/cf/bin/cf');
const cfOptions = { stdio: 'inherit' as const };

execFileSync(cfCommand, [cfEntry, 'd1', 'migrations', 'apply', databaseId, ...commonArgs, '--dir', 'migrations'], cfOptions);
const sql = readFileSync(resolve('scripts/seed-local.sql'), 'utf8');
execFileSync(cfCommand, [cfEntry, 'd1', 'raw', databaseId, ...commonArgs, '--sql', sql], { ...cfOptions, maxBuffer: 1024 * 1024 });
