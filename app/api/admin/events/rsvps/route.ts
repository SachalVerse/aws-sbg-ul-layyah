import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

async function requireAdminFromCookie() {
  const { cookies } = await import('next/headers');
  const { GetItemCommand } = await import('@aws-sdk/client-dynamodb');
  const { marshall, unmarshall: unmar } = await import('@aws-sdk/util-dynamodb');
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
  const session = unmar(result.Item);
  if (new Date(session.ExpiresAt) < new Date()) return null;
  return session;
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireAdminFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const eventId = request.nextUrl.searchParams.get('eventId');
    if (!eventId) {
      return NextResponse.json({ error: 'eventId is required' }, { status: 400 });
    }

    const client = getDynamoDBClient();
    const result = await client.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': { S: `EVENT#${eventId}` },
          ':sk': { S: 'USER#' },
        },
      })
    );

    const rsvps = (result.Items || []).map((item: Record<string, any>) => {
      const u: any = unmarshall(item);
      return {
        UserID: u.SK.replace('USER#', ''),
        FullName: u.FullName,
        Status: u.Status,
        CheckedIn: !!u.CheckedIn,
        CheckedInAt: u.CheckedInAt || null,
        CreatedAt: u.CreatedAt,
      };
    });

    return NextResponse.json({ success: true, rsvps });
  } catch (error) {
    console.error('[Event RSVPs Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
