import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { requireAdmin } from '@/src/lib/admin-auth';
import { GetItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';
const PK = 'HERO#CONFIG';
const SK = 'METADATA';

async function getSlides(client: any) {
  const result = await client.send(
    new GetItemCommand({
      TableName: TABLE_NAME,
      Key: marshall({ PK, SK }),
    })
  );
  return result.Item ? unmarshall(result.Item).Slides || [] : [];
}

export async function GET() {
  try {
    const client = getDynamoDBClient();
    const slides = await getSlides(client);

    return NextResponse.json({ success: true, slides });
  } catch (error) {
    console.error('[Hero GET Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, imageS3Url, title, description } = body;

    if (!AdminUserID || !imageS3Url) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, imageS3Url' },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const client = getDynamoDBClient();
    const slides = await getSlides(client);
    const order = slides.length > 0 ? Math.max(...slides.map((s: any) => s.order)) + 1 : 0;

    slides.push({ imageS3Url, title: title || '', description: description || '', order });

    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK, SK }),
        UpdateExpression: 'SET Slides = :slides',
        ExpressionAttributeValues: marshall({ ':slides': slides }),
      })
    );

    return NextResponse.json({ success: true, slides, message: 'Slide added.' });
  } catch (error) {
    console.error('[Hero POST Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, slides } = body;

    if (!AdminUserID || !Array.isArray(slides)) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, slides (array)' },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const reindexed = slides.map((s: any, i: number) => ({ ...s, order: i }));

    const client = getDynamoDBClient();
    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK, SK }),
        UpdateExpression: 'SET Slides = :slides',
        ExpressionAttributeValues: marshall({ ':slides': reindexed }),
      })
    );

    return NextResponse.json({ success: true, slides: reindexed, message: 'Order updated.' });
  } catch (error) {
    console.error('[Hero PATCH Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, imageS3Url } = body;

    if (!AdminUserID || !imageS3Url) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, imageS3Url' },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const client = getDynamoDBClient();
    const slides = await getSlides(client);
    const filtered = slides.filter((s: any) => s.imageS3Url !== imageS3Url);

    const reindexed = filtered.map((s: any, i: number) => ({ ...s, order: i }));

    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK, SK }),
        UpdateExpression: 'SET Slides = :slides',
        ExpressionAttributeValues: marshall({ ':slides': reindexed }),
      })
    );

    return NextResponse.json({ success: true, slides: reindexed, message: 'Slide removed.' });
  } catch (error) {
    console.error('[Hero DELETE Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
