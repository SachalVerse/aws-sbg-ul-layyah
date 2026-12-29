import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireScannerAuth } from '@/src/lib/auth-neon';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireScannerAuth(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }

    const body = await request.json();
    const records = Array.isArray(body) ? body : body.records || [body];

    if (!Array.isArray(records) || records.length === 0) {
      return NextResponse.json({ error: 'No attendance records provided' }, { status: 400 });
    }

    const results = [];

    for (const record of records) {
      const eventId = record.eventId || record.EventID || record.event_id;
      let rawIdentifier = (
        record.ticketToken ||
        record.ticket_token ||
        record.registrationId ||
        record.registration_id ||
        record.UserID ||
        record.userId ||
        ''
      ).trim();

      const embeddedTok = rawIdentifier.match(/\b(TKT-[A-Z0-9-]+|REG-[A-Z0-9-]+|SBG_TKT_[A-Za-z0-9_-]+)\b/i);
      if (embeddedTok) {
        rawIdentifier = embeddedTok[1].trim();
      }
      const isExplicitUniqueToken = /^(TKT-|REG-|SBG_TKT_)/i.test(rawIdentifier);

      const transactionUuid =
        record.transactionUuid ||
        record.transaction_uuid ||
        record.transaction_id ||
        record.transactionId ||
        `TX-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const scannerDeviceId = record.scannerDeviceId || record.scanner_device_id || 'mobile-scanner';
      const scannedAt = record.scannedAt || record.scanned_at || new Date().toISOString();

      if (!eventId || !rawIdentifier) {
        results.push({
          transactionUuid,
          success: false,
          status: 'INVALID_DATA',
          error: 'Missing eventId or ticket/registration identifier.',
        });
        continue;
      }

      try {
        // 1. Locate registration & ticket in database
        const regRows = await sql`
          SELECT 
            r.id, r.event_id, r.user_id, r.full_name, r.email, r.approval_status,
            t.ticket_token, t.status AS ticket_status
          FROM event_registrations r
          LEFT JOIN event_tickets t ON t.registration_id = r.id
          WHERE (${isExplicitUniqueToken} = TRUE OR r.event_id = ${eventId})
            AND (
              LOWER(COALESCE(t.ticket_token, '')) = LOWER(${rawIdentifier})
              OR LOWER(r.id) = LOWER(${rawIdentifier})
              OR LOWER(COALESCE(r.user_id, '')) = LOWER(${rawIdentifier})
              OR LOWER(r.email) = LOWER(${rawIdentifier})
            )
          ORDER BY CASE WHEN r.event_id = ${eventId} THEN 0 ELSE 1 END ASC
          LIMIT 1
        `;

        if (regRows.length === 0) {
          results.push({
            transactionUuid,
            success: false,
            status: 'NOT_FOUND',
            error: 'No approved registration found matching this ticket.',
          });
          continue;
        }

        const reg = regRows[0];

        // 2. Validate approval status
        if (reg.approval_status !== 'Approved') {
          results.push({
            transactionUuid,
            success: false,
            status: 'NOT_APPROVED',
            error: `Registration is ${reg.approval_status}. Only approved attendees can be checked in.`,
          });
          continue;
        }

        // 3. Validate ticket cancellation
        if (reg.ticket_status === 'Cancelled') {
          results.push({
            transactionUuid,
            success: false,
            status: 'TICKET_CANCELLED',
            error: 'Ticket has been cancelled by event administration.',
          });
          continue;
        }

        // 4. Check existing attendance record (Multi-device offline conflict detection)
        const targetEventId = reg.event_id || eventId;
        const existingAtt = await sql`
          SELECT id, transaction_uuid, scanner_device_id, scanned_at, is_conflict
          FROM attendance_records
          WHERE event_id = ${targetEventId} AND registration_id = ${reg.id}
        `;

        if (existingAtt.length > 0) {
          const firstScan = existingAtt[0];

          // If exact same transaction UUID, this device already synced this scan (idempotent)
          if (firstScan.transaction_uuid === transactionUuid) {
            results.push({
              transactionUuid,
              success: true,
              status: 'RECORDED',
              message: 'Attendance was already synchronized by this scanner.',
              studentName: reg.full_name,
            });
            continue;
          }

          // DIFFERENT transaction UUID -> OFFLINE MULTI-DEVICE CONFLICT DETECTED!
          // Log conflict to audit_logs without silently overwriting the original check-in
          await sql`
            INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
            VALUES (
              'ATTENDANCE_MULTI_DEVICE_CONFLICT',
              ${auth.userId},
              'ATTENDANCE',
              ${reg.id},
              ${JSON.stringify({
                eventId: targetEventId,
                registrationId: reg.id,
                firstDevice: firstScan.scanner_device_id,
                firstScannedAt: firstScan.scanned_at,
                conflictingDevice: scannerDeviceId,
                conflictingScannedAt: scannedAt,
                conflictingTransactionUuid: transactionUuid,
              })}
            )
          `;

          results.push({
            transactionUuid,
            success: false,
            status: 'CONFLICT_DUPLICATE',
            error: `Duplicate scan detected across devices. Ticket was already checked in on device ${firstScan.scanner_device_id} at ${new Date(
              firstScan.scanned_at
            ).toLocaleTimeString()}.`,
            studentName: reg.full_name,
            alreadyCheckedInAt: firstScan.scanned_at,
          });
          continue;
        }

        // 5. Valid First-Time Attendance Check-in
        await sql`
          INSERT INTO attendance_records (
            transaction_uuid, event_id, registration_id, ticket_token,
            scanner_user_id, scanner_device_id, scanned_at, synced_at
          )
          VALUES (
            ${transactionUuid}, ${targetEventId}, ${reg.id}, ${reg.ticket_token || rawIdentifier},
            ${auth.userId}, ${scannerDeviceId}, ${new Date(scannedAt)}, NOW()
          )
        `;

        // Update legacy rsvps table if user_id exists
        if (reg.user_id) {
          await sql`
            UPDATE rsvps
            SET checked_in = TRUE, checked_in_at = ${new Date(scannedAt)}
            WHERE event_id = ${targetEventId} AND user_id = ${reg.user_id}
          `;
        }

        results.push({
          transactionUuid,
          success: true,
          status: 'RECORDED',
          studentName: reg.full_name,
          registrationId: reg.id,
          message: 'Attendance successfully confirmed and recorded.',
        });
      } catch (err: any) {
        results.push({
          transactionUuid,
          success: false,
          status: 'ERROR',
          error: err.message || 'Database error processing record.',
        });
      }
    }

    const recordedCount = results.filter((r) => r.success).length;
    const conflictCount = results.filter((r) => r.status === 'CONFLICT_DUPLICATE').length;

    return NextResponse.json({
      success: true,
      processed: results.length,
      recordedCount,
      conflictCount,
      results,
    });
  } catch (error: any) {
    console.error('[Scanner Sync Batch Error]', error);
    return NextResponse.json({ error: error.message || 'Batch sync failed' }, { status: 500 });
  }
}
