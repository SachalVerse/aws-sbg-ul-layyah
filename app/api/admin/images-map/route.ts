import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';
import { getSiteCms, saveSiteCms } from '@/src/lib/public-cms';

export const dynamic = 'force-dynamic';

const STATIC_MAP = [
  {
    page: '/',
    pageName: 'Homepage',
    areas: [
      {
        name: 'Hero Background',
        images: ['/images/uol/uol-7-1794155308337.jpg'],
        type: 'static',
      },
      {
        name: 'Chief Guest / Guest of Honour Portrait',
        images: ['/images/uol/uol-3-1792864207423.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/about',
    pageName: 'About',
    areas: [
      {
        name: 'Campus Infrastructure Banner',
        images: ['/images/uol/uol-7-1794155308337.jpg'],
        type: 'static',
      },
      {
        name: 'Cloud Lab Showcase Photo',
        images: ['/images/uol/uol-2-1792864207265.jpg'],
        type: 'static',
      },
      {
        name: 'Workshop Collaboration Photo',
        images: ['/images/uol/uol-6-1794155307940.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/events',
    pageName: 'Events',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/uol/uol-1-1792864203281.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/team',
    pageName: 'Team',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/uol/uol-4-1792864209149.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/learning-hub',
    pageName: 'Learning Hub',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/uol/uol-2-1792864207265.jpg'],
        type: 'static',
      },
      {
        name: 'Hands-on Coding Banner',
        images: ['/images/uol/uol-6-1794155307940.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/contact',
    pageName: 'Contact',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/uol/uol-7-1794155308337.jpg'],
        type: 'static',
      },
    ],
  },
];

export async function GET() {
  try {
    const [cms, overrideRows] = await Promise.all([
      getSiteCms(),
      sql`SELECT key, cloudinary_url FROM image_overrides`,
    ]);

    const overrides: Record<string, string> = {};
    for (const r of overrideRows) {
      overrides[r.key] = r.cloudinary_url;
    }

    const pages = STATIC_MAP.map((p) => {
      const page = JSON.parse(JSON.stringify(p));
      if (page.page === '/') {
        page.areas[0].images = [
          cms.registration.heroBackgroundUrl || '/images/uol/uol-7-1794155308337.jpg',
        ];
      }
      for (const a of page.areas) {
        const key = `${page.pageName}|${a.name}`;
        if (overrides[key]) {
          a.images = [overrides[key]];
          a.type = 'custom';
        }
      }
      return page;
    });

    return NextResponse.json({ success: true, pages, unusedImages: [] });
  } catch (error: any) {
    console.error('[Images Map Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const body = await request.json();
    const { areaKey, imageUrl } = body;

    if (!areaKey || !imageUrl) {
      return NextResponse.json({ error: 'Missing areaKey or imageUrl' }, { status: 400 });
    }

    await sql`
      INSERT INTO image_overrides (key, cloudinary_url, updated_at)
      VALUES (${areaKey}, ${imageUrl}, NOW())
      ON CONFLICT (key) DO UPDATE
      SET cloudinary_url = EXCLUDED.cloudinary_url, updated_at = NOW()
    `;

    if (areaKey === 'Homepage|Hero Background') {
      const cms = await getSiteCms();
      await saveSiteCms({
        registration: {
          ...cms.registration,
          heroBackgroundUrl: imageUrl,
        },
      });
    }

    try {
      revalidatePath('/', 'layout');
    } catch {}

    return NextResponse.json({ success: true, message: 'Image override updated live!' });
  } catch (error: any) {
    console.error('[Images Map PATCH Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
