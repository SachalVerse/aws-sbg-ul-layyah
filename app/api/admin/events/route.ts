import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { requireAdmin } from '@/src/lib/admin-auth';
import { PutItemCommand, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, EventID, Title, Description, Date: EventDate, Tag, Icon } = body;

    if (!AdminUserID || !Title) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, Title' },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const eventId = EventID || randomUUID();
    const client = getDynamoDBClient();

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `EVENT#${eventId}`,
          SK: 'METADATA',
          Title,
          Description: Description || '',
          Date: EventDate || '',
          Tag: Tag || 'WORKSHOP',
          Icon: Icon || '📅',
          UpdatedAt: new Date().toISOString(),
        }),
      })
    );

    return NextResponse.json({
      success: true,
      eventId,
      message: EventID ? 'Event updated.' : 'Event created.',
    });
  } catch (error) {
    console.error('[Event Save Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { AdminUserID, EventID } = await request.json();
    if (!AdminUserID || !EventID) {
      return NextResponse.json({ error: 'Missing required fields: AdminUserID, EventID' }, { status: 400 });
    }
    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }
    const client = getDynamoDBClient();
    await client.send(
      new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `EVENT#${EventID}`, SK: 'METADATA' }),
      })
    );
    return NextResponse.json({ success: true, message: 'Event deleted.' });
  } catch (error) {
    console.error('[Event Delete Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
