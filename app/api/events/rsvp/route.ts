import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { EventID, UserID, FullName, Status } = body;

    if (!EventID || !UserID) {
      return NextResponse.json(
        { error: 'Missing required fields: EventID, UserID' },
        { status: 400 }
      );
    }

    const cleanEventId = EventID.replace('EVENT#', '');
    const cleanUserId = UserID.replace('USER#', '');
    const rsvpStatus = Status === 'Waitlist' ? 'Waitlist' : 'RSVP';

    // Check user info from users table
    const userRows = await sql`
      SELECT id, email, name, dept, year, university FROM users WHERE id = ${cleanUserId}
    `;

    const user = userRows[0];
    const nameVal = FullName || user?.name || 'Student';
    const emailVal = user?.email || `${cleanUserId}@student.ul.edu.pk`;

    // 1. Insert into rsvps table
    const existingRsvp = await sql`
      SELECT id FROM rsvps WHERE event_id = ${cleanEventId} AND user_id = ${cleanUserId}
    `;

    if (existingRsvp.length > 0) {
      return NextResponse.json(
        { error: 'You have already RSVPed for this event' },
        { status: 409 }
      );
    }

    await sql`
      INSERT INTO rsvps (event_id, user_id, full_name, status)
      VALUES (${cleanEventId}, ${cleanUserId}, ${nameVal}, ${rsvpStatus})
    `;

    // 2. Also register into event_registrations table
    const regId = `REG-${cleanEventId.slice(0, 8).toUpperCase()}-${cleanUserId.slice(0, 6).toUpperCase()}`;
    await sql`
      INSERT INTO event_registrations (
        id, event_id, user_id, full_name, email,
        university, department, semester,
        email_verified, approval_status, created_at, updated_at
      )
      VALUES (
        ${regId}, ${cleanEventId}, ${cleanUserId}, ${nameVal}, ${emailVal},
        ${user?.university || 'University of Layyah'}, ${user?.dept || 'CS'}, ${user?.year || '1st Year'},
        TRUE, 'Pending', NOW(), NOW()
      )
      ON CONFLICT (event_id, email) DO NOTHING
    `;

    return NextResponse.json({
      success: true,
      message: `RSVP recorded as ${rsvpStatus}`,
      eventId: cleanEventId,
      userId: cleanUserId,
    });
  } catch (error: any) {
    console.error('[RSVP Error]', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
