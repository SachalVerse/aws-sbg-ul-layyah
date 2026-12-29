import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { UserID, Title, Description, ImageUrl, ProjectUrl, Tags } = body;

    if (!UserID || !Title) {
      return NextResponse.json(
        { error: 'Missing required fields: UserID, Title' },
        { status: 400 }
      );
    }

    const cleanUserId = UserID.replace('USER#', '');

    const result = await sql`
      INSERT INTO portfolio_projects (
        user_id, title, description, image_url, project_url, tags, created_at, updated_at
      )
      VALUES (
        ${cleanUserId}, ${Title}, ${Description || ''}, ${ImageUrl || ''}, ${ProjectUrl || ''},
        ${Tags || []}, NOW(), NOW()
      )
      RETURNING id
    `;

    return NextResponse.json({
      success: true,
      projectId: result[0]?.id,
      message: 'Portfolio record saved.',
    });
  } catch (error: any) {
    console.error('[Portfolio Upload Error]', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
