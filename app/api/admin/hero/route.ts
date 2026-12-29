import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import { getSiteCms, saveSiteCms } from '@/src/lib/public-cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [rows, cms] = await Promise.all([
      sql`
        SELECT id, image_url AS "imageS3Url", title, description, slide_order AS "order", active
        FROM hero_slides
        WHERE active = TRUE
        ORDER BY slide_order ASC
      `,
      getSiteCms(),
    ]);

    return NextResponse.json({
      success: true,
      slides: rows,
      heroBackgroundUrl: cms.registration.heroBackgroundUrl,
    });
  } catch (error: any) {
    console.error('[Hero GET Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, imageS3Url, title, description, setAsPrimary } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    if (!imageS3Url) {
      return NextResponse.json({ error: 'Missing required field: imageS3Url' }, { status: 400 });
    }

    if (setAsPrimary !== false) {
      const cms = await getSiteCms();
      await saveSiteCms({
        registration: {
          ...cms.registration,
          heroBackgroundUrl: imageS3Url,
        },
      });
    }

    const maxOrderRes = await sql`SELECT COALESCE(MAX(slide_order), -1) AS max_order FROM hero_slides`;
    const nextOrder = (maxOrderRes[0]?.max_order ?? -1) + 1;

    await sql`
      INSERT INTO hero_slides (image_url, title, description, slide_order, active, created_at)
      VALUES (${imageS3Url}, ${title || ''}, ${description || ''}, ${nextOrder}, TRUE, NOW())
    `;

    const slides = await sql`
      SELECT id, image_url AS "imageS3Url", title, description, slide_order AS "order"
      FROM hero_slides WHERE active = TRUE ORDER BY slide_order ASC
    `;

    try {
      revalidatePath('/', 'layout');
    } catch {}

    return NextResponse.json({
      success: true,
      slides,
      heroBackgroundUrl: imageS3Url,
      message: 'Active Homepage Hero Background updated!',
    });
  } catch (error: any) {
    console.error('[Hero POST Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, slides, heroBackgroundUrl } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    if (heroBackgroundUrl) {
      const cms = await getSiteCms();
      await saveSiteCms({
        registration: {
          ...cms.registration,
          heroBackgroundUrl,
        },
      });
    }

    if (Array.isArray(slides)) {
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        const imgUrl = s.imageS3Url || s.image_url;
        if (s.id) {
          await sql`
            UPDATE hero_slides 
            SET 
              slide_order = ${i},
              title = ${s.title !== undefined ? s.title : sql`title`},
              description = ${s.description !== undefined ? s.description : sql`description`},
              image_url = ${imgUrl !== undefined ? imgUrl : sql`image_url`}
            WHERE id = ${s.id}
          `;
        } else if (imgUrl) {
          await sql`
            UPDATE hero_slides 
            SET 
              slide_order = ${i},
              title = ${s.title !== undefined ? s.title : sql`title`},
              description = ${s.description !== undefined ? s.description : sql`description`}
            WHERE image_url = ${imgUrl}
          `;
        }
      }
      if (!heroBackgroundUrl && slides[0]?.imageS3Url) {
        const cms = await getSiteCms();
        await saveSiteCms({
          registration: {
            ...cms.registration,
            heroBackgroundUrl: slides[0].imageS3Url,
          },
        });
      }
    }

    const updatedRows = await sql`
      SELECT id, image_url AS "imageS3Url", title, description, slide_order AS "order", active
      FROM hero_slides
      WHERE active = TRUE
      ORDER BY slide_order ASC
    `;

    try {
      revalidatePath('/', 'layout');
    } catch {}

    return NextResponse.json({
      success: true,
      slides: updatedRows,
      message: 'Homepage Hero Background updated.',
    });
  } catch (error: any) {
    console.error('[Hero PATCH Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, imageS3Url, id } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    if (id) {
      await sql`DELETE FROM hero_slides WHERE id = ${id}`;
    } else if (imageS3Url) {
      await sql`DELETE FROM hero_slides WHERE image_url = ${imageS3Url}`;
    }

    const slides = await sql`
      SELECT id, image_url AS "imageS3Url", title, description, slide_order AS "order"
      FROM hero_slides WHERE active = TRUE ORDER BY slide_order ASC
    `;

    try {
      revalidatePath('/', 'layout');
    } catch {}

    return NextResponse.json({ success: true, slides, message: 'Saved image removed.' });
  } catch (error: any) {
    console.error('[Hero DELETE Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
