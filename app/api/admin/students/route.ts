import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { requireAdmin } from '@/src/lib/admin-auth';
import { ScanCommand, DeleteItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'begins_with(SK, :sk) AND begins_with(PK, :pk)',
        ExpressionAttributeValues: {
          ':sk': { S: 'PROFILE' },
          ':pk': { S: 'USER#' },
        },
      })
    );

    const students = (result.Items || [])
      .map((item: any) => unmarshall(item))
      .filter((p: any) => p.Role === 'Student');

    return NextResponse.json({ success: true, students });
  } catch (error) {
    console.error('[Students List Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { AdminUserID, UserID } = await request.json();
    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const client = getDynamoDBClient();
    await client.send(
      new DeleteItemCommand({
        TableName: TABLE_NAME,
        Key: { PK: { S: `USER#${UserID}` }, SK: { S: 'PROFILE' } },
      })
    );

    return NextResponse.json({ success: true, message: 'Student deleted.' });
  } catch (error) {
    console.error('[Students Delete Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
