// Usage: $env:DATABASE_URL="postgresql://..."; node scripts/rds-setup.mjs
import fs from 'node:fs';
import pg from 'pg';
import bcrypt from 'bcryptjs';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const schema = fs.readFileSync(new URL('./aws-rds-schema.sql', import.meta.url), 'utf8');
await pool.query(schema);
console.log('Schema applied');

const adminHash = await bcrypt.hash('admin123', 10);
await pool.query(
  `INSERT INTO users (id, email, name, role, password_hash, university)
   VALUES ('admin-1', 'infosachalsultan@gmail.com', 'Sachal Sultan', 'superadmin', $1, 'University of Layyah')
   ON CONFLICT (id) DO UPDATE SET role = 'superadmin', password_hash = EXCLUDED.password_hash`,
  [adminHash]
);
const scannerHash = await bcrypt.hash('Scanner@123', 10);
await pool.query(
  `INSERT INTO users (id, email, name, role, password_hash, dept, university)
   VALUES ('scanner-volunteer-1', 'scanner@layyah.aws.sbg', 'Lead Scanner Volunteer', 'scanner', $1, 'Event Operations', 'University of Layyah')
   ON CONFLICT (id) DO NOTHING`,
  [scannerHash]
);

const events = [
  ['event-aws-cloud-101', 'AWS Cloud Practitioner Bootcamp', 'Hands-on introduction to AWS core services: EC2, S3, IAM and Lambda.', "NOW() + INTERVAL '14 days'", 'Registration Open'],
  ['event-serverless-day', 'Serverless Builders Day', 'Build and deploy a serverless app with Lambda, API Gateway and DynamoDB.', "NOW() + INTERVAL '30 days'", 'Registration Open'],
  ['event-community-launch', 'AWS SBG Layyah Launch Ceremony', 'Official launch of the AWS Student Builder Group at University of Layyah.', "NOW() - INTERVAL '30 days'", 'Completed'],
];
for (const [id, title, desc, dateExpr, status] of events) {
  await pool.query(
    `INSERT INTO events (id, title, description, date, venue, location, category, type, max_attendees, status, created_by)
     VALUES ($1, $2, $3, ${dateExpr}, 'University of Layyah', 'University of Layyah', 'WORKSHOP', 'WORKSHOP', 100, $4, 'admin-1')
     ON CONFLICT (id) DO NOTHING`,
    [id, title, desc, status]
  );
}

const counts = await pool.query(`SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM events) AS events,
  (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public') AS tables`);
console.log('Seeded:', counts.rows[0]);
await pool.end();
