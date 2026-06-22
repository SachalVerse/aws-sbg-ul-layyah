import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

async function requireAdminFromCookie() {
  const { cookies } = await import('next/headers');
  const { GetItemCommand } = await import('@aws-sdk/client-dynamodb');
  const { unmarshall } = await import('@aws-sdk/util-dynamodb');
  const client = getDynamoDBClient();
  const token = (await cookies()).get('sbg_admin_token')?.value;
  if (!token) return null;
  const result = await client.send(
    new GetItemCommand({
      TableName: TABLE_NAME,
      Key: marshall({ PK: `SESSION#${token}`, SK: 'ADMIN' }),
    })
  );
  if (!result.Item) return null;
  const session = unmarshall(result.Item);
  if (new Date(session.ExpiresAt) < new Date()) return null;
  return session;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdminFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { EventID, UserID } = await request.json();
    if (!EventID || !UserID) {
      return NextResponse.json({ error: 'EventID and UserID required' }, { status: 400 });
    }

    const client = getDynamoDBClient();
    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `EVENT#${EventID}`, SK: `USER#${UserID}` }),
        UpdateExpression: 'SET CheckedIn = :val, CheckedInAt = :at',
        ExpressionAttributeValues: marshall({
          ':val': true,
          ':at': new Date().toISOString(),
        }),
        ConditionExpression: 'attribute_exists(PK) AND attribute_exists(SK)',
      })
    );

    return NextResponse.json({ success: true, message: 'Attendance recorded' });
  } catch (error) {
    if (error instanceof Error && error.name === 'ConditionalCheckFailedException') {
      return NextResponse.json({ error: 'RSVP record not found' }, { status: 404 });
    }
    console.error('[Check-in Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
