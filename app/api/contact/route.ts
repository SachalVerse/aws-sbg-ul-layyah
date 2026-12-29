import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { sendEmail, contactNotificationHtml } from '@/src/lib/email';

const ADMIN_EMAIL = process.env.EMAIL_USER || 'infosachalsultan@gmail.com';

export async function POST(request: NextRequest) {
  try {
    const { name, email, subject, message } = await request.json();
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }

    // Insert into contact_messages table in Neon
    await sql`
      INSERT INTO contact_messages (name, email, subject, message, read, created_at)
      VALUES (${name}, ${email}, ${subject}, ${message}, FALSE, NOW())
    `;

    try {
      await sendEmail({
        to: [ADMIN_EMAIL],
        subject: `Contact: ${subject}`,
        htmlBody: contactNotificationHtml(name, email, subject, message),
        textBody: `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`,
      });
    } catch (emailErr) {
      console.warn('[Contact Email Warning]', emailErr);
    }

    return NextResponse.json({ success: true, message: 'Message received.' });
  } catch (error: any) {
    console.error('[Contact Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
