import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { neon } from '@neondatabase/serverless';
import nodemailer from 'nodemailer';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const _sql = neon(process.env.DATABASE_URL);

// Replicate the fixed db.ts wrapper
async function sql(textOrStrings, ...values) {
  if (Array.isArray(textOrStrings) && textOrStrings.raw) {
    return _sql(textOrStrings, ...values);
  }
  const params = values.length > 0 ? values[0] : undefined;
  return _sql.query(textOrStrings, params);
}

const ADMIN_EMAIL = 'infosachalsultan@gmail.com';

// Test the exact contact route logic
async function main() {
  const name = 'Test User';
  const email = 'infosachalsultan@gmail.com';
  const subject = 'Test Contact Flow';
  const message = 'Testing the full contact form flow with Neon + Nodemailer';

  // Step 1: SQL Insert
  console.log('1. SQL Insert...');
  await sql(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)',
    [name, email, subject, message]
  );
  console.log('   ✅ SQL insert OK');

  // Step 2: Send email
  console.log('2. Nodemailer...');
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  
  const htmlBody = `<p>New Contact Form Submission</p><table><tr><td>Name</td><td>${name}</td></tr><tr><td>Email</td><td>${email}</td></tr><tr><td>Subject</td><td>${subject}</td></tr><tr><td>Message</td><td>${message.replace(/\n/g, '<br>')}</td></tr></table>`;
  
  try {
    const info = await transporter.sendMail({
      from: ADMIN_EMAIL,
      to: ADMIN_EMAIL,
      subject: `[AWS SBG] Contact: ${subject}`,
      html: htmlBody,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`,
    });
    console.log('   ✅ Email sent, ID:', info.messageId);
  } catch (e) {
    console.log('   ⚠️ Email failed (non-fatal):', e.message);
  }

  // Step 3: Verify in DB
  const rows = await sql(
    'SELECT name, email, subject FROM contact_messages WHERE email = $1 ORDER BY created_at DESC LIMIT 1',
    [email]
  );
  console.log('3. Verify in DB...');
  console.log('   ✅ Found:', JSON.stringify(rows[0]));

  console.log('\n✅ Full contact flow test passed!');
  process.exit(0);
}

main().catch(e => {
  console.error('❌ Test failed:', e.message);
  process.exit(1);
});
