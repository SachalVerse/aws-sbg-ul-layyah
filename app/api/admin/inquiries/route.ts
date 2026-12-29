import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const inquiries = await sql`
      SELECT id, name, email, subject, message, read, created_at
      FROM contact_messages
      ORDER BY created_at DESC
      LIMIT 150
    `;

    const unreadCount = inquiries.filter((i: any) => !i.read).length;

    return NextResponse.json({
      success: true,
      unreadCount,
      inquiries,
    });
  } catch (error: any) {
    console.error('[Admin Inquiries GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error loading inquiries' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id, read, markAllRead } = await request.json();

    if (markAllRead) {
      await sql`UPDATE contact_messages SET read = TRUE WHERE read = FALSE`;
      return NextResponse.json({ success: true, message: 'All inquiries marked as read.' });
    }

    if (!id) {
      return NextResponse.json({ error: 'Inquiry ID is required' }, { status: 400 });
    }

    await sql`
      UPDATE contact_messages
      SET read = ${Boolean(read)}
      WHERE id = ${Number(id)}
    `;

    return NextResponse.json({ success: true, message: 'Inquiry status updated.' });
  } catch (error: any) {
    console.error('[Admin Inquiries PATCH Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error updating inquiry' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Inquiry ID is required' }, { status: 400 });
    }

    await sql`DELETE FROM contact_messages WHERE id = ${Number(id)}`;
    return NextResponse.json({ success: true, message: 'Inquiry deleted.' });
  } catch (error: any) {
    console.error('[Admin Inquiries DELETE Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error deleting inquiry' },
      { status: 500 }
    );
  }
}
