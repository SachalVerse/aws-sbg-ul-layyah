import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdminFromCookies, hashPassword } from '@/src/lib/auth-neon';
import crypto from 'crypto';

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const scanners = await sql`
      SELECT 
        u.id, u.email, u.name, u.role, u.created_at,
        COUNT(DISTINCT att.id) AS total_scans,
        COUNT(DISTINCT att.scanner_device_id) AS device_count,
        MAX(att.scanned_at) AS last_active_at,
        ARRAY_AGG(DISTINCT a.event_id) FILTER (WHERE a.event_id IS NOT NULL) AS assigned_events
      FROM users u
      LEFT JOIN event_scanner_assignments a ON u.id = a.user_id
      LEFT JOIN attendance_records att ON u.id = att.scanner_user_id
      WHERE u.role IN ('scanner', 'volunteer', 'event_admin', 'admin')
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `;

    // Also get all events for assignment dropdown
    const allEvents = await sql`SELECT id, title, date, venue FROM events ORDER BY date DESC`;

    return NextResponse.json({
      success: true,
      scanners: scanners.map((s: any) => ({
        id: s.id,
        email: s.email,
        name: s.name,
        role: s.role,
        createdAt: s.created_at,
        totalScans: parseInt(s.total_scans || '0', 10),
        deviceCount: parseInt(s.device_count || '0', 10),
        lastActiveAt: s.last_active_at,
        assignedEvents: s.assigned_events || [],
      })),
      events: allEvents,
    });
  } catch (error: any) {
    console.error('[Admin Scanners GET Error]', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { name, email, password, role, assignedEventIds } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    const roleVal = role || 'scanner';

    // Check if email already exists
    const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${cleanEmail}`;
    if (existing.length > 0) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const userId = `scanner-${crypto.randomBytes(4).toString('hex')}`;

    await sql`
      INSERT INTO users (id, email, name, role, password_hash, created_at, updated_at)
      VALUES (${userId}, ${cleanEmail}, ${cleanName}, ${roleVal}, ${hashedPassword}, NOW(), NOW())
    `;

    // Assign events
    if (Array.isArray(assignedEventIds) && assignedEventIds.length > 0) {
      for (const eventId of assignedEventIds) {
        await sql`
          INSERT INTO event_scanner_assignments (event_id, user_id)
          VALUES (${eventId}, ${userId})
          ON CONFLICT (event_id, user_id) DO NOTHING
        `;
      }
    }

    // Audit log
    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES (
        'SCANNER_ACCOUNT_CREATED',
        ${auth.userId},
        'USER',
        ${userId},
        ${JSON.stringify({ email: cleanEmail, role: roleVal, assignedEventIds })}
      )
    `;

    return NextResponse.json({
      success: true,
      message: `Scanner account for ${cleanName} created successfully.`,
      userId,
    });
  } catch (error: any) {
    console.error('[Admin Scanners POST Error]', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { userId, newPassword, role, assignedEventIds } = await request.json();
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    if (newPassword) {
      const hashed = await hashPassword(newPassword);
      await sql`UPDATE users SET password_hash = ${hashed}, updated_at = NOW() WHERE id = ${userId}`;
    }

    if (role) {
      await sql`UPDATE users SET role = ${role}, updated_at = NOW() WHERE id = ${userId}`;
    }

    if (Array.isArray(assignedEventIds)) {
      await sql`DELETE FROM event_scanner_assignments WHERE user_id = ${userId}`;
      for (const eventId of assignedEventIds) {
        await sql`
          INSERT INTO event_scanner_assignments (event_id, user_id)
          VALUES (${eventId}, ${userId})
          ON CONFLICT (event_id, user_id) DO NOTHING
        `;
      }
    }

    return NextResponse.json({ success: true, message: 'Scanner account updated successfully.' });
  } catch (error: any) {
    console.error('[Admin Scanners PATCH Error]', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    await sql`DELETE FROM users WHERE id = ${userId} AND role IN ('scanner', 'volunteer')`;

    return NextResponse.json({ success: true, message: 'Scanner account removed.' });
  } catch (error: any) {
    console.error('[Admin Scanners DELETE Error]', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
