import { NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await sql`
      SELECT 
        id,
        name,
        role,
        COALESCE(category, dept, 'Cloud') AS category,
        COALESCE(bg_color, '#ff9900') AS bg_color,
        COALESCE(image_url, photo_url, '') AS image_url,
        COALESCE(linkedin, '') AS linkedin,
        COALESCE(github, '') AS github,
        COALESCE(bio, '') AS bio,
        COALESCE(is_leader, is_lead, FALSE) AS is_leader,
        COALESCE(display_order, sort_order, 0) AS display_order
      FROM team_members
      ORDER BY COALESCE(is_leader, is_lead, FALSE) DESC, COALESCE(display_order, sort_order, 0) ASC, id ASC
    `;

    const leader = rows.find((r: any) => r.is_leader) || rows[0] || null;
    const members = rows.filter((r: any) => r.id !== leader?.id);

    return NextResponse.json({
      success: true,
      leader,
      members,
      all: rows,
    });
  } catch (error: any) {
    console.error('[Public Team API Error]', error);
    return NextResponse.json(
      { error: error.message || 'Error fetching team members' },
      { status: 500 }
    );
  }
}
