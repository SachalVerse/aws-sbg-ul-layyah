import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireScannerAuth } from '@/src/lib/auth-neon';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireScannerAuth(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    // Check if scanner is restricted by event_scanner_assignments
    const isSuperOrAdmin = auth.role === 'admin' || auth.role === 'superadmin';
    let assignedEventIds: string[] = [];

    if (!isSuperOrAdmin) {
      const assignments = await sql`
        SELECT event_id FROM event_scanner_assignments WHERE user_id = ${auth.userId}
      `;
      assignedEventIds = assignments.map((a: any) => a.event_id);
    }

    const events = await sql`
      SELECT 
        e.id,
        e.id AS "PK",
        e.title AS "Title",
        e.description AS "Description",
        e.date AS "Date",
        e.location AS "Location",
        e.venue AS "Venue",
        e.category AS "Tag",
        e.type,
        e.image_url AS "ImageUrl",
        e.max_attendees AS "MaxAttendees",
        e.status AS "Status",
        COALESCE((
          SELECT COUNT(*)::int
          FROM event_registrations r
          WHERE r.event_id = e.id AND r.approval_status != 'Rejected'
        ), 0) AS total_registered,
        COALESCE((
          SELECT COUNT(*)::int
          FROM event_registrations r
          WHERE r.event_id = e.id AND r.approval_status = 'Approved'
        ), 0) AS approved_count,
        COALESCE((
          SELECT COUNT(DISTINCT att.registration_id)::int
          FROM attendance_records att
          WHERE att.event_id = e.id
        ), 0) AS checked_in_count
      FROM events e
      WHERE e.status != 'Cancelled' AND e.status != 'Draft'
      ORDER BY
        CASE WHEN e.status = 'Registration Open' THEN 0 ELSE 1 END ASC,
        e.created_at DESC,
        e.date ASC
    `;

    // Filter by assigned events if restricted
    const filteredEvents = isSuperOrAdmin || assignedEventIds.length === 0
      ? events
      : events.filter((e: any) => assignedEventIds.includes(e.id));

    const mapped = filteredEvents.map((e: any) => {
      const totalReg = parseInt(String(e.total_registered ?? '0'), 10);
      const approved = parseInt(String(e.approved_count ?? '0'), 10);
      const checkedIn = parseInt(String(e.checked_in_count ?? '0'), 10);
      return {
        id: e.id,
        PK: `EVENT#${e.id}`,
        Title: e.Title,
        Description: e.Description || '',
        Date: e.Date ? new Date(e.Date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Upcoming',
        Location: e.Venue || e.Location || 'University of Layyah',
        Venue: e.Venue || e.Location || 'University of Layyah',
        Tag: e.Tag || e.type || 'WORKSHOP',
        MaxAttendees: e.MaxAttendees || 100,
        Status: e.Status || 'Registration Open',
        status: e.Status || 'Registration Open',
        total_registered: totalReg,
        totalRegistered: totalReg,
        approved_count: approved,
        approvedCount: approved,
        checked_in_count: checkedIn,
        checkedInCount: checkedIn,
        remainingExpected: Math.max(0, totalReg - checkedIn),
      };
    });

    return NextResponse.json({
      success: true,
      events: mapped,
    });
  } catch (error: any) {
    console.error('[Scanner Events Error]', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch assigned events' },
      { status: 500 }
    );
  }
}
