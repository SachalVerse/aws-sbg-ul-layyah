import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/src/lib/auth-neon';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('sbg_user_token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, authenticated: false });
    }

    const user = await getCurrentUser(token);
    if (!user) {
      return NextResponse.json({ success: false, authenticated: false });
    }

    return NextResponse.json({ success: true, authenticated: true, user });
  } catch (error) {
    console.error('[Student Me Error]', error);
    return NextResponse.json({ success: false, authenticated: false });
  }
}
