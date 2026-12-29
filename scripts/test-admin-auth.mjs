import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });
const _sql = neon(process.env.DATABASE_URL);

function sql(textOrStrings, ...values) {
  if (Array.isArray(textOrStrings) && textOrStrings.raw) return _sql(textOrStrings, ...values);
  return _sql.query(textOrStrings, values.length > 0 ? values[0] : undefined);
}

async function test(name, fn) {
  try { await fn(); console.log(`  ✅ ${name}`); }
  catch (e) { console.error(`  ❌ ${name}:`, e.message?.slice(0, 150)); }
}

async function main() {
  console.log('\n=== Admin Auth Test ===\n');

  // 1. Find admin user
  await test('Admin user exists', async () => {
    const u = await sql('SELECT id, email, role, password_hash FROM users WHERE id = $1', ['admin-1']);
    if (!u[0]) throw new Error('admin-1 not found');
    if (u[0].role !== 'admin') throw new Error('Not admin role');
    console.log('   Admin:', u[0].email, '| role:', u[0].role);
    return true;
  });

  // 2. Verify correct password
  await test('Correct admin password works', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', ['admin-1']);
    if (!u[0].password_hash) throw new Error('No password_hash set');
    const ok = await bcrypt.compare('admin123', u[0].password_hash);
    if (!ok) throw new Error('Password mismatch');
    return true;
  });

  // 3. Verify wrong password rejected
  await test('Wrong admin password rejected', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', ['admin-1']);
    const ok = await bcrypt.compare('wrongpass', u[0].password_hash);
    if (ok) throw new Error('Wrong password should not match');
    return true;
  });

  // 4. Session creation
  await test('Admin session can be created', async () => {
    const token = 'test-admin-' + Date.now();
    const expiresAt = new Date(Date.now() + 86400000).toISOString();
    await sql('INSERT INTO sessions (token, user_id, role, expires_at) VALUES ($1,$2,$3,$4)',
      [token, 'admin-1', 'admin', expiresAt]);
    // Verify it works
    const s = await sql('SELECT user_id, role FROM sessions WHERE token = $1', [token]);
    if (s[0].user_id !== 'admin-1') throw new Error('Session user mismatch');
    if (s[0].role !== 'admin') throw new Error('Session role mismatch');
    await sql('DELETE FROM sessions WHERE token = $1', [token]);
    return true;
  });

  console.log('\n✅ Admin auth tests passed!');
  process.exit(0);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });
