import { NextRequest, NextResponse } from 'next/server';
import { getSESClient, getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand, ScanCommand } from '@aws-sdk/client-dynamodb';
import { SendEmailCommand } from '@aws-sdk/client-ses';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { wrapHtml, wrapText } from '@/src/lib/email';

const TABLE_NAME = 'LayyahSBG_Data';
const FROM_ADDRESS = 'AWS Student Builder Group <support@uol-aws.community>';

async function verifyAdmin(UserID: string) {
  try {
    const client = getDynamoDBClient();
    const result = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: marshall({ PK: `USER#${UserID}`, SK: 'PROFILE' }),
      })
    );
    if (!result.Item) return false;
    const profile = unmarshall(result.Item);
    return profile.Role === 'Admin';
  } catch {
    return false;
  }
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function broadcastHtml(subject: string, message: string): string {
  return `
<p style="margin:0 0 20px;color:#15151a;font-size:16px;font-weight:bold">${subject}</p>
<p style="margin:0 0 16px;color:#333;font-size:14px;line-height:1.6">${message.replace(/\n/g, '<br>')}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;border:2px solid #15151a;margin:24px 0;padding:16px">
<tr><td style="text-align:center">
<p style="margin:0;color:#555;font-size:12px">Stay connected with AWS SBG Layyah</p>
</td></tr>
</table>
<p style="margin:0;color:#888;font-size:12px">You received this email because you are a member of AWS Student Builder Group at the University of Layyah.</p>
`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, Subject, Message } = body;

    if (!AdminUserID || !Subject || !Message) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, Subject, Message' },
        { status: 400 }
      );
    }

    const isAdmin = await verifyAdmin(AdminUserID);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden: Admin privileges required' }, { status: 403 });
    }

    const client = getDynamoDBClient();
    const scanResult = await client.send(
      new ScanCommand({
        TableName: TABLE_NAME,
        FilterExpression: 'begins_with(PK, :prefix) AND SK = :profile',
        ExpressionAttributeValues: {
          ':prefix': { S: 'USER#' },
          ':profile': { S: 'PROFILE' },
        },
        ProjectionExpression: 'Email',
      })
    );

    const emails = (scanResult.Items || [])
      .map((item: any) => unmarshall(item).Email)
      .filter((email: string) => email && isValidEmail(email));

    if (emails.length === 0) {
      return NextResponse.json({ error: 'No valid student emails found' }, { status: 404 });
    }

    const htmlBody = broadcastHtml(Subject, Message);
    const textBody = `${Subject}\n\n${Message}\n\n---\nAWS Student Builder Group | University of Layyah`;

    const ses = getSESClient();
    await ses.send(
      new SendEmailCommand({
        Source: FROM_ADDRESS,
        Destination: {
          ToAddresses: [FROM_ADDRESS],
          BccAddresses: emails,
        },
        Message: {
          Subject: { Data: `[AWS SBG] ${Subject}`, Charset: 'UTF-8' },
          Body: {
            Html: { Data: wrapHtml(htmlBody), Charset: 'UTF-8' },
            Text: { Data: wrapText(textBody), Charset: 'UTF-8' },
          },
        },
      })
    );

    return NextResponse.json({
      success: true,
      message: `Notification sent to ${emails.length} recipients.`,
      recipientCount: emails.length,
    });
  } catch (error) {
    console.error('[Admin Notify Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
