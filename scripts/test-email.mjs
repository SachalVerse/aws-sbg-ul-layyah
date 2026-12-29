import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

try {
  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: '[AWS SBG] Test Email from Neon Migration',
    text: 'This is a test email sent from the new nodemailer-based email service.',
  });
  console.log('✅ Email sent successfully!');
  console.log('Message ID:', info.messageId);
} catch (e) {
  console.error('❌ Email failed:', e.message);
}
process.exit(0);
