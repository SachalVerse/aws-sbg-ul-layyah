import { NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function GET() {
  try {
    const { cookies } = await import('next/headers');
    const token = (await cookies()).get('sbg_admin_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const client = getDynamoDBClient();
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `SESSION#${token}` }, SK: { S: 'ADMIN' } },
      })
    );

    if (!result.Item) {
      return NextResponse.json({ error: 'Session expired' }, { status: 401 });
    }

    const session = unmarshall(result.Item);
    if (new Date(session.ExpiresAt) < new Date()) {
      await client.send(new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `SESSION#${token}` }, SK: { S: 'ADMIN' } },
      }));
      return NextResponse.json({ error: 'Session expired' }, { status: 401 });
    }

    return NextResponse.json({ success: true, user: { UserID: session.UserID, Email: session.Email } });
  } catch (error) {
    console.error('[Admin Me Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
