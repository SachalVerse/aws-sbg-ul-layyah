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

    const rows = await sql`
      SELECT 
        COALESCE((SELECT COUNT(*)::int FROM event_registrations r WHERE r.event_id = e.id AND r.approval_status = 'Approved'), 0) AS approved_count,
        COALESCE((SELECT COUNT(DISTINCT att.registration_id)::int FROM attendance_records att WHERE att.event_id = e.id), 0) AS checked_in_count,
        COALESCE((SELECT COUNT(*)::int FROM attendance_records att WHERE att.event_id = e.id AND att.is_conflict = TRUE), 0) AS conflict_count
      FROM events e
      WHERE e.id = ${eventId}
    `;

    const stats = rows[0] || { approved_count: '0', checked_in_count: '0', conflict_count: '0' };
    const approved = parseInt(stats.approved_count || '0', 10);
    const checkedIn = parseInt(stats.checked_in_count || '0', 10);
    const pct = approved > 0 ? Math.round((checkedIn / approved) * 100) : 0;

    return NextResponse.json({
      success: true,
      eventId,
      approvedCount: approved,
      checkedInCount: checkedIn,
      remainingExpected: Math.max(0, approved - checkedIn),
      attendancePercentage: pct,
      conflictCount: parseInt(stats.conflict_count || '0', 10),
    });
  } catch (error: any) {
    console.error('[Scanner Stats GET Error]', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch stats' }, { status: 500 });
  }
}
