import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || '';

    const registrations = eventId
      ? await sql`
          SELECT
            r.id,
            r.event_id,
            e.title AS event_title,
            r.full_name,
            r.email,
            r.phone,
            r.gender,
            r.cnic,
            r.university,
            r.department,
            r.approval_status,
            r.rejection_reason,
            r.ticket_issued,
            r.payment_amount,
            r.payment_method,
            r.payment_slip_url,
            r.payment_status,
            r.whatsapp_notified,
            r.created_at,
            t.ticket_token,
            a.scanned_at AS checked_in_at
          FROM event_registrations r
          LEFT JOIN events e ON r.event_id = e.id
          LEFT JOIN event_tickets t ON r.id = t.registration_id
          LEFT JOIN attendance_records a ON r.id = a.registration_id AND a.is_conflict = FALSE
          WHERE r.event_id = ${eventId}
          ORDER BY
            CASE r.approval_status
              WHEN 'Pending' THEN 1
              WHEN 'Approved' THEN 2
              WHEN 'Rejected' THEN 3
              ELSE 4
            END,
            r.created_at DESC
        `
      : await sql`
          SELECT
            r.id,
            r.event_id,
            e.title AS event_title,
            r.full_name,
            r.email,
            r.phone,
            r.gender,
            r.cnic,
            r.university,
            r.department,
            r.approval_status,
            r.rejection_reason,
            r.ticket_issued,
            r.payment_amount,
            r.payment_method,
            r.payment_slip_url,
            r.payment_status,
            r.whatsapp_notified,
            r.created_at,
            t.ticket_token,
            a.scanned_at AS checked_in_at
          FROM event_registrations r
          LEFT JOIN events e ON r.event_id = e.id
          LEFT JOIN event_tickets t ON r.id = t.registration_id
          LEFT JOIN attendance_records a ON r.id = a.registration_id AND a.is_conflict = FALSE
          ORDER BY
            CASE r.approval_status
              WHEN 'Pending' THEN 1
              WHEN 'Approved' THEN 2
              WHEN 'Rejected' THEN 3
              ELSE 4
            END,
            r.created_at DESC
        `;

    const events = await sql`
      SELECT id, title, status, registration_fee FROM events ORDER BY date ASC, created_at DESC
    `;

    const total = registrations.length;
    const approved = registrations.filter((r: any) => r.approval_status === 'Approved').length;
    const pending = registrations.filter((r: any) => r.approval_status === 'Pending').length;
    const rejected = registrations.filter((r: any) => r.approval_status === 'Rejected').length;
    const checkedIn = registrations.filter((r: any) => Boolean(r.checked_in_at)).length;

    return NextResponse.json({
      success: true,
      metrics: { total, approved, pending, rejected, checkedIn },
      events,
      registrations,
    });
  } catch (error: any) {
    console.error('[Admin Registrations Hub GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error loading registrations' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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
        { error: 'At least one registrationId is required for deletion.' },
        { status: 400 }
      );
    }

    let deletedCount = 0;

    for (const regId of ids) {
      const existing = await sql`
        SELECT id, event_id, user_id, full_name, email, approval_status
        FROM event_registrations
        WHERE id = ${regId}
        LIMIT 1
      `;

      if (existing.length === 0) continue;
      const rec = existing[0];

      // Safely cascade-delete attendance logs and issued QR tickets before deleting registration
      await sql`DELETE FROM attendance_records WHERE registration_id = ${regId}`.catch(
        () => undefined
      );
      await sql`DELETE FROM event_tickets WHERE registration_id = ${regId}`.catch(
        () => undefined
      );
      await sql`DELETE FROM event_registrations WHERE id = ${regId}`;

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
          ? 'Applicant registration and associated ticket/check-in records deleted.'
          : `Deleted ${deletedCount} registrations and their associated ticket/check-in records.`,
    });
  } catch (error: any) {
    console.error('[Admin Registrations DELETE Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error deleting registration(s)' },
      { status: 500 }
    );
  }
}
