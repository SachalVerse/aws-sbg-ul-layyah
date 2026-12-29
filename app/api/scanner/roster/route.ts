import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireScannerAuth } from '@/src/lib/auth-neon';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireScannerAuth(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    const eventId = request.nextUrl.searchParams.get('eventId');
    if (!eventId) {
      return NextResponse.json({ error: 'eventId required' }, { status: 400 });
    }

    const rows = await sql`
      SELECT DISTINCT ON (r.id)
        r.id AS "registrationId",
        r.id AS "id",
        COALESCE(r.user_id, r.id) AS "UserID",
        r.full_name AS "FullName",
        r.full_name AS "studentName",
        r.email AS "Email",
        COALESCE(r.department, 'Computer Science') AS "Department",
        COALESCE(r.semester, '1st Year') AS "YearOfStudy",
        COALESCE(r.university, 'University of Layyah') AS "University",
        r.student_id AS "StudentId",
        r.approval_status AS "Status",
        t.ticket_token AS "ticketToken",
        COALESCE(t.status, r.approval_status) AS "ticketStatus",
        CASE WHEN att.id IS NOT NULL THEN TRUE ELSE FALSE END AS "CheckedIn",
        att.scanned_at AS "CheckedInAt"
      FROM event_registrations r
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
      WHERE r.event_id = ${eventId} AND r.approval_status != 'Rejected'
      ORDER BY r.id, att.scanned_at DESC NULLS LAST
    `;

    return NextResponse.json({
      success: true,
      students: rows,
      attendees: rows,
    });
  } catch (error: any) {
    console.error('[Scanner Roster Error]', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to download roster' },
      { status: 500 }
    );
  }
}
