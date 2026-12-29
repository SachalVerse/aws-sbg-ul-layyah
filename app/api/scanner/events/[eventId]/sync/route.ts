import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireScannerAuth } from '@/src/lib/auth-neon';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const auth = await requireScannerAuth(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    const { eventId } = await params;

    const eventRows = await sql`
      SELECT id, title, description, date, venue, location, category, max_attendees, status
      FROM events WHERE id = ${eventId}
    `;

    if (eventRows.length === 0) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventRows[0];

    const attendees = await sql`
      SELECT DISTINCT ON (r.id)
        r.id AS "registrationId",
        r.id AS "id",
        COALESCE(r.user_id, r.id) AS "userId",
        r.full_name AS "studentName",
        r.email AS "email",
        COALESCE(r.university, 'University of Layyah') AS "university",
        COALESCE(r.department, 'Computer Science') AS "department",
        COALESCE(r.semester, '1st Year') AS "semester",
        r.student_id AS "studentRollNo",
        r.approval_status AS "approvalStatus",
        t.ticket_token AS "ticketToken",
        COALESCE(t.status, r.approval_status) AS "ticketStatus",
        CASE WHEN att.id IS NOT NULL THEN TRUE ELSE FALSE END AS "checkedIn",
        att.scanned_at AS "checkedInAt"
      FROM event_registrations r
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
      WHERE r.event_id = ${eventId} AND r.approval_status != 'Rejected'
      ORDER BY r.id, att.scanned_at DESC NULLS LAST
    `;

    return NextResponse.json({
      success: true,
      event: {
        id: event.id,
        title: event.title,
        description: event.description,
        date: event.date,
        venue: event.venue || event.location || 'University of Layyah',
        category: event.category,
        maxAttendees: event.max_attendees,
        status: event.status,
      },
      attendees,
      syncTimestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[Scanner Event Sync GET Error]', error);
    return NextResponse.json({ error: error.message || 'Sync failed' }, { status: 500 });
  }
}
