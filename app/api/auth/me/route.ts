import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/src/lib/student-auth';

export async function GET() {
  try {
    const { cookies } = await import('next/headers');
    const token = (await cookies()).get('sbg_user_token')?.value;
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
