import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'userId query parameter required' }, { status: 400 });
    }

    const cleanUserId = userId.replace('USER#', '');

    const rows = await sql`
      SELECT 
        id, email, name, role, dept, year, university, github, linkedin, avatar_url, created_at
      FROM users
      WHERE id = ${cleanUserId} OR email = ${cleanUserId}
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const u = rows[0];
    const profile = {
      UserID: u.id,
      Email: u.email,
      FullName: u.name,
      Department: u.dept,
      YearOfStudy: u.year,
      University: u.university,
      GitHub: u.github,
      LinkedIn: u.linkedin,
      Role: u.role,
      AvatarUrl: u.avatar_url,
    };

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error('[Profile GET Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
