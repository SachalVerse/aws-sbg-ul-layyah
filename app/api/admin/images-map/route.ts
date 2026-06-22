import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const STATIC_MAP = [
  {
    page: '/',
    pageName: 'Homepage',
    areas: [
      {
        name: 'Hero Carousel (slides from admin)',
        images: [] as string[],
        type: 'dynamic',
      },
    ],
  },
  {
    page: '/learning-hub',
    pageName: 'Learning Hub',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/cloud-tech.jpg'],
        type: 'static',
      },
      {
        name: 'Path cards',
        images: ['/images/cloud-tech.jpg', '/images/coding.jpg', '/images/workshop.jpg'],
        type: 'static',
      },
      {
        name: 'Recommended section background',
        images: ['/images/workshop.jpg'],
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
        images: ['/images/workshop.jpg'],
        type: 'static',
      },
      {
        name: 'Schedule section background',
        images: ['/images/workshop.jpg'],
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
        images: ['/images/campus.jpg'],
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
        images: ['/images/team-collab.jpg'],
        type: 'static',
      },
    ],
  },
  {
    page: '/passport-gateway',
    pageName: 'Passport Gateway',
    areas: [
      {
        name: 'Hero background',
        images: ['/images/cloud-tech.jpg'],
        type: 'static',
      },
      {
        name: 'Benefits section background',
        images: ['/images/coding.jpg'],
        type: 'static',
      },
    ],
  },
];

async function getOverrides(client: any): Promise<Record<string, string>> {
  try {
    const result = await client.send(
      new GetItemCommand({
        TableName: 'LayyahSBG_Data',
        Key: marshall({ PK: 'IMG_MAP#CONFIG', SK: 'OVERRIDES' }),
      })
    );
    return result.Item ? unmarshall(result.Item).Overrides || {} : {};
  } catch {
    return {};
  }
}

export async function GET() {
  try {
    const client = getDynamoDBClient();

    const heroResult = await client.send(
      new GetItemCommand({
        TableName: 'LayyahSBG_Data',
        Key: marshall({ PK: 'HERO#CONFIG', SK: 'METADATA' }),
      })
    );

    const heroSlides: any[] = heroResult.Item ? unmarshall(heroResult.Item).Slides || [] : [];
    const heroImages = heroSlides.map((s: any) => s.imageS3Url).filter(Boolean);

    const overrides = await getOverrides(client);

    const pages = STATIC_MAP.map((p) => {
      const page = JSON.parse(JSON.stringify(p));
      if (page.page === '/') {
        page.areas[0].images = heroImages;
        page.areas[0].type = heroImages.length > 0 ? 'dynamic' : 'static';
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

    const unused = ['/images/hero-bg.jpg'];
    const allStatic = new Set<string>();
    for (const p of STATIC_MAP) {
      for (const a of p.areas) {
        for (const img of a.images) {
          allStatic.add(img);
        }
      }
    }
    const unusedImages = unused.filter((img) => !allStatic.has(img));

    return NextResponse.json({ success: true, pages, unusedImages });
  } catch (error) {
    console.error('[Images Map Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { areaKey, imageUrl } = body;

    if (!areaKey || !imageUrl) {
      return NextResponse.json({ error: 'Missing areaKey or imageUrl' }, { status: 400 });
    }

    const client = getDynamoDBClient();
    const overrides = await getOverrides(client);
    overrides[areaKey] = imageUrl;

    await client.send(
      new UpdateItemCommand({
        TableName: 'LayyahSBG_Data',
        Key: marshall({ PK: 'IMG_MAP#CONFIG', SK: 'OVERRIDES' }),
        UpdateExpression: 'SET Overrides = :overrides',
        ExpressionAttributeValues: marshall({ ':overrides': overrides }),
      })
    );

    return NextResponse.json({ success: true, message: 'Image updated.' });
  } catch (error) {
    console.error('[Images Map PATCH Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
