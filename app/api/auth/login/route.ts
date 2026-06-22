import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const { Email } = await request.json();
    if (!Email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const client = getDynamoDBClient();
    const UserID = Email.replace(/[^a-zA-Z0-9]/g, '-');
    const pk = `USER#${UserID}`;
    const sk = 'PROFILE';

    const result = await client.send(
      new GetItemCommand({ TableName: TABLE_NAME, Key: { PK: { S: pk }, SK: { S: sk } } })
    );

    if (!result.Item) {
      return NextResponse.json({ error: 'No passport found. Please create one first.' }, { status: 404 });
    }

    const profile = unmarshall(result.Item);
    if (profile.Role && profile.Role === 'Admin') {
      return NextResponse.json({ error: 'Use admin login instead' }, { status: 403 });
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `SESSION#${token}`,
          SK: 'STUDENT',
          UserID,
          Email,
          CreatedAt: new Date().toISOString(),
          ExpiresAt: expiresAt,
        }),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      })
    );

    const response = NextResponse.json({
      success: true,
      user: { UserID, Email, FullName: profile.FullName },
    });
    response.cookies.set('sbg_user_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 604800,
    });

    return response;
  } catch (error) {
    if (error instanceof Error && error.name === 'ConditionalCheckFailedException') {
      return NextResponse.json({ error: 'Session already exists' }, { status: 409 });
    }
    console.error('[Student Login Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
