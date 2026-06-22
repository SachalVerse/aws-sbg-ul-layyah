import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const { UserID, Email } = await request.json();
    if (!UserID || !Email) {
      return NextResponse.json({ error: 'UserID and Email required' }, { status: 400 });
    }

    const client = getDynamoDBClient();
    const pk = `USER#${UserID}`;
    const sk = 'PROFILE';

    const result = await client.send(
      new GetItemCommand({ TableName: TABLE_NAME, Key: { PK: { S: pk }, SK: { S: sk } } })
    );

    if (!result.Item) {
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }

    const profile = unmarshall(result.Item);
    if (profile.Role !== 'Admin') {
      return NextResponse.json({ error: 'Not authorized as admin' }, { status: 403 });
    }
    if (profile.Email !== Email) {
      return NextResponse.json({ error: 'Email does not match' }, { status: 401 });
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `SESSION#${token}`,
          SK: 'ADMIN',
          UserID,
          Email,
          CreatedAt: new Date().toISOString(),
          ExpiresAt: expiresAt,
        }),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      })
    );

    const response = NextResponse.json({ success: true, user: { UserID, Email, FullName: profile.FullName } });
    response.cookies.set('sbg_admin_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    });

    return response;
  } catch (error) {
    console.error('[Admin Login Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
