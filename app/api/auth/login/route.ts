import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { createSession } from '@/src/lib/auth-neon';

export async function POST(request: NextRequest) {
  try {
    const { Email } = await request.json();
    if (!Email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const cleanEmail = Email.toLowerCase().trim();

    const userRows = await sql`
      SELECT id, email, name, role, university, dept, year
      FROM users
      WHERE LOWER(email) = ${cleanEmail}
    `;

    if (userRows.length === 0) {
      return NextResponse.json({ error: 'No passport found. Please create one first.' }, { status: 404 });
    }

    const user = userRows[0];
    if (user.role === 'admin' || user.role === 'superadmin') {
      return NextResponse.json({ error: 'Admin account detected. Use admin login portal.' }, { status: 403 });
    }

    const token = await createSession(user.id, user.role);

    const response = NextResponse.json({
      success: true,
      user: {
        UserID: user.id,
        Email: user.email,
        FullName: user.name,
      },
    });

    response.cookies.set('sbg_user_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('[Student Login Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
