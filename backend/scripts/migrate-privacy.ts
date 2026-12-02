import { Client } from 'pg';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { backendRoot, getDatabaseConfig } from '../database.config';

async function migrate() {
  const client = new Client({ ...getDatabaseConfig(), connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '5s'");
    await client.query(readFileSync(join(backendRoot, 'migrations/010-privacy-requests.sql'), 'utf8'));
    await client.query('COMMIT');
    console.log('Privacy request inbox ready. Existing application data unchanged.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { await client.end(); }
}
migrate().catch(() => { console.error('Privacy inbox migration failed.'); process.exitCode = 1; });
