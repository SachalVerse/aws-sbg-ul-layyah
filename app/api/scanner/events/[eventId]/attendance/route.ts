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
        att.id,
        att.transaction_uuid AS "transactionUuid",
        att.registration_id AS "registrationId",
        att.ticket_token AS "ticketToken",
        att.scanner_user_id AS "scannerUserId",
        att.scanner_device_id AS "scannerDeviceId",
        att.scanned_at AS "scannedAt",
        att.synced_at AS "syncedAt",
        att.is_conflict AS "isConflict",
        att.is_manual AS "isManual",
        r.full_name AS "studentName",
        r.email,
        r.department
      FROM attendance_records att
      JOIN event_registrations r ON att.registration_id = r.id
      WHERE att.event_id = ${eventId}
      ORDER BY att.scanned_at DESC
      LIMIT 100
    `;

    return NextResponse.json({
      success: true,
      eventId,
      attendance: rows,
    });
  } catch (error: any) {
    console.error('[Scanner Attendance GET Error]', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch attendance history' }, { status: 500 });
  }
}
