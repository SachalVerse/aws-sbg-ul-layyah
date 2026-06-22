import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { requireAdmin } from '@/src/lib/admin-auth';
import { PutItemCommand, QueryCommand, UpdateItemCommand, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, Title, Content } = body;

    if (!AdminUserID || !Title || !Content) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, Title, Content' },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });

    const newsId = randomUUID();
    const client = getDynamoDBClient();

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `NEWS#${newsId}`,
          SK: 'METADATA',
          Title,
          Content,
          PublishDate: new Date().toISOString(),
        }),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      })
    );

    return NextResponse.json({ success: true, newsId, message: 'News article published.' });
  } catch (error) {
    console.error('[News Create Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'begins_with(PK, :prefix) AND SK = :sk',
        ExpressionAttributeValues: marshall({ ':prefix': 'NEWS#', ':sk': 'METADATA' }),
        ScanIndexForward: false,
      })
    );

    const items = (result.Items || []).map((item: any) => unmarshall(item));
    return NextResponse.json({ success: true, news: items });
  } catch (error) {
    console.error('[News List Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, NewsID, Title, Content } = body;

    if (!AdminUserID || !NewsID) {
      return NextResponse.json({ error: 'Missing AdminUserID or NewsID' }, { status: 400 });
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });

    const client = getDynamoDBClient();
    const updateExpr: string[] = [];
    const attrValues: Record<string, any> = {};
    const attrNames: Record<string, string> = {};

    if (Title) { updateExpr.push('#title = :title'); attrValues[':title'] = Title; attrNames['#title'] = 'Title'; }
    if (Content) { updateExpr.push('#content = :content'); attrValues[':content'] = Content; attrNames['#content'] = 'Content'; }

    if (updateExpr.length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
    }

    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `NEWS#${NewsID}`, SK: 'METADATA' }),
        UpdateExpression: `SET ${updateExpr.join(', ')}`,
        ExpressionAttributeValues: marshall(attrValues),
        ExpressionAttributeNames: attrNames,
      })
    );

    return NextResponse.json({ success: true, message: 'News updated.' });
  } catch (error) {
    console.error('[News Update Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, NewsID } = body;

    if (!AdminUserID || !NewsID) {
      return NextResponse.json({ error: 'Missing AdminUserID or NewsID' }, { status: 400 });
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });

    const client = getDynamoDBClient();
    await client.send(
      new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `NEWS#${NewsID}`, SK: 'METADATA' }),
      })
    );

    return NextResponse.json({ success: true, message: 'News deleted.' });
  } catch (error) {
    console.error('[News Delete Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
