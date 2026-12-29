import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { createSession, verifyPassword } from '@/src/lib/auth-neon';

export async function POST(request: NextRequest) {
  try {
    const { UserID, Email, Password } = await request.json();
    if (!Email && !UserID) {
      return NextResponse.json({ error: 'Email or UserID required' }, { status: 400 });
    }

    const cleanEmail = Email ? Email.toLowerCase().trim() : '';

    const rows = await sql`
      SELECT id, email, name, role, password_hash
      FROM users
      WHERE (LOWER(email) = ${cleanEmail} OR id = ${UserID || ''})
        AND role IN ('admin', 'superadmin')
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Admin account not found or unauthorized' }, { status: 401 });
    }

    const admin = rows[0];

    // If password provided and hash exists, verify
    if (Password && admin.password_hash) {
      const ok = await verifyPassword(Password, admin.password_hash);
      if (!ok) {
        return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
      }
    }

    const token = await createSession(admin.id, admin.role, 7 * 24 * 60 * 60 * 1000);

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: admin.id,
        UserID: admin.id,
        email: admin.email,
        Email: admin.email,
        name: admin.name,
        FullName: admin.name,
        role: admin.role,
        Role: admin.role,
      },
    });

    response.cookies.set('sbg_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    });

    return response;
  } catch (error: any) {
    console.error('[Admin Login Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
