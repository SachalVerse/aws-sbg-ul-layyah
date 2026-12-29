import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const cleanUserId = userId.replace('USER#', '');

    // Get user email
    const userRows = await sql`SELECT email FROM users WHERE id = ${cleanUserId}`;
    const userEmail = userRows[0]?.email;

    // Fetch from rsvps + event_registrations + attendance_records
    const rows = await sql`
      SELECT 
        e.id AS event_id,
        e.title AS event_title,
        COALESCE(r.full_name, reg.full_name) AS full_name,
        COALESCE(r.status, reg.approval_status) AS status,
        reg.approval_status,
        reg.ticket_issued,
        t.ticket_token,
        att.scanned_at AS checked_in_at
      FROM events e
      LEFT JOIN rsvps r ON e.id = r.event_id AND r.user_id = ${cleanUserId}
      LEFT JOIN event_registrations reg ON e.id = reg.event_id AND (reg.user_id = ${cleanUserId} OR reg.email = ${userEmail || ''})
      LEFT JOIN event_tickets t ON t.registration_id = reg.id
      LEFT JOIN attendance_records att ON att.registration_id = reg.id AND att.event_id = e.id
      WHERE r.id IS NOT NULL OR reg.id IS NOT NULL
    `;

    const rsvps = rows.map((r: any) => ({
      EventID: r.event_id,
      FullName: r.full_name,
      Status: r.status,
      ApprovalStatus: r.approval_status,
      TicketIssued: r.ticket_issued,
      TicketToken: r.ticket_token,
    }));

    const attended = rows
      .filter((r: any) => Boolean(r.checked_in_at))
      .map((r: any) => ({
        EventID: r.event_id,
        FullName: r.full_name,
        Status: r.status,
        CheckedInAt: r.checked_in_at,
      }));

    return NextResponse.json({ success: true, rsvps, attended });
  } catch (error: any) {
    console.error('[Attendance Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
