import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const sql = neon(process.env.DATABASE_URL);

async function run() {
  // Add password_hash column
  await sql.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT NULL');
  console.log('✅ Added password_hash column');

  // Add reset_token and reset_token_expires_at columns
  await sql.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT DEFAULT NULL');
  console.log('✅ Added reset_token column');

  await sql.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMPTZ DEFAULT NULL');
  console.log('✅ Added reset_token_expires_at column');

  console.log('Migration complete.');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
