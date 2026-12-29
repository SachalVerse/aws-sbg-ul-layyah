import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { eventId } = await params;
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get('status') || '';
    const search = searchParams.get('search')?.toLowerCase().trim() || '';

    // Fetch event details
    const eventRows = await sql`
      SELECT id, title, description, date, location, venue, category, max_attendees, status,
             registration_fee, jazzcash_number, jazzcash_account_name, admin_whatsapp_number
      FROM events WHERE id = ${eventId}
    `;

    if (eventRows.length === 0) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventRows[0];

    // Fetch registrations with ticket, payment slip, and check-in details
    const rows = await sql`
      SELECT 
        r.id,
        r.event_id,
        r.user_id,
        r.full_name,
        r.email,
        r.phone,
        r.gender,
        r.cnic,
        r.university,
        r.department,
        r.degree_program,
        r.semester,
        r.student_id,
        r.github,
        r.linkedin,
        r.technical_interests,
        r.aws_experience,
        r.is_guest,
        r.email_verified,
        r.approval_status,
        r.approved_at,
        r.rejection_reason,
        r.ticket_issued,
        r.payment_amount,
        r.payment_method,
        r.payment_slip_url,
        r.payment_tx_id,
        r.payment_status,
        r.whatsapp_notified,
        r.created_at,
        t.ticket_token,
        t.email_sent,
        t.email_sent_at,
        att.scanned_at AS checked_in_at,
        att.scanner_device_id,
        att.is_conflict
      FROM event_registrations r
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      LEFT JOIN attendance_records att ON att.registration_id = r.id AND att.event_id = r.event_id
      WHERE r.event_id = ${eventId}
      ORDER BY r.created_at DESC
    `;

    // Filter in-memory for fast search
    const filtered = rows.filter((r: any) => {
      const matchStatus = !statusFilter || r.approval_status === statusFilter;
      const matchSearch =
        !search ||
        r.full_name?.toLowerCase().includes(search) ||
        r.email?.toLowerCase().includes(search) ||
        r.id?.toLowerCase().includes(search) ||
        r.department?.toLowerCase().includes(search) ||
        r.payment_tx_id?.toLowerCase().includes(search);
      return matchStatus && matchSearch;
    });

    // Compute metrics
    const total = rows.length;
    const pending = rows.filter((r: any) => r.approval_status === 'Pending').length;
    const approved = rows.filter((r: any) => r.approval_status === 'Approved').length;
    const rejected = rows.filter((r: any) => r.approval_status === 'Rejected').length;
    const checkedIn = rows.filter((r: any) => Boolean(r.checked_in_at)).length;
    const ticketsIssued = rows.filter((r: any) => Boolean(r.ticket_issued)).length;

    return NextResponse.json({
      success: true,
      event,
      metrics: {
        total,
        pending,
        approved,
        rejected,
        checkedIn,
        ticketsIssued,
        capacity: event.max_attendees || 100,
      },
      registrations: filtered,
    });
  } catch (error: any) {
    console.error('[Admin Event Registrations API Error]', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const body = await request.json().catch(() => ({}));
    const cookieAuth = await requireAdminFromCookies();
    let adminId = cookieAuth.allowed ? cookieAuth.userId : null;

    if (!adminId) {
      const fallbackAdminId = request.headers.get('x-admin-id') || body.AdminUserID;
      if (!fallbackAdminId) {
        return NextResponse.json({ error: cookieAuth.error || 'Unauthorized' }, { status: 401 });
      }
      const fallbackAuth = await requireAdmin(fallbackAdminId);
      if (!fallbackAuth.allowed) {
        return NextResponse.json({ error: fallbackAuth.error || 'Forbidden' }, { status: 403 });
      }
      adminId = fallbackAdminId;
    }

    const { eventId } = await params;

    const rawIds: string[] = Array.isArray(body.registrationIds)
      ? body.registrationIds
      : body.registrationId
      ? [body.registrationId]
      : body.id
      ? [body.id]
      : [];

    const ids = Array.from(
      new Set(rawIds.map((v) => String(v || '').trim()).filter(Boolean))
    );

    if (ids.length === 0) {
      return NextResponse.json(
        { error: 'At least one registrationId is required.' },
        { status: 400 }
      );
    }

    let deletedCount = 0;

    for (const regId of ids) {
      const existing = await sql`
        SELECT id, event_id, user_id, full_name, email, approval_status
        FROM event_registrations
        WHERE id = ${regId} AND event_id = ${eventId}
        LIMIT 1
      `;

      if (existing.length === 0) continue;
      const rec = existing[0];

      await sql`DELETE FROM attendance_records WHERE registration_id = ${regId}`.catch(
        () => undefined
      );
      await sql`DELETE FROM event_tickets WHERE registration_id = ${regId}`.catch(
        () => undefined
      );
      await sql`DELETE FROM event_registrations WHERE id = ${regId} AND event_id = ${eventId}`;

      deletedCount++;

      await sql`
        INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
        VALUES (
          'REGISTRATION_DELETED',
          ${adminId},
          'REGISTRATION',
          ${regId},
          ${JSON.stringify({
            eventId: rec.event_id,
            fullName: rec.full_name,
            email: rec.email,
            previousStatus: rec.approval_status,
          })}
        )
      `.catch(() => undefined);
    }

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/events');
    } catch {}

    return NextResponse.json({
      success: true,
      deletedCount,
      message:
        deletedCount === 1
          ? 'Applicant registration permanently deleted.'
          : `Permanently deleted ${deletedCount} applicant registrations.`,
    });
  } catch (error: any) {
    console.error('[Admin Event Registrations DELETE Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error deleting registration(s)' },
      { status: 500 }
    );
  }
}
