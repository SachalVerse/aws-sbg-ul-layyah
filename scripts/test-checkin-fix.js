require('dotenv').config({ path: '.env.local' });
const { neon } = require('@neondatabase/serverless');
const sql = neon(process.env.DATABASE_URL);

async function testQuery() {
  const eventId = 'event-1';
  const queryToken = 'TKT-1-15D6F2';

  const regRows = await sql`
    SELECT 
      r.id, r.event_id, r.user_id, r.full_name, r.email, r.university, r.department, r.semester, r.approval_status,
      t.id AS ticket_id, t.ticket_token, t.status AS ticket_status,
      att.id AS attendance_id, att.scanned_at AS checked_in_at
    FROM event_registrations r
    LEFT JOIN event_tickets t ON t.registration_id = r.id
    LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
    WHERE (r.event_id = ${eventId} OR ${eventId} = '')
      AND (
        t.ticket_token = ${queryToken}
        OR r.id = ${queryToken}
        OR r.user_id = ${queryToken}
        OR r.email = ${queryToken}
        OR r.student_id = ${queryToken}
      )
    LIMIT 1
  `;

  console.log('Query result for TKT-1-15D6F2:');
  console.log(regRows);
  process.exit(0);
}

testQuery().catch(e => { console.error(e); process.exit(1); });
