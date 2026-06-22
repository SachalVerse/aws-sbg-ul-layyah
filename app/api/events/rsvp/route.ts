import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { EventID, UserID, FullName, Status } = body;

    if (!EventID || !UserID || !FullName) {
      return NextResponse.json(
        { error: 'Missing required fields: EventID, UserID, FullName' },
        { status: 400 }
      );
    }

    const rsvpStatus = Status === 'Waitlist' ? 'Waitlist' : 'RSVP';

    const client = getDynamoDBClient();

    const item = {
      PK: `EVENT#${EventID}`,
      SK: `USER#${UserID}`,
      FullName,
      Status: rsvpStatus,
      CreatedAt: new Date().toISOString(),
    };

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall(item),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      })
    );

    return NextResponse.json({
      success: true,
      message: `RSVP recorded as ${rsvpStatus}`,
      eventId: EventID,
      userId: UserID,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ConditionalCheckFailedException') {
      return NextResponse.json(
        { error: 'You have already RSVPed for this event' },
        { status: 409 }
      );
    }

    console.error('[RSVP Error]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
