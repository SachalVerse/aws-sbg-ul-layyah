import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { neon } from '@neondatabase/serverless';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const sql = neon(process.env.DATABASE_URL);

// Run each CREATE TABLE individually (Neon HTTP doesn't support multiple statements)
const schema = readFileSync(resolve(__dirname, '../src/lib/schema.sql'), 'utf-8');
const statements = schema.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--'));
for (const stmt of statements) {
  try {
    await sql.query(stmt);
    console.log('OK:', stmt.slice(0, 50).replace(/\n/g, ' '));
  } catch (e) {
    if (e.message && e.message.includes('already exists')) {
      console.log('SKIP:', stmt.slice(0, 40));
    } else {
      console.error('ERR:', e.message);
    }
  }
}
console.log('Schema applied.');

// Fresh connection for DML
const sql2 = neon(process.env.DATABASE_URL);

try {
  await sql2.query(
    "INSERT INTO users (id, email, name, role) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING",
    ['admin-1', 'infosachalsultan@gmail.com', 'Admin', 'admin']
  );
  console.log('Admin user seeded.');
} catch (e) { console.error('Admin seed error:', e.message); }

try {
  await sql2.query(
    "INSERT INTO users (id, email, name, role, dept, year, university) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING",
    ['student-1', 'student@test.com', 'Test Student', 'student', 'CS', '2nd', 'University of Layyah']
  );
  console.log('Student user seeded.');
} catch (e) { console.error('Student seed error:', e.message); }

try {
  await sql2.query(
    "INSERT INTO hero_slides (image_url, title, description, slide_order) VALUES ($1, $2, $3, $4)",
    ['https://res.cloudinary.com/dhxre39n2/image/upload/v1/aws-sbg/hero1', 'Welcome to AWS SBG', 'Build your cloud skills', 1]
  );
  console.log('Hero slide seeded.');
} catch (e) { console.error('Hero seed error:', e.message); }

// Seed an event for testing
try {
  await sql2.query(
    "INSERT INTO events (id, title, description, date, location, type, max_attendees) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING",
    ['event-1', 'Cloud Workshop', 'Intro to AWS', '2026-07-15T10:00:00Z', 'Layyah Campus', 'workshop', 50]
  );
  console.log('Event seeded.');
} catch (e) { console.error('Event seed error:', e.message); }

try {
  // Verify data
  const users = await sql2.query('SELECT id, email, role FROM users');
  console.log('Users:', JSON.stringify(users));
  const slides = await sql2.query('SELECT id, title FROM hero_slides');
  console.log('Hero slides:', JSON.stringify(slides));
} catch (e) { console.error('Verify error:', e.message); }

console.log('Done.');
process.exit(0);
