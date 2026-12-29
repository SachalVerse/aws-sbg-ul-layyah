import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import {
  BOT_SELF_PHONE,
  getPaymentWhatsAppSettings,
  isBotSelfPhone,
  savePaymentWhatsAppSettings,
  sendAdminTestAndPendingSlips,
} from '@/src/lib/whatsapp';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const paymentSettings = await getPaymentWhatsAppSettings();

    const events = await sql`
      SELECT 
        e.id, 
        e.title, 
        e.description, 
        e.date,
        e.start_time,
        e.end_time,
        e.location, 
        e.venue,
        e.type, 
        e.category,
        e.image_url, 
        e.max_attendees, 
        e.status,
        e.instructions,
        e.registration_fee,
        e.jazzcash_number,
        e.jazzcash_account_name,
        e.easypaisa_number,
        e.easypaisa_account_name,
        e.bank_name,
        e.bank_account_number,
        e.bank_account_title,
        e.admin_whatsapp_number,
        e.created_at,
        e.updated_at,
        COUNT(r.id) AS total_registrations,
        COUNT(r.id) FILTER (WHERE r.approval_status = 'Approved') AS approved_count,
        COUNT(r.id) FILTER (WHERE r.approval_status = 'Pending') AS pending_count,
        COUNT(att.id) AS checked_in_count
      FROM events e
      LEFT JOIN event_registrations r ON e.id = r.event_id
      LEFT JOIN attendance_records att ON e.id = att.event_id
      GROUP BY e.id
      ORDER BY e.date ASC, e.created_at DESC
    `;

    return NextResponse.json({
      success: true,
      events,
      paymentSettings,
    });
  } catch (error: any) {
    console.error('[Admin Events GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error fetching events' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      AdminUserID,
      Action,
      EventID,
      Title,
      Description,
      Date: EventDate,
      StartTime,
      EndTime,
      Venue,
      Location,
      Category,
      Tag,
      MaxAttendees,
      Status,
      Instructions,
      ImageUrl,
      RegistrationFee,
      JazzCashNumber,
      JazzCashAccountName,
      EasypaisaNumber,
      EasypaisaAccountName,
      BankName,
      BankAccountNumber,
      BankAccountTitle,
      AdminWhatsappNumber,
      PaymentInstructions,
    } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) {
        return NextResponse.json({ error: auth.error }, { status: 401 });
      }
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) {
        return NextResponse.json({ error: auth.error }, { status: 403 });
      }
    }

    // Quick 1-click toggle per event: Registration Open <-> Registration Closed
    if (Action === 'TOGGLE_EVENT_REGISTRATION') {
      if (!EventID) {
        return NextResponse.json({ error: 'EventID is required' }, { status: 400 });
      }
      const nextStatus =
        Status || (body.IsOpen ? 'Registration Open' : 'Registration Closed');
      await sql`
        UPDATE events
        SET status = ${nextStatus}, updated_at = NOW()
        WHERE id = ${EventID}
      `;
      try {
        revalidatePath('/', 'layout');
        revalidatePath('/events');
      } catch {}
      return NextResponse.json({
        success: true,
        status: nextStatus,
        message: `Event status updated to "${nextStatus}".`,
      });
    }

    // Live Test & Push Pending Slips to Admin WhatsApp Number
    if (Action === 'TEST_ADMIN_WHATSAPP') {
      const testRes = await sendAdminTestAndPendingSlips(AdminWhatsappNumber);
      if (!testRes.ok) {
        return NextResponse.json(
          {
            success: false,
            error: testRes.error || 'Failed to send test WhatsApp message.',
            whatsappTest: testRes,
          },
          { status: 400 }
        );
      }
      return NextResponse.json({
        success: true,
        whatsappTest: testRes,
        message: testRes.in24hWindow
          ? `WhatsApp message & ${testRes.pendingPushed} pending slip(s) delivered live to +${testRes.adminPhone}!`
          : `Sent to +${testRes.adminPhone}! Note: >24h passed since your last reply — send "ADMIN" once to +${BOT_SELF_PHONE} to open your 24h WhatsApp session.`,
      });
    }

    // Save global Payment & WhatsApp Bot Settings
    if (Action === 'SAVE_PAYMENT_SETTINGS') {
      const feeNum =
        RegistrationFee !== undefined && RegistrationFee !== ''
          ? Math.max(0, parseInt(String(RegistrationFee), 10) || 0)
          : 300;
      const jcNum = String(JazzCashNumber || '03440442160').trim();
      const jcName = String(
        JazzCashAccountName || 'Sachal (AWS Student Builder Group)'
      ).trim();
      const adminWa = String(AdminWhatsappNumber || '').trim();

      if (!adminWa) {
        return NextResponse.json(
          { error: 'Please enter your Admin WhatsApp number (e.g. 03188201502).' },
          { status: 400 }
        );
      }

      if (isBotSelfPhone(adminWa)) {
        return NextResponse.json(
          {
            error: `03440442160 (+${BOT_SELF_PHONE}) is the WhatsApp Cloud API Bot sender number — it cannot send messages to itself. Please enter your personal Admin WhatsApp number (e.g. 03188201502).`,
          },
          { status: 400 }
        );
      }

      const updatedSettings = await savePaymentWhatsAppSettings({
        defaultRegistrationFee: feeNum,
        jazzcashNumber: jcNum,
        jazzcashAccountName: jcName,
        easypaisaNumber: EasypaisaNumber !== undefined ? String(EasypaisaNumber).trim() : undefined,
        easypaisaAccountName:
          EasypaisaAccountName !== undefined ? String(EasypaisaAccountName).trim() : undefined,
        bankName: BankName !== undefined ? String(BankName).trim() : undefined,
        bankAccountNumber:
          BankAccountNumber !== undefined ? String(BankAccountNumber).trim() : undefined,
        bankAccountTitle:
          BankAccountTitle !== undefined ? String(BankAccountTitle).trim() : undefined,
        adminWhatsappNumber: adminWa,
        ...(PaymentInstructions ? { paymentInstructions: String(PaymentInstructions) } : {}),
      });

      if (body.ApplyToAllEvents !== false) {
        await sql`
          UPDATE events
          SET
            registration_fee = ${feeNum},
            jazzcash_number = ${jcNum},
            jazzcash_account_name = ${jcName},
            easypaisa_number = ${EasypaisaNumber ? String(EasypaisaNumber).trim() : null},
            easypaisa_account_name = ${EasypaisaAccountName ? String(EasypaisaAccountName).trim() : null},
            bank_name = ${BankName ? String(BankName).trim() : null},
            bank_account_number = ${BankAccountNumber ? String(BankAccountNumber).trim() : null},
            bank_account_title = ${BankAccountTitle ? String(BankAccountTitle).trim() : null},
            admin_whatsapp_number = ${adminWa},
            updated_at = NOW()
        `;
      }

      // Immediately dispatch live verification + any pending slips to the saved Admin WhatsApp number
      const whatsappTest = await sendAdminTestAndPendingSlips(adminWa).catch(() => null);

      try {
        revalidatePath('/', 'layout');
        revalidatePath('/events');
      } catch {}

      return NextResponse.json({
        success: true,
        paymentSettings: updatedSettings,
        whatsappTest,
        message:
          whatsappTest && whatsappTest.in24hWindow
            ? `Settings saved & live WhatsApp alert (+ ${whatsappTest.pendingPushed} pending slip(s)) sent to +${whatsappTest.adminPhone}!`
            : whatsappTest && !whatsappTest.in24hWindow
              ? `Settings saved! Send "ADMIN" once from +${whatsappTest.adminPhone} to +${BOT_SELF_PHONE} to activate your 24h WhatsApp session.`
              : 'JazzCash Payment & WhatsApp Admin Settings saved and applied to events!',
      });
    }

    if (!Title) {
      return NextResponse.json({ error: 'Event Title is required' }, { status: 400 });
    }

    const globalSettings = await getPaymentWhatsAppSettings();
    const id = EventID || `event-${crypto.randomBytes(4).toString('hex')}`;
    const categoryVal = Category || Tag || 'WORKSHOP';
    const venueVal = Venue || Location || 'University of Layyah';
    const maxAtt = MaxAttendees ? parseInt(String(MaxAttendees), 10) : 100;
    const statusVal = Status || 'Registration Open';
    const dateVal = EventDate ? new Date(EventDate) : new Date();

    const regFee =
      RegistrationFee !== undefined && RegistrationFee !== ''
        ? Math.max(0, parseInt(String(RegistrationFee), 10) || 0)
        : globalSettings.defaultRegistrationFee;
    const jcNumber = JazzCashNumber || globalSettings.jazzcashNumber || '03440442160';
    const jcAccountName =
      JazzCashAccountName ||
      globalSettings.jazzcashAccountName ||
      'Sachal (AWS Student Builder Group)';
    const candidateAdminWa =
      AdminWhatsappNumber && !isBotSelfPhone(AdminWhatsappNumber)
        ? String(AdminWhatsappNumber).trim()
        : '';
    const adminWaNumber =
      candidateAdminWa ||
      (!isBotSelfPhone(globalSettings.adminWhatsappNumber)
        ? globalSettings.adminWhatsappNumber
        : '03188201502');

    const existing = await sql`SELECT id, image_url FROM events WHERE id = ${id}`;

    if (existing.length > 0) {
      const nextImg =
        ImageUrl !== undefined
          ? String(ImageUrl).trim() || null
          : existing[0].image_url || null;

      await sql`
        UPDATE events
        SET 
          title = ${Title},
          description = ${Description || ''},
          date = ${dateVal},
          start_time = ${StartTime || null},
          end_time = ${EndTime || null},
          venue = ${venueVal},
          location = ${venueVal},
          category = ${categoryVal},
          type = ${categoryVal},
          max_attendees = ${maxAtt},
          status = ${statusVal},
          instructions = ${Instructions || null},
          image_url = ${nextImg},
          registration_fee = ${regFee},
          jazzcash_number = ${jcNumber},
          jazzcash_account_name = ${jcAccountName},
          admin_whatsapp_number = ${adminWaNumber},
          updated_at = NOW()
        WHERE id = ${id}
      `;
    } else {
      await sql`
        INSERT INTO events (
          id, title, description, date, start_time, end_time,
          venue, location, category, type, max_attendees,
          status, instructions, image_url,
          registration_fee, jazzcash_number, jazzcash_account_name, admin_whatsapp_number,
          created_by, created_at, updated_at
        )
        VALUES (
          ${id}, ${Title}, ${Description || ''}, ${dateVal}, ${StartTime || null}, ${EndTime || null},
          ${venueVal}, ${venueVal}, ${categoryVal}, ${categoryVal}, ${maxAtt},
          ${statusVal}, ${Instructions || null}, ${ImageUrl ? String(ImageUrl).trim() : null},
          ${regFee}, ${jcNumber}, ${jcAccountName}, ${adminWaNumber},
          ${adminId}, NOW(), NOW()
        )
      `;
    }

    if (!isBotSelfPhone(adminWaNumber)) {
      await savePaymentWhatsAppSettings({
        defaultRegistrationFee: regFee,
        jazzcashNumber: jcNumber,
        jazzcashAccountName: jcAccountName,
        adminWhatsappNumber: adminWaNumber,
      }).catch(() => undefined);
    }

    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES (
        ${existing.length > 0 ? 'EVENT_UPDATED' : 'EVENT_CREATED'},
        ${adminId},
        'EVENT',
        ${id},
        ${JSON.stringify({
          Title,
          Status: statusVal,
          Venue: venueVal,
          MaxAttendees: maxAtt,
          RegistrationFee: regFee,
        })}
      )
    `.catch(() => undefined);

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/events');
    } catch {}

    return NextResponse.json({
      success: true,
      eventId: id,
      message:
        existing.length > 0 ? 'Event updated successfully.' : 'Event created successfully.',
    });
  } catch (error: any) {
    console.error('[Admin Event Save Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error saving event' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { AdminUserID, EventID } = await request.json();
    if (!EventID) {
      return NextResponse.json({ error: 'EventID is required' }, { status: 400 });
    }

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) {
        return NextResponse.json({ error: auth.error }, { status: 401 });
      }
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) {
        return NextResponse.json({ error: auth.error }, { status: 403 });
      }
    }

    // Cascade delete child tables safely before deleting parent event
    await sql`DELETE FROM attendance_records WHERE event_id = ${EventID}`.catch(() => undefined);
    await sql`DELETE FROM event_tickets WHERE event_id = ${EventID}`.catch(() => undefined);
    await sql`DELETE FROM event_scanner_assignments WHERE event_id = ${EventID}`.catch(() => undefined);
    await sql`DELETE FROM rsvps WHERE event_id = ${EventID}`.catch(() => undefined);
    await sql`DELETE FROM event_registrations WHERE event_id = ${EventID}`.catch(() => undefined);
    await sql`DELETE FROM events WHERE id = ${EventID}`;

    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES ('EVENT_DELETED', ${adminId}, 'EVENT', ${EventID}, '{}')
    `.catch(() => undefined);

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/events');
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Event and related records deleted.',
    });
  } catch (error: any) {
    console.error('[Admin Event Delete Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error deleting event' },
      { status: 500 }
    );
  }
}
