import { NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { DeleteItemCommand } from '@aws-sdk/client-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST() {
  try {
    const { cookies } = await import('next/headers');
    const token = (await cookies()).get('sbg_user_token')?.value;

    if (token) {
      const client = getDynamoDBClient();
      await client.send(new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `SESSION#${token}` }, SK: { S: 'STUDENT' } },
      }));
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set('sbg_user_token', '', { httpOnly: true, path: '/', maxAge: 0 });
    return response;
  } catch (error) {
    console.error('[Student Logout Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
