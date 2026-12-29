import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const sql = neon(process.env.DATABASE_URL);

async function test(name, fn) {
  try {
    const result = await fn();
    console.log(`✅ ${name}:`, JSON.stringify(result).slice(0, 200));
  } catch (e) {
    console.error(`❌ ${name}:`, e.message?.slice(0, 200) || e);
  }
}

console.log('\n=== API Logic Tests ===\n');

// Test 1: Events list
await test('GET /api/events/list', async () => {
  const rows = await sql.query('SELECT * FROM events ORDER BY created_at DESC');
  return { success: true, count: rows.length, events: rows };
});

// Test 2: Profile
await test('GET /api/profile?userId=student-1', async () => {
  const rows = await sql.query('SELECT * FROM users WHERE id = $1', ['student-1']);
  return { success: true, profile: rows[0] || null };
});

// Test 3: Hero slides
await test('GET /api/admin/hero', async () => {
  const rows = await sql.query('SELECT * FROM hero_slides ORDER BY slide_order ASC');
  return { success: true, slides: rows };
});

// Test 4: Student list
await test('GET /api/admin/students', async () => {
  const rows = await sql.query("SELECT id, name, email, dept, year, university FROM users WHERE role = 'student' ORDER BY name");
  return { success: true, count: rows.length, students: rows };
});

// Test 5: News list
await test('GET /api/admin/news', async () => {
  const rows = await sql.query('SELECT * FROM news ORDER BY created_at DESC');
  return { success: true, news: rows };
});

// Test 6: Contact insert
await test('POST /api/contact (SQL part only)', async () => {
  await sql.query('INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)', ['Test', 't@t.com', 'Test Subject', 'Test message body']);
  return { success: true, message: 'Message received.' };
});

// Test 7: RSVP
await test('POST /api/events/rsvp', async () => {
  await sql.query('INSERT INTO rsvps (event_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', ['event-1', 'student-1']);
  return { success: true, message: 'RSVP recorded' };
});

// Test 8: Attendance
await test('GET /api/events/attendance?userId=student-1', async () => {
  const rows = await sql.query('SELECT * FROM rsvps WHERE user_id = $1', ['student-1']);
  return { success: true, attendance: rows };
});

// Test 9: Check-in
await test('POST /api/admin/events/check-in', async () => {
  const result = await sql.query("UPDATE rsvps SET checked_in = TRUE, checked_in_at = NOW() WHERE event_id = $1 AND user_id = $2 RETURNING *", ['event-1', 'student-1']);
  return { success: !!result.length, message: result.length ? 'Attendance recorded' : 'Not found' };
});

// Test 10: Create news
await test('POST /api/admin/news (SQL part)', async () => {
  const id = 'news-' + Date.now();
  await sql.query('INSERT INTO news (id, title, content, author_id, published) VALUES ($1, $2, $3, $4, $5)', [id, 'Test News', 'Content here', 'admin-1', true]);
  return { success: true, id };
});

// Test 11: Image override
await test('POST /api/admin/images-map (SQL part)', async () => {
  await sql.query("INSERT INTO image_overrides (key, cloudinary_url, updated_by) VALUES ($1, $2, $3) ON CONFLICT (key) DO UPDATE SET cloudinary_url = $2, updated_by = $3", ['hero-bg', 'https://res.cloudinary.com/dhxre39n2/image/upload/v1/test', 'admin-1']);
  return { success: true };
});

// Test 12: Portfolio
await test('POST /api/portfolio/upload (SQL part)', async () => {
  await sql.query('INSERT INTO portfolio_projects (user_id, title, description, image_url, tags, project_url) VALUES ($1, $2, $3, $4, $5, $6)', ['student-1', 'My Project', 'A test project', 'https://res.cloudinary.com/dhxre39n2/image/upload/v1/test', ['aws', 'cloud'], 'https://example.com']);
  return { success: true };
});

// Test 13: Admin notify - fetch students
await test('GET /api/admin/notify (SQL: fetch student emails)', async () => {
  const rows = await sql.query("SELECT email FROM users WHERE role = 'student'");
  return { success: true, emails: rows.map(r => r.email) };
});

// Test 14: Auth - create session + fetch user
await test('Auth: create + validate session', async () => {
  const token = 'test-token-' + Date.now();
  const expiresAt = new Date(Date.now() + 86400000).toISOString();
  await sql.query('INSERT INTO sessions (token, user_id, role, expires_at) VALUES ($1, $2, $3, $4)', [token, 'student-1', 'student', expiresAt]);
  const sess = await sql.query('SELECT * FROM sessions WHERE token = $1', [token]);
  const user = await sql.query('SELECT id, email, name, role FROM users WHERE id = $1', [sess[0].user_id]);
  await sql.query('DELETE FROM sessions WHERE token = $1', [token]);
  return { success: true, user: user[0] };
});

// Test 15: Admin login flow (verify admin)
await test('Auth: admin verification', async () => {
  const rows = await sql.query("SELECT id, email, name, role FROM users WHERE id = $1 AND role = 'admin'", ['admin-1']);
  return { allowed: rows.length > 0, user: rows[0] || null };
});

console.log('\n=== All tests complete ===');
process.exit(0);
