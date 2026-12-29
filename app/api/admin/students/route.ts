import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const students = await sql`
      SELECT 
        u.id AS "UserID",
        u.id AS "id",
        CONCAT('USER#', u.id) AS "PK",
        u.email AS "Email",
        u.name AS "FullName",
        u.dept AS "Department",
        u.year AS "YearOfStudy",
        u.university AS "University",
        u.role AS "Role",
        u.github AS "GitHub",
        u.linkedin AS "LinkedIn",
        u.created_at AS "CreatedAt",
        COUNT(DISTINCT r.id) AS "RsvpCount",
        COUNT(DISTINCT att.id) AS "AttendedCount"
      FROM users u
      LEFT JOIN event_registrations r ON u.id = r.user_id
      LEFT JOIN attendance_records att ON r.id = att.registration_id
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `;

    return NextResponse.json({ success: true, students });
  } catch (error: any) {
    console.error('[Students List Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { AdminUserID, UserID } = await request.json();
    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    await sql`UPDATE event_registrations SET user_id = NULL WHERE user_id = ${UserID}`.catch(() => undefined);
    await sql`UPDATE attendance_records SET user_id = NULL WHERE user_id = ${UserID}`.catch(() => undefined);
    await sql`DELETE FROM rsvps WHERE user_id = ${UserID}`.catch(() => undefined);
    await sql`DELETE FROM users WHERE id = ${UserID} AND role = 'student'`;

    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES ('STUDENT_DELETED', ${adminId}, 'USER', ${UserID}, '{}')
    `.catch(() => undefined);

    return NextResponse.json({ success: true, message: 'Student account deleted.' });
  } catch (error: any) {
    console.error('[Students Delete Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
