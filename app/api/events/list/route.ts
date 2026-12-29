import { NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT 
        e.id, e.title, e.description, e.date, e.location, e.venue, e.category, e.type, e.max_attendees, e.status,
        COALESCE((SELECT COUNT(*)::int FROM event_registrations r WHERE r.event_id = e.id AND r.approval_status != 'Rejected'), 0) AS total_registered,
        COALESCE((SELECT COUNT(DISTINCT att.registration_id)::int FROM attendance_records att WHERE att.event_id = e.id), 0) AS checked_in_count
      FROM events e
      WHERE e.status != 'Draft' OR e.status IS NULL
      ORDER BY
        CASE WHEN e.status = 'Registration Open' THEN 0 ELSE 1 END ASC,
        e.created_at DESC,
        e.date ASC
    `;

    const events = rows.map((e: any) => ({
      id: e.id,
      PK: `EVENT#${e.id}`,
      SK: 'METADATA',
      Title: e.title,
      Description: e.description || '',
      Date: e.date ? new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Upcoming',
      Tag: e.category || e.type || 'WORKSHOP',
      Icon: (e.category === 'BUILDATHON' ? '⚡' : e.category === 'TALK' ? '🎙️' : e.category === 'CERT' ? '🏆' : '📅'),
      Venue: e.venue || e.location || 'University of Layyah',
      Location: e.venue || e.location || 'University of Layyah',
      MaxAttendees: e.max_attendees,
      Status: e.status || 'Published',
      total_registered: Number(e.total_registered || 0),
      checked_in_count: Number(e.checked_in_count || 0),
    }));

    return NextResponse.json({ success: true, events });
  } catch (error: any) {
    console.error('[Events List Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
