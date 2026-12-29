import { NextRequest, NextResponse } from 'next/server';
import { requireAdminFromCookies, requireScannerAuth } from '@/src/lib/auth-neon';
import sql from '@/src/lib/db';

export async function GET(request: NextRequest) {
  try {
    let auth: { allowed: boolean; userId?: string; error?: string } = await requireAdminFromCookies();
    if (!auth.allowed) {
      auth = await requireScannerAuth(request);
    }
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const userRows = await sql`
      SELECT id, email, name, role FROM users WHERE id = ${auth.userId}
    `;

    const user = userRows[0];
    if (!user) {
      return NextResponse.json({ error: 'User record not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        UserID: user.id,
        Email: user.email,
        FullName: user.name,
        Role: user.role,
      },
    });
  } catch (error: any) {
    console.error('[Admin Me Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
