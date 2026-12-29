import { NextResponse } from 'next/server';
import { deleteSession } from '@/src/lib/auth-neon';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('sbg_user_token')?.value;

    if (token) {
      await deleteSession(token);
    }

    const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
    response.cookies.set('sbg_user_token', '', { httpOnly: true, path: '/', maxAge: 0 });
    return response;
  } catch (error) {
    console.error('[Student Logout Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
