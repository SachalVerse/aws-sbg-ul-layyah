import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import { sendBulkEmail } from '@/src/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, Subject, Message } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    if (!Subject || !Message) {
      return NextResponse.json({ error: 'Missing required fields: Subject, Message' }, { status: 400 });
    }

    // Query active student emails from Neon
    const rows = await sql`
      SELECT DISTINCT email FROM users WHERE role = 'student' AND email LIKE '%@%'
    `;
    const emails = rows.map((r: any) => r.email);

    if (emails.length === 0) {
      return NextResponse.json({ error: 'No valid student emails found' }, { status: 404 });
    }

    const htmlBody = `
      <h2 style="color:#13132B;margin-top:0">${Subject}</h2>
      <div style="font-size:14px;line-height:1.6;color:#333;margin:16px 0">
        ${Message.replace(/\n/g, '<br>')}
      </div>
      <p style="font-size:12px;color:#777;border-top:1px solid #ddd;padding-top:12px;margin-top:24px">
        This announcement was sent to all registered AWS Student Builder Group members.
      </p>
    `;

    await sendBulkEmail({
      to: [process.env.EMAIL_USER || 'infosachalsultan@gmail.com'],
      bcc: emails,
      subject: Subject,
      htmlBody,
      textBody: Message,
    });

    return NextResponse.json({
      success: true,
      message: `Notification sent to ${emails.length} recipients.`,
      recipientCount: emails.length,
    });
  } catch (error: any) {
    console.error('[Admin Notify Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
