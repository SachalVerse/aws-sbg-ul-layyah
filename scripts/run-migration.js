const https = require('https');
const { neon, neonConfig } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

neonConfig.fetchFunction = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    const parsed = typeof url === 'string' ? new URL(url) : url;
    const req = https.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: options.method || 'GET',
        headers: options.headers || {},
        family: 4,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const bodyText = Buffer.concat(chunks).toString('utf-8');
          resolve({
            ok: (res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300,
            status: res.statusCode,
            statusText: res.statusMessage,
            headers: new Headers(res.headers),
            text: async () => bodyText,
            json: async () => JSON.parse(bodyText),
          });
        });
      }
    );
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
};

const sql = neon(process.env.DATABASE_URL);

async function run() {
  console.log('--- Executing Database Schema Migration on Neon ---');

  // 1. Extend events table
  console.log('1. Altering events table...');
  await sql`
    ALTER TABLE events
    ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'WORKSHOP',
    ADD COLUMN IF NOT EXISTS start_time TEXT,
    ADD COLUMN IF NOT EXISTS end_time TEXT,
    ADD COLUMN IF NOT EXISTS venue TEXT,
    ADD COLUMN IF NOT EXISTS registration_start TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS registration_end TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Published',
    ADD COLUMN IF NOT EXISTS instructions TEXT;
  `;

  // 2. Create event_registrations table
  console.log('2. Creating event_registrations table...');
  await sql`
    CREATE TABLE IF NOT EXISTS event_registrations (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      university TEXT NOT NULL DEFAULT 'University of Layyah',
      department TEXT,
      degree_program TEXT,
      semester TEXT,
      student_id TEXT,
      github TEXT,
      linkedin TEXT,
      technical_interests TEXT,
      aws_experience TEXT,
      is_guest BOOLEAN DEFAULT FALSE,
      email_verified BOOLEAN DEFAULT FALSE,
      approval_status TEXT NOT NULL DEFAULT 'Pending',
      approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      approved_at TIMESTAMPTZ,
      rejection_reason TEXT,
      ticket_issued BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(event_id, email)
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_reg_event ON event_registrations(event_id);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_reg_email ON event_registrations(email);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_reg_status ON event_registrations(event_id, approval_status);`;

  // 3. Create event_tickets table
  console.log('3. Creating event_tickets table...');
  await sql`
    CREATE TABLE IF NOT EXISTS event_tickets (
      id TEXT PRIMARY KEY,
      registration_id TEXT NOT NULL REFERENCES event_registrations(id) ON DELETE CASCADE,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      ticket_token TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      pdf_url TEXT,
      email_sent BOOLEAN DEFAULT FALSE,
      email_sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(registration_id)
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_ticket_token ON event_tickets(ticket_token);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ticket_event ON event_tickets(event_id);`;

  // 4. Create attendance_records table
  console.log('4. Creating attendance_records table...');
  await sql`
    CREATE TABLE IF NOT EXISTS attendance_records (
      id SERIAL PRIMARY KEY,
      transaction_uuid TEXT UNIQUE NOT NULL,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      registration_id TEXT NOT NULL REFERENCES event_registrations(id) ON DELETE CASCADE,
      ticket_token TEXT,
      scanner_user_id TEXT,
      scanner_device_id TEXT,
      scanned_at TIMESTAMPTZ NOT NULL,
      synced_at TIMESTAMPTZ DEFAULT NOW(),
      is_conflict BOOLEAN DEFAULT FALSE,
      conflict_notes TEXT,
      is_manual BOOLEAN DEFAULT FALSE,
      manual_admin_id TEXT,
      manual_reason TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(event_id, registration_id)
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_att_event ON attendance_records(event_id);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_att_reg ON attendance_records(registration_id);`;

  // 5. Create email_verifications table for OTP
  console.log('5. Creating email_verifications table...');
  await sql`
    CREATE TABLE IF NOT EXISTS email_verifications (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'registration',
      event_id TEXT,
      attempts INTEGER DEFAULT 0,
      expires_at TIMESTAMPTZ NOT NULL,
      verified BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_otp_email ON email_verifications(email, purpose);`;

  // 6. Create event_scanner_assignments table
  console.log('6. Creating event_scanner_assignments table...');
  await sql`
    CREATE TABLE IF NOT EXISTS event_scanner_assignments (
      id SERIAL PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assigned_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(event_id, user_id)
    );
  `;

  // 7. Create audit_logs table
  console.log('7. Creating audit_logs table...');
  await sql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      action TEXT NOT NULL,
      actor_id TEXT,
      target_type TEXT,
      target_id TEXT,
      details JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);`;
  await sql`CREATE INDEX IF NOT EXISTS idx_audit_target ON audit_logs(target_type, target_id);`;

  // 8. Scanner volunteer account
  console.log('8. Ensuring scanner account exists in users table...');
  const existingScanner = await sql`SELECT id FROM users WHERE email = 'scanner@layyah.aws.sbg'`;
  if (existingScanner.length === 0) {
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('Scanner@123', 10);
    await sql`
      INSERT INTO users (id, email, name, role, password_hash, dept, university)
      VALUES (
        'scanner-volunteer-1',
        'scanner@layyah.aws.sbg',
        'Lead Scanner Volunteer',
        'scanner',
        ${hash},
        'Event Operations',
        'University of Layyah'
      );
    `;
    console.log('Created scanner account: scanner@layyah.aws.sbg / Scanner@123');
  }

  // 9. Backfill any existing rsvps into event_registrations
  console.log('9. Preserving existing rsvps into event_registrations...');
  const existingRsvps = await sql`
    SELECT r.id, r.event_id, r.user_id, r.full_name, r.checked_in, r.checked_in_at, r.created_at, u.email, u.name, u.dept, u.year, u.university
    FROM rsvps r
    LEFT JOIN users u ON r.user_id = u.id
  `;

  for (const r of existingRsvps) {
    if (!r.email) continue;
    const regId = 'REG-' + r.event_id + '-' + r.user_id;
    await sql`
      INSERT INTO event_registrations (
        id, event_id, user_id, full_name, email, university, department, semester,
        email_verified, approval_status, approved_at, ticket_issued, created_at
      )
      VALUES (
        ${regId}, ${r.event_id}, ${r.user_id}, ${r.full_name || r.name || 'Student'}, ${r.email},
        ${r.university || 'University of Layyah'}, ${r.dept || 'CS'}, ${r.year || '1st Year'},
        TRUE, 'Approved', ${r.created_at || new Date()}, TRUE, ${r.created_at || new Date()}
      )
      ON CONFLICT (event_id, email) DO NOTHING;
    `;

    const ticketToken = 'SBG_TKT_' + Buffer.from(regId).toString('hex').slice(0, 16);
    await sql`
      INSERT INTO event_tickets (id, registration_id, event_id, ticket_token, status)
      VALUES (${'TKT-' + regId}, ${regId}, ${r.event_id}, ${ticketToken}, 'Active')
      ON CONFLICT (registration_id) DO NOTHING;
    `;

    if (r.checked_in) {
      await sql`
        INSERT INTO attendance_records (
          transaction_uuid, event_id, registration_id, ticket_token, scanner_user_id,
          scanned_at, is_manual
        )
        VALUES (
          ${'LEGACY-' + regId}, ${r.event_id}, ${regId}, ${ticketToken}, 'admin-1',
          ${r.checked_in_at || new Date()}, TRUE
        )
        ON CONFLICT (event_id, registration_id) DO NOTHING;
      `;
    }
  }

  console.log('>>> ALL MIGRATIONS COMPLETED SUCCESSFULLY! <<<');
}

run().catch((err) => {
  console.error('Migration error:', err);
  process.exit(1);
});
