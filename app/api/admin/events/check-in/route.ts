import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import sql from '@/src/lib/db';
import { requireAdminFromCookies, requireScannerAuth } from '@/src/lib/auth-neon';

function generateRegId(eventId: string) {
  const cleanEv = String(eventId).replace(/^EVENT#/i, '').slice(0, 8).toUpperCase();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `REG-${cleanEv}-${suffix}`;
}

function generateTicket(eventId: string) {
  const cleanEv = String(eventId).replace(/^EVENT#/i, '').replace(/^event-/i, '').toUpperCase() || '1';
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return {
    ticketId: `tkt-${Date.now()}-${suffix}`,
    ticketToken: `TKT-${cleanEv}-${suffix}`,
  };
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verify authentication (Cookie or Bearer header for Admin & Scanner Volunteers)
    let scannerUserId = 'admin';
    const adminAuth = await requireAdminFromCookies();
    let hasValidToken = adminAuth.allowed;
    if (adminAuth.allowed && adminAuth.userId) {
      scannerUserId = adminAuth.userId;
    }

    if (!hasValidToken) {
      const scannerAuth = await requireScannerAuth(request);
      if (scannerAuth.allowed) {
        hasValidToken = true;
        scannerUserId = scannerAuth.userId || 'scanner';
      }
    }

    if (!hasValidToken) {
      return NextResponse.json({ error: 'Not authenticated. Please sign in again.' }, { status: 401 });
    }

    // 2. Parse request body
    const body = await request.json();
    const rawEventId = String(body.EventID || body.eventId || '').replace(/^EVENT#/i, '').trim();
    let rawUserId = String(
      body.UserID || body.userId || body.ticketToken || body.registrationId || body.email || ''
    )
      .replace(/^USER#/i, '')
      .trim();

    // Unwrap URL or text containing an explicit TKT-... / REG-... / SBG_TKT_... token
    const embeddedToken = rawUserId.match(/\b(TKT-[A-Z0-9-]+|REG-[A-Z0-9-]+|SBG_TKT_[A-Za-z0-9_-]+)\b/i);
    if (embeddedToken) {
      rawUserId = embeddedToken[1].trim();
    } else if (/^https?:\/\//i.test(rawUserId)) {
      try {
        const u = new URL(rawUserId);
        const qp = u.searchParams.get('token') || u.searchParams.get('ticket') || u.searchParams.get('id');
        if (qp) {
          rawUserId = qp.trim();
        } else {
          const segs = u.pathname.split('/').filter(Boolean);
          if (segs.length > 0) rawUserId = decodeURIComponent(segs[segs.length - 1]).trim();
        }
      } catch {}
    }

    const isExplicitUniqueToken = /^(TKT-|REG-|SBG_TKT_)/i.test(rawUserId);

    const isWalkIn = body.isWalkIn === true;
    const autoCheckIn = body.autoCheckIn !== false; // true by default
    const clientTxUuid = String(body.transactionUuid || body.transactionId || '').trim();
    const scannerDeviceId = String(body.scannerDeviceId || body.deviceId || scannerUserId).trim();
    const scannedAtDate = body.scannedAt ? new Date(body.scannedAt) : new Date();
    const validScannedAt = isNaN(scannedAtDate.getTime()) ? new Date() : scannedAtDate;

    if (!rawEventId) {
      return NextResponse.json({ error: 'EventID is required' }, { status: 400 });
    }

    // Verify event exists
    const eventCheck = await sql`SELECT id, title FROM events WHERE id = ${rawEventId} LIMIT 1`;
    if (eventCheck.length === 0) {
      return NextResponse.json({ error: `Event '${rawEventId}' not found` }, { status: 404 });
    }

    // ── BRANCH A: Explicit Walk-In / Direct App Student Registration ──
    if (isWalkIn && (body.fullName || body.email)) {
      const fullName = String(body.fullName || 'Walk-in Student').trim();
      const cleanEmail = String(
        body.email || `${rawUserId || 'walkin-' + Date.now()}@layyah.aws.sbg`
      )
        .toLowerCase()
        .trim();
      const phone = body.phone ? String(body.phone).trim() : null;
      const university = String(body.university || 'University of Layyah').trim();
      const department = String(body.department || 'Computer Science').trim();
      const semester = String(body.semester || 'Semester 1').trim();
      const studentId = body.studentId ? String(body.studentId).trim() : null;

      // Check if student is already registered for this event
      const existingWalkIn = await sql`
        SELECT r.id, r.user_id, r.full_name, r.email, r.university, r.department, r.semester, r.student_id,
               t.ticket_token, att.scanned_at AS checked_in_at
        FROM event_registrations r
        LEFT JOIN event_tickets t ON t.registration_id = r.id
        LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
        WHERE r.event_id = ${rawEventId}
          AND (
            LOWER(r.email) = LOWER(${cleanEmail})
            OR (${studentId || ''} != '' AND LOWER(COALESCE(r.student_id, '')) = LOWER(${studentId || ''}))
          )
        ORDER BY att.scanned_at DESC NULLS LAST
        LIMIT 1
      `;

      let regId: string;
      let ticketToken: string;
      let alreadyCheckedIn = false;
      let registeredNew = false;

      if (existingWalkIn.length > 0) {
        const existing = existingWalkIn[0];
        regId = existing.id;
        ticketToken = existing.ticket_token || '';
        alreadyCheckedIn = Boolean(existing.checked_in_at);

        // Ensure approved + ticket exists
        await sql`
          UPDATE event_registrations
          SET approval_status = 'Approved', ticket_issued = TRUE, updated_at = NOW()
          WHERE id = ${regId}
        `;
        if (!ticketToken) {
          const gen = generateTicket(rawEventId);
          ticketToken = gen.ticketToken;
          await sql`
            INSERT INTO event_tickets (id, registration_id, event_id, ticket_token, status, created_at)
            VALUES (${gen.ticketId}, ${regId}, ${rawEventId}, ${ticketToken}, 'Valid', NOW())
            ON CONFLICT (registration_id) DO NOTHING
          `;
        }
      } else {
        // Lookup optional user_id in users table
        const matchedUsers = await sql`SELECT id FROM users WHERE LOWER(email) = LOWER(${cleanEmail}) LIMIT 1`;
        const linkedUserId = matchedUsers.length > 0 ? matchedUsers[0].id : null;

        regId = generateRegId(rawEventId);
        const gen = generateTicket(rawEventId);
        ticketToken = gen.ticketToken;
        registeredNew = true;

        await sql`
          INSERT INTO event_registrations (
            id, event_id, user_id, full_name, email, phone,
            university, department, degree_program, semester, student_id,
            is_guest, email_verified, approval_status, ticket_issued,
            approved_by, approved_at, created_at, updated_at
          ) VALUES (
            ${regId}, ${rawEventId}, ${linkedUserId}, ${fullName}, ${cleanEmail}, ${phone},
            ${university}, ${department}, ${department}, ${semester}, ${studentId},
            TRUE, TRUE, 'Approved', TRUE,
            ${scannerUserId}, NOW(), NOW(), NOW()
          )
        `;

        await sql`
          INSERT INTO event_tickets (id, registration_id, event_id, ticket_token, status, created_at)
          VALUES (${gen.ticketId}, ${regId}, ${rawEventId}, ${ticketToken}, 'Valid', NOW())
          ON CONFLICT (registration_id) DO NOTHING
        `;
      }

      if (autoCheckIn && !alreadyCheckedIn) {
        const txUuid = clientTxUuid || `TX-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        await sql`
          INSERT INTO attendance_records (
            transaction_uuid, event_id, registration_id, ticket_token,
            scanner_user_id, scanner_device_id, scanned_at, synced_at
          ) VALUES (
            ${txUuid}, ${rawEventId}, ${regId}, ${ticketToken},
            ${scannerUserId}, ${scannerDeviceId}, ${validScannedAt}, NOW()
          )
          ON CONFLICT DO NOTHING
        `;
      }

      return NextResponse.json({
        success: true,
        registeredNew,
        alreadyCheckedIn,
        checkedIn: autoCheckIn || alreadyCheckedIn,
        message: registeredNew
          ? (autoCheckIn
              ? `Student registered & checked in: ${fullName}`
              : `Student registered for event: ${fullName}`)
          : (alreadyCheckedIn
              ? `${fullName} was already registered & checked in`
              : `Existing student record updated & checked in: ${fullName}`),
        attendee: {
          id: regId,
          registrationId: regId,
          userId: regId,
          fullName,
          email: cleanEmail,
          university,
          department,
          semester,
          studentId: studentId || '',
          ticketToken,
          status: 'APPROVED',
          checkedIn: autoCheckIn || alreadyCheckedIn,
          checkedInAt: (autoCheckIn || alreadyCheckedIn) ? validScannedAt.toISOString() : null,
        },
      });
    }

    // ── BRANCH B: QR Code / Ticket / Registration ID / Email / Roll No Check-In ──
    if (!rawUserId) {
      return NextResponse.json({ error: 'UserID or Ticket Token required' }, { status: 400 });
    }

    const regRows = await sql`
      SELECT 
        r.id, r.event_id, r.user_id, r.full_name, r.email, r.university, r.department, r.semester, r.student_id, r.approval_status,
        e.title AS event_title,
        t.id AS ticket_id, t.ticket_token, t.status AS ticket_status,
        att.id AS attendance_id, att.transaction_uuid AS existing_tx_uuid, att.scanned_at AS checked_in_at
      FROM event_registrations r
      JOIN events e ON e.id = r.event_id
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
      WHERE (${isExplicitUniqueToken} = TRUE OR r.event_id = ${rawEventId})
        AND (
          LOWER(COALESCE(t.ticket_token, '')) = LOWER(${rawUserId})
          OR LOWER(r.id) = LOWER(${rawUserId})
          OR LOWER(COALESCE(r.user_id, '')) = LOWER(${rawUserId})
          OR LOWER(r.email) = LOWER(${rawUserId})
          OR LOWER(COALESCE(r.student_id, '')) = LOWER(${rawUserId})
        )
      ORDER BY
        CASE WHEN r.event_id = ${rawEventId} THEN 0 ELSE 1 END ASC,
        att.scanned_at DESC NULLS LAST
      LIMIT 1
    `;

    if (regRows.length > 0) {
      const reg = regRows[0];

      if (reg.ticket_status === 'Cancelled' || reg.approval_status === 'Rejected') {
        return NextResponse.json(
          {
            error: 'This registration/ticket was rejected or cancelled by administration.',
            status: 'CANCELLED',
          },
          { status: 400 }
        );
      }

      // Auto-approve Pending registration & issue ticket if verified at the door by scanner/admin
      let finalTicketToken = reg.ticket_token;
      if (reg.approval_status !== 'Approved' || !finalTicketToken) {
        if (!finalTicketToken) {
          const gen = generateTicket(reg.event_id);
          finalTicketToken = gen.ticketToken;
          await sql`
            INSERT INTO event_tickets (id, registration_id, event_id, ticket_token, status, created_at)
            VALUES (${gen.ticketId}, ${reg.id}, ${reg.event_id}, ${finalTicketToken}, 'Valid', NOW())
            ON CONFLICT (registration_id) DO NOTHING
          `;
        }
        await sql`
          UPDATE event_registrations
          SET approval_status = 'Approved', ticket_issued = TRUE, approved_by = ${scannerUserId}, approved_at = COALESCE(approved_at, NOW()), updated_at = NOW()
          WHERE id = ${reg.id}
        `;
      }

      if (reg.checked_in_at) {
        // Idempotent retry from same offline scan transaction
        const isSameTxn = Boolean(clientTxUuid && reg.existing_tx_uuid === clientTxUuid);
        return NextResponse.json({
          success: true,
          message: isSameTxn ? `Attendance synced for ${reg.full_name}` : 'Student already checked in',
          alreadyCheckedIn: !isSameTxn,
          checkedInAt: reg.checked_in_at,
          attendee: {
            id: reg.id,
            registrationId: reg.id,
            userId: reg.id,
            fullName: reg.full_name,
            email: reg.email,
            university: reg.university || 'University of Layyah',
            department: reg.department || 'Computer Science',
            semester: reg.semester || '1st Year',
            studentId: reg.student_id || '',
            ticketToken: finalTicketToken,
            status: 'APPROVED',
            checkedIn: true,
            checkedInAt: reg.checked_in_at,
          },
        });
      }

      const txUuid = clientTxUuid || `TX-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      await sql`
        INSERT INTO attendance_records (
          transaction_uuid, event_id, registration_id, ticket_token,
          scanner_user_id, scanner_device_id, scanned_at, synced_at
        ) VALUES (
          ${txUuid},
          ${reg.event_id},
          ${reg.id},
          ${finalTicketToken || rawUserId},
          ${scannerUserId},
          ${scannerDeviceId},
          ${validScannedAt},
          NOW()
        )
        ON CONFLICT DO NOTHING
      `;

      try {
        await sql`
          UPDATE rsvps SET checked_in = TRUE, checked_in_at = ${validScannedAt}
          WHERE event_id = ${reg.event_id} AND (user_id = ${reg.user_id || ''} OR full_name = ${reg.full_name})
        `;
      } catch {}

      return NextResponse.json({
        success: true,
        message: `Attendance recorded for ${reg.full_name}`,
        alreadyCheckedIn: false,
        checkedInAt: validScannedAt.toISOString(),
        attendee: {
          id: reg.id,
          registrationId: reg.id,
          userId: reg.id,
          fullName: reg.full_name,
          email: reg.email,
          university: reg.university || 'University of Layyah',
          department: reg.department || 'Computer Science',
          semester: reg.semester || '1st Year',
          studentId: reg.student_id || '',
          ticketToken: finalTicketToken,
          status: 'APPROVED',
          checkedIn: true,
          checkedInAt: validScannedAt.toISOString(),
        },
      });
    }

    // ── BRANCH C: Student Passport Account (`users` table) or Legacy `rsvps` Auto-Registration ──
    const passportUsers = await sql`
      SELECT id, email, name, university, dept, year, role
      FROM users
      WHERE (LOWER(id) = LOWER(${rawUserId}) OR LOWER(email) = LOWER(${rawUserId}))
        AND LOWER(COALESCE(role, 'student')) NOT IN ('admin', 'superadmin', 'scanner')
      LIMIT 1
    `;

    if (passportUsers.length > 0) {
      const u = passportUsers[0];
      const regId = generateRegId(rawEventId);
      const gen = generateTicket(rawEventId);
      const txUuid = clientTxUuid || `TX-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      await sql`
        INSERT INTO event_registrations (
          id, event_id, user_id, full_name, email,
          university, department, degree_program, semester,
          is_guest, email_verified, approval_status, ticket_issued,
          approved_by, approved_at, created_at, updated_at
        ) VALUES (
          ${regId}, ${rawEventId}, ${u.id}, ${u.name || 'Student Builder'}, ${u.email},
          ${u.university || 'University of Layyah'}, ${u.dept || 'Computer Science'}, ${u.dept || 'Computer Science'}, ${u.year || '1st Year'},
          FALSE, TRUE, 'Approved', TRUE,
          ${scannerUserId}, NOW(), NOW(), NOW()
        )
      `;

      await sql`
        INSERT INTO event_tickets (id, registration_id, event_id, ticket_token, status, created_at)
        VALUES (${gen.ticketId}, ${regId}, ${rawEventId}, ${gen.ticketToken}, 'Valid', NOW())
        ON CONFLICT (registration_id) DO NOTHING
      `;

      await sql`
        INSERT INTO attendance_records (
          transaction_uuid, event_id, registration_id, ticket_token,
          scanner_user_id, scanner_device_id, scanned_at, synced_at
        ) VALUES (
          ${txUuid}, ${rawEventId}, ${regId}, ${gen.ticketToken},
          ${scannerUserId}, ${scannerDeviceId}, ${validScannedAt}, NOW()
        )
        ON CONFLICT DO NOTHING
      `;

      try {
        await sql`
          INSERT INTO rsvps (event_id, user_id, full_name, status, checked_in, checked_in_at)
          VALUES (${rawEventId}, ${u.id}, ${u.name || 'Student'}, 'RSVP', TRUE, ${validScannedAt})
          ON CONFLICT (event_id, user_id) DO UPDATE SET checked_in = TRUE, checked_in_at = ${validScannedAt}
        `;
      } catch {}

      return NextResponse.json({
        success: true,
        registeredNew: true,
        alreadyCheckedIn: false,
        checkedInAt: validScannedAt.toISOString(),
        message: `Passport student registered & checked in: ${u.name}`,
        attendee: {
          id: regId,
          registrationId: regId,
          userId: regId,
          fullName: u.name || 'Student Builder',
          email: u.email,
          university: u.university || 'University of Layyah',
          department: u.dept || 'Computer Science',
          semester: u.year || '1st Year',
          ticketToken: gen.ticketToken,
          status: 'APPROVED',
          checkedIn: true,
          checkedInAt: validScannedAt.toISOString(),
        },
      });
    }

    return NextResponse.json({ error: 'Student registration not found for this event' }, { status: 404 });
  } catch (error: any) {
    console.error('[Check-in Error]', error);
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 });
  }
}
