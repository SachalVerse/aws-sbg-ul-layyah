import { NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { ScanCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const TABLE_NAME = 'LayyahSBG_Data';

export async function GET() {
  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'begins_with(SK, :sk) AND begins_with(PK, :pk)',
        ExpressionAttributeValues: {
          ':sk': { S: 'METADATA' },
          ':pk': { S: 'EVENT#' },
        },
      })
    );

    const events = (result.Items || []).map((item: any) => unmarshall(item));

    return NextResponse.json({ success: true, events });
  } catch (error) {
    console.error('[Events List Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
