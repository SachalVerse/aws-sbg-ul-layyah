import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { ScanCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const client = getDynamoDBClient();

    const result = await client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'SK = :sk AND begins_with(PK, :prefix)',
        ExpressionAttributeValues: {
          ':sk': { S: `USER#${userId}` },
          ':prefix': { S: 'EVENT#' },
        },
      })
    );

    const items: any[] = (result.Items || []).map((item: any) => unmarshall(item));
    const rsvps = items.map((u: any) => ({
      EventID: u.PK.replace('EVENT#', ''),
      FullName: u.FullName,
      Status: u.Status,
    }));
    const attended = items.filter((u: any) => u.CheckedIn).map((u: any) => ({
      EventID: u.PK.replace('EVENT#', ''),
      FullName: u.FullName,
      Status: u.Status,
      CheckedInAt: u.CheckedInAt,
    }));

    return NextResponse.json({ success: true, rsvps, attended });
  } catch (error) {
    console.error('[Attendance Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
