import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import bcrypt from 'bcryptjs';
import { createSession } from '@/src/lib/auth-neon';

export async function POST(request: NextRequest) {
  try {
    const { UserID, Email, Password } = await request.json();
    const identifier = (UserID || Email || '').trim().toLowerCase();

    if (!identifier || !Password) {
      return NextResponse.json(
        { error: 'Email/UserID and Password required' },
        { status: 400 }
      );
    }

    // Look up user by id or email
    const users = await sql`
      SELECT id, email, name, role, password_hash
      FROM users
      WHERE LOWER(id) = ${identifier} OR LOWER(email) = ${identifier}
    `;

    if (users.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = users[0];
    const role = (user.role || '').toLowerCase();
    const validRoles = ['admin', 'superadmin', 'event_admin', 'volunteer', 'scanner'];

    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Access denied: Authorized Scanner Volunteer or Admin role required' },
        { status: 403 }
      );
    }

    if (!user.password_hash) {
      return NextResponse.json(
        { error: 'No password configured for this account. Contact chapter administrator.' },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(Password.trim(), user.password_hash);
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create session token
    const token = await createSession(user.id, user.role);

    const response = NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        UserID: user.id,
        email: user.email,
        Email: user.email,
        name: user.name,
        FullName: user.name,
        role: user.role,
        Role: user.role,
      },
    });

    response.cookies.set('sbg_scanner_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('[Scanner Login Error]', error);
    return NextResponse.json(
      { error: error?.message || 'Authentication failed' },
      { status: 500 }
    );
  }
}
