import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

async function checkAdmin(request: NextRequest, bodyAdminId?: string) {
  const cookieAuth = await requireAdminFromCookies();
  if (cookieAuth.allowed) return cookieAuth;

  const headerAdminId = request.headers.get('x-admin-id') || bodyAdminId;
  if (headerAdminId) {
    return await requireAdmin(headerAdminId);
  }

  return { allowed: false, error: 'Unauthorized: Admin authentication required' };
}

export async function GET(request: NextRequest) {
  try {
    const auth = await checkAdmin(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const vouchers = await sql`
      SELECT 
        id,
        code,
        title,
        voucher_type,
        discount_pct,
        status,
        assigned_to_user_id,
        assigned_to_email,
        assigned_to_name,
        assigned_at,
        expires_at,
        created_at
      FROM vouchers
      ORDER BY created_at DESC
    `;

    // Metrics calculation
    const total = vouchers.length;
    const available = vouchers.filter((v: any) => v.status === 'Available').length;
    const assigned = vouchers.filter((v: any) => v.status === 'Assigned').length;
    const redeemed = vouchers.filter((v: any) => v.status === 'Redeemed').length;

    // Fetch top students by verified attendance for smart bulk allocation
    const topStudents = await sql`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.dept,
        u.year,
        COUNT(DISTINCT att.id) AS attended_count
      FROM users u
      LEFT JOIN event_registrations r ON u.id = r.user_id
      LEFT JOIN attendance_records att ON r.id = att.registration_id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY attended_count DESC, u.created_at ASC
      LIMIT 20
    `;

    return NextResponse.json({
      success: true,
      vouchers,
      stats: { total, available, assigned, redeemed },
      topStudents,
    });
  } catch (error: any) {
    console.error('[Admin Vouchers GET Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const adminUserId = (auth as any).userId || (auth as any).user?.id || body.AdminUserID || 'admin-1';

    const {
      title = 'AWS 50% Certification Exam Voucher',
      voucher_type = 'AWS_EXAM_50',
      discount_pct = 50,
      count = 10,
      code_prefix = 'AWS-50-LAYYAH-',
      expires_at = null,
    } = body;

    const generateCount = Math.min(Math.max(parseInt(count, 10) || 1, 1), 200);
    const cleanPrefix = (code_prefix || 'AWS-VOUCHER-').trim().toUpperCase();

    const generatedVouchers: any[] = [];
    const timestamp = Date.now();

    for (let i = 0; i < generateCount; i++) {
      const randomPart1 = crypto.randomBytes(2).toString('hex').toUpperCase();
      const randomPart2 = crypto.randomBytes(2).toString('hex').toUpperCase();
      const code = `${cleanPrefix}${randomPart1}-${randomPart2}`;
      const id = `vch-${timestamp}-${i}-${randomPart1}`;

      generatedVouchers.push({
        id,
        code,
        title,
        voucher_type,
        discount_pct: parseInt(discount_pct, 10) || 50,
        status: 'Available',
        expires_at: expires_at ? new Date(expires_at).toISOString() : null,
      });
    }

    // Insert into vouchers table
    for (const v of generatedVouchers) {
      await sql`
        INSERT INTO vouchers (
          id, code, title, voucher_type, discount_pct, status, expires_at, created_by, created_at
        ) VALUES (
          ${v.id}, ${v.code}, ${v.title}, ${v.voucher_type}, ${v.discount_pct}, 'Available',
          ${v.expires_at}, ${adminUserId}, NOW()
        )
      `;
    }

    try { revalidatePath('/', 'layout'); } catch {}

    return NextResponse.json({
      success: true,
      message: `Successfully generated ${generateCount} voucher codes.`,
      generatedCount: generateCount,
      vouchers: generatedVouchers,
    });
  } catch (error: any) {
    console.error('[Admin Vouchers POST Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const adminUserId = (auth as any).userId || (auth as any).user?.id || body.AdminUserID || 'admin-1';

    const { action, voucherId, studentId, studentEmail, studentName, voucherType, limitCount } = body;

    // ACTION: Assign single voucher
    if (action === 'assign') {
      if (!voucherId || !studentEmail) {
        return NextResponse.json({ error: 'voucherId and studentEmail are required' }, { status: 400 });
      }

      await sql`
        UPDATE vouchers
        SET 
          status = 'Assigned',
          assigned_to_user_id = ${studentId || null},
          assigned_to_email = ${studentEmail},
          assigned_to_name = ${studentName || studentEmail},
          assigned_at = NOW()
        WHERE id = ${voucherId}
      `;

      return NextResponse.json({ success: true, message: `Voucher assigned to ${studentEmail}.` });
    }

    // ACTION: Smart Bulk Assign to Top Active Students
    if (action === 'bulk_assign_top') {
      const topCount = Math.min(Math.max(parseInt(limitCount, 10) || 5, 1), 50);

      // Get available vouchers of matching type (or any available)
      const availableVouchers = await sql`
        SELECT id, code, title 
        FROM vouchers 
        WHERE status = 'Available'
        ORDER BY created_at ASC
        LIMIT ${topCount}
      `;

      if (availableVouchers.length === 0) {
        return NextResponse.json({ error: 'No available vouchers in inventory. Generate vouchers first.' }, { status: 400 });
      }

      // Get top students who don't currently have an active voucher
      const topStudents = await sql`
        SELECT 
          u.id, u.name, u.email, COUNT(DISTINCT att.id) AS attended_count
        FROM users u
        LEFT JOIN event_registrations r ON u.id = r.user_id
        LEFT JOIN attendance_records att ON r.id = att.registration_id
        LEFT JOIN vouchers v ON v.assigned_to_user_id = u.id AND v.status = 'Assigned'
        WHERE u.role = 'student' AND v.id IS NULL
        GROUP BY u.id
        ORDER BY attended_count DESC, u.created_at ASC
        LIMIT ${availableVouchers.length}
      `;

      let assignedCount = 0;
      for (let i = 0; i < Math.min(availableVouchers.length, topStudents.length); i++) {
        const v = availableVouchers[i];
        const s = topStudents[i];

        await sql`
          UPDATE vouchers
          SET 
            status = 'Assigned',
            assigned_to_user_id = ${s.id},
            assigned_to_email = ${s.email},
            assigned_to_name = ${s.name},
            assigned_at = NOW()
          WHERE id = ${v.id}
        `;
        assignedCount++;
      }

      return NextResponse.json({
        success: true,
        message: `Successfully allocated ${assignedCount} vouchers to top active chapter builders.`,
        assignedCount,
      });
    }

    // ACTION: Revoke voucher
    if (action === 'revoke') {
      if (!voucherId) return NextResponse.json({ error: 'voucherId is required' }, { status: 400 });

      await sql`
        UPDATE vouchers
        SET status = 'Revoked'
        WHERE id = ${voucherId}
      `;

      return NextResponse.json({ success: true, message: 'Voucher revoked.' });
    }

    // ACTION: Mark as redeemed
    if (action === 'redeem') {
      if (!voucherId) return NextResponse.json({ error: 'voucherId is required' }, { status: 400 });

      await sql`
        UPDATE vouchers
        SET status = 'Redeemed'
        WHERE id = ${voucherId}
      `;

      return NextResponse.json({ success: true, message: 'Voucher status marked as Redeemed.' });
    }

    return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 });
  } catch (error: any) {
    console.error('[Admin Vouchers PATCH Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const adminUserId = (auth as any).userId || (auth as any).user?.id || body.AdminUserID || 'admin-1';

    const { voucherId, deleteRevoked } = body;

    if (deleteRevoked) {
      await sql`DELETE FROM vouchers WHERE status IN ('Revoked', 'Redeemed')`;
      return NextResponse.json({ success: true, message: 'Cleaned up revoked and redeemed vouchers.' });
    }

    if (!voucherId) {
      return NextResponse.json({ error: 'voucherId is required' }, { status: 400 });
    }

    await sql`DELETE FROM vouchers WHERE id = ${voucherId}`;

    return NextResponse.json({ success: true, message: 'Voucher deleted from system.' });
  } catch (error: any) {
    console.error('[Admin Vouchers DELETE Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
