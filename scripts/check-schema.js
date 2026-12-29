require('dotenv').config({ path: '.env.local' });
const { neon } = require('@neondatabase/serverless');
const sql = neon(process.env.DATABASE_URL);

async function check() {
  const tCols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'event_tickets'`;
  console.log('event_tickets:', tCols.map(c => c.column_name));

  const rCols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'event_registrations'`;
  console.log('event_registrations:', rCols.map(c => c.column_name));

  const aCols = await sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'attendance_records'`;
  console.log('attendance_records:', aCols.map(c => c.column_name));

  process.exit(0);
}

check().catch(e => { console.error(e); process.exit(1); });
