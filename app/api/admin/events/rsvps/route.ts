import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function GET(request: NextRequest) {
  try {
    const adminAuth = await requireAdminFromCookies();
    const authHeader = request.headers.get('authorization');
    let isAllowed = adminAuth.allowed;

    if (!isAllowed && authHeader?.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '').trim();
      const sessionResult = await sql(
        'SELECT user_id, role, expires_at FROM sessions WHERE token = $1',
        [token]
      );
      if (sessionResult.length > 0 && new Date(sessionResult[0].expires_at) > new Date()) {
        isAllowed = true;
      }
    }

    if (!isAllowed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const eventId = request.nextUrl.searchParams.get('eventId');
    if (!eventId) {
      return NextResponse.json({ error: 'eventId is required' }, { status: 400 });
    }

    // Query event_registrations + legacy RSVPs joined with users
    const rows = await sql(
      `SELECT 
        er.id as rsvp_id,
        er.event_id as "EventID",
        COALESCE(er.user_id, er.id) as "UserID",
        er.full_name as "FullName",
        er.email as "Email",
        COALESCE(er.department, '') as "Department",
        COALESCE(er.semester, '') as "YearOfStudy",
        er.university as "University",
        NULL as "AvatarUrl",
        er.approval_status as "Status",
        (er.checked_in_at IS NOT NULL) as "CheckedIn",
        er.checked_in_at as "CheckedInAt",
        er.created_at as "CreatedAt"
      FROM event_registrations er
      WHERE er.event_id = $1
      UNION ALL
      SELECT 
        r.id as rsvp_id,
        r.event_id as "EventID",
        r.user_id as "UserID",
        COALESCE(r.full_name, u.name, 'Student') as "FullName",
        COALESCE(u.email, '') as "Email",
        COALESCE(u.dept, '') as "Department",
        COALESCE(u.year, '') as "YearOfStudy",
        COALESCE(u.university, 'University of Layyah') as "University",
        u.avatar_url as "AvatarUrl",
        r.status as "Status",
        r.checked_in as "CheckedIn",
        r.checked_in_at as "CheckedInAt",
        r.created_at as "CreatedAt"
      FROM rsvps r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.event_id = $1 AND NOT EXISTS (
        SELECT 1 FROM event_registrations er2 WHERE er2.event_id = r.event_id AND (er2.user_id = r.user_id OR er2.email = u.email)
      )
      ORDER BY "CheckedIn" DESC, "CheckedInAt" DESC, "FullName" ASC`,
      [eventId]
    );

    return NextResponse.json({ success: true, rsvps: rows });
  } catch (error: any) {
    console.error('[Event RSVPs Error]', error);
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 });
  }
}

// Support manual Undo Check-in
export async function DELETE(request: NextRequest) {
  try {
    const adminAuth = await requireAdminFromCookies();
    if (!adminAuth.allowed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { EventID, UserID } = await request.json();
    if (!EventID || !UserID) {
      return NextResponse.json({ error: 'EventID and UserID required' }, { status: 400 });
    }

    await sql(
      `UPDATE rsvps 
       SET checked_in = FALSE, checked_in_at = NULL 
       WHERE event_id = $1 AND user_id = $2`,
      [EventID, UserID]
    );

    return NextResponse.json({ success: true, message: 'Check-in reverted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 });
  }
}
