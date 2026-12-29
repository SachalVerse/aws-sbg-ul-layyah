import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, Title, Content } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    if (!Title || !Content) {
      return NextResponse.json({ error: 'Title and Content are required' }, { status: 400 });
    }

    const newsId = `news-${crypto.randomBytes(4).toString('hex')}`;
    await sql`
      INSERT INTO news (id, title, content, author_id, published, created_at, updated_at)
      VALUES (${newsId}, ${Title}, ${Content}, ${adminId}, TRUE, NOW(), NOW())
    `;

    try { revalidatePath('/', 'layout'); } catch {}

    return NextResponse.json({ success: true, newsId, message: 'News article published.' });
  } catch (error: any) {
    console.error('[News Create Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const rows = await sql`
      SELECT id, title, content, image_url, created_at AS "PublishDate", published
      FROM news
      ORDER BY created_at DESC
    `;

    const mapped = rows.map((n: any) => ({
      PK: `NEWS#${n.id}`,
      SK: 'METADATA',
      NewsID: n.id,
      Title: n.title,
      Content: n.content,
      PublishDate: n.PublishDate,
    }));

    return NextResponse.json({ success: true, news: mapped });
  } catch (error: any) {
    console.error('[News List Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, NewsID, Title, Content } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const cleanId = (NewsID || '').replace('NEWS#', '');
    if (!cleanId) {
      return NextResponse.json({ error: 'NewsID is required' }, { status: 400 });
    }

    await sql`
      UPDATE news
      SET 
        title = COALESCE(${Title || null}, title),
        content = COALESCE(${Content || null}, content),
        updated_at = NOW()
      WHERE id = ${cleanId}
    `;

    try { revalidatePath('/', 'layout'); } catch {}

    return NextResponse.json({ success: true, message: 'News updated.' });
  } catch (error: any) {
    console.error('[News Update Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, NewsID } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const cleanId = (NewsID || '').replace('NEWS#', '');
    if (!cleanId) {
      return NextResponse.json({ error: 'NewsID is required' }, { status: 400 });
    }

    await sql`DELETE FROM news WHERE id = ${cleanId}`;

    try { revalidatePath('/', 'layout'); } catch {}

    return NextResponse.json({ success: true, message: 'News deleted.' });
  } catch (error: any) {
    console.error('[News Delete Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
