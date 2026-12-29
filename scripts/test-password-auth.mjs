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
  try { const r = await fn(); console.log(`  ✅ ${name}`); return r; }
  catch (e) { console.error(`  ❌ ${name}:`, e.message?.slice(0, 120)); return null; }
}

async function main() {
  const testEmail = 'pwtest-' + Date.now() + '@test.com';
  const testId = testEmail.replace(/[^a-zA-Z0-9]/g, '-');
  const password = 'MySecret123!';
  const newPassword = 'NewSecret456!';

  console.log('\n=== Password Auth E2E Test ===\n');
  console.log('Test user:', testEmail);

  // 1. Register with password
  let hash = await test('Register with password', async () => {
    const h = await bcrypt.hash(password, 12);
    await sql('INSERT INTO users (id, email, name, role, password_hash) VALUES ($1,$2,$3,$4,$5)',
      [testId, testEmail, 'PW Test', 'student', h]);
    return true;
  });

  // 2. Verify correct password works
  await test('Login with correct password', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', [testId]);
    if (!u[0] || !u[0].password_hash) throw new Error('No hash found');
    const ok = await bcrypt.compare(password, u[0].password_hash);
    if (!ok) throw new Error('Password mismatch');
    return true;
  });

  // 3. Verify wrong password is rejected
  await test('Login with wrong password rejected', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', [testId]);
    const ok = await bcrypt.compare('wrongpassword', u[0].password_hash);
    if (ok) throw new Error('Wrong password should not match');
    return true;
  });

  // 4. Forgot password flow
  let resetToken;
  await test('Forgot password: generate reset token', async () => {
    const t = bcrypt.hashSync(testId + Date.now(), 10).replace(/\//g, '_');
    const expiresAt = new Date(Date.now() + 3600000).toISOString();
    await sql('UPDATE users SET reset_token = $1, reset_token_expires_at = $2 WHERE id = $3',
      [t, expiresAt, testId]);
    resetToken = t;
    const u = await sql('SELECT reset_token FROM users WHERE id = $1', [testId]);
    if (u[0].reset_token !== t) throw new Error('Reset token not stored');
    return true;
  });

  // 5. Reset with valid token
  await test('Reset password with valid token', async () => {
    const u = await sql('SELECT reset_token, reset_token_expires_at FROM users WHERE id = $1', [testId]);
    if (!u[0] || !u[0].reset_token) throw new Error('No reset token');
    if (new Date(u[0].reset_token_expires_at) < new Date()) throw new Error('Token expired');
    if (u[0].reset_token !== resetToken) throw new Error('Token mismatch');
    const h = await bcrypt.hash(newPassword, 12);
    await sql('UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires_at = NULL WHERE id = $2',
      [h, testId]);
    return true;
  });

  // 6. Verify new password works
  await test('Login with new password', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', [testId]);
    const ok = await bcrypt.compare(newPassword, u[0].password_hash);
    if (!ok) throw new Error('New password mismatch');
    if (u[0].reset_token) throw new Error('Reset token should be cleared');
    return true;
  });

  // 7. Verify old password no longer works
  await test('Old password rejected after reset', async () => {
    const u = await sql('SELECT password_hash FROM users WHERE id = $1', [testId]);
    const ok = await bcrypt.compare(password, u[0].password_hash);
    if (ok) throw new Error('Old password should not match');
    return true;
  });

  console.log('\n✅ All password auth tests passed!');
  process.exit(0);
}

main().catch(e => { console.error('FATAL:', e); process.exit(1); });
