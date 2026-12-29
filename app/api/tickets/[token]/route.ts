import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const rawToken = decodeURIComponent(token || '').trim();
    if (!rawToken) {
      return NextResponse.json({ error: 'Ticket token is required' }, { status: 400 });
    }

    let cleanToken = rawToken.replace(/^USER#/i, '').trim();
    // Extract embedded TKT-... or REG-... token if a full URL or caption was passed
    const tokenMatch = cleanToken.match(/\b(TKT-[A-Z0-9-]+|REG-[A-Z0-9-]+|SBG_TKT_[A-Za-z0-9_-]+)\b/i);
    if (tokenMatch) {
      cleanToken = tokenMatch[1].trim();
    }
    const isExplicitUniqueToken = /^(TKT-|REG-|SBG_TKT_)/i.test(cleanToken);
    const eventIdFilter = request.nextUrl.searchParams.get('eventId')?.trim() || '';

    const rows = await sql`
      SELECT DISTINCT ON (r.id)
        t.id AS ticket_id,
        COALESCE(t.ticket_token, r.id) AS ticket_token,
        COALESCE(t.status, r.approval_status) AS ticket_status,
        COALESCE(t.created_at, r.created_at) AS ticket_created_at,
        r.id AS registration_id,
        r.user_id,
        r.full_name,
        r.email,
        r.university,
        r.department,
        r.semester,
        r.student_id,
        r.approval_status,
        e.id AS event_id,
        e.title AS event_title,
        e.description AS event_description,
        e.date AS event_date,
        e.location AS event_location,
        e.venue AS event_venue,
        e.category AS event_category,
        att.scanned_at AS checked_in_at
      FROM event_registrations r
      JOIN events e ON r.event_id = e.id
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = e.id
      WHERE (
        LOWER(COALESCE(t.ticket_token, '')) = LOWER(${cleanToken})
        OR LOWER(r.id) = LOWER(${cleanToken})
        OR LOWER(COALESCE(r.user_id, '')) = LOWER(${cleanToken})
        OR LOWER(r.email) = LOWER(${cleanToken})
        OR LOWER(COALESCE(r.student_id, '')) = LOWER(${cleanToken})
      )
      AND (${isExplicitUniqueToken} = TRUE OR ${eventIdFilter} = '' OR r.event_id = ${eventIdFilter})
      ORDER BY r.id, att.scanned_at DESC NULLS LAST
    `;

    if (rows.length > 0) {
      // Prefer exact eventIdFilter match if multiple events matched (e.g. lookup by email)
      const item =
        (eventIdFilter ? rows.find((r: any) => r.event_id === eventIdFilter) : null) || rows[0];

      return NextResponse.json({
        success: true,
        ticket: {
          ticketId: item.ticket_id || item.registration_id,
          token: item.ticket_token || item.registration_id,
          status: item.approval_status === 'Rejected' ? 'Cancelled' : (item.ticket_status || 'Valid'),
          createdAt: item.ticket_created_at,
          isCheckedIn: Boolean(item.checked_in_at),
          checkedInAt: item.checked_in_at,
          attendee: {
            registrationId: item.registration_id,
            userId: item.user_id || item.registration_id,
            studentId: item.student_id || '',
            fullName: item.full_name,
            email: item.email,
            university: item.university || 'University of Layyah',
            department: item.department || 'Computer Science',
            semester: item.semester || '1st Year',
            approvalStatus: item.approval_status,
          },
          event: {
            id: isExplicitUniqueToken && eventIdFilter ? eventIdFilter : item.event_id,
            realEventId: item.event_id,
            title: item.event_title,
            description: item.event_description,
            date: item.event_date,
            venue: item.event_venue || item.event_location,
            category: item.event_category,
          },
        },
      });
    }

    // Fallback: Check if cleanToken is an AWS Student Passport holder (`users` table) for walk-in passport scan
    if (eventIdFilter) {
      const passportRows = await sql`
        SELECT u.id, u.email, u.name, u.university, u.dept, u.year
        FROM users u
        WHERE (LOWER(u.id) = LOWER(${cleanToken}) OR LOWER(u.email) = LOWER(${cleanToken}))
          AND LOWER(COALESCE(u.role, 'student')) NOT IN ('admin', 'superadmin', 'scanner')
        LIMIT 1
      `;
      const eventRows = await sql`
        SELECT id, title, description, date, location, venue, category
        FROM events WHERE id = ${eventIdFilter} LIMIT 1
      `;

      if (passportRows.length > 0 && eventRows.length > 0) {
        const u = passportRows[0];
        const ev = eventRows[0];
        return NextResponse.json({
          success: true,
          isPassportHolder: true,
          ticket: {
            ticketId: u.id,
            token: u.id,
            status: 'PASSPORT_HOLDER',
            createdAt: new Date().toISOString(),
            isCheckedIn: false,
            checkedInAt: null,
            attendee: {
              registrationId: u.id,
              userId: u.id,
              studentId: '',
              fullName: u.name || 'AWS Passport Student',
              email: u.email || '',
              university: u.university || 'University of Layyah',
              department: u.dept || 'Computer Science',
              semester: u.year || '1st Year',
              approvalStatus: 'Passport Member',
            },
            event: {
              id: ev.id,
              title: ev.title,
              description: ev.description,
              date: ev.date,
              venue: ev.venue || ev.location,
              category: ev.category,
            },
          },
        });
      }
    }

    return NextResponse.json({ error: 'Ticket not found or invalid token' }, { status: 404 });
  } catch (error: any) {
    console.error('[Ticket API Error]', error);
    return NextResponse.json({ error: error.message || 'Server error fetching ticket' }, { status: 500 });
  }
}
