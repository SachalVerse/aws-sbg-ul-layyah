import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';
import { sendEmail, contactNotificationHtml } from '@/src/lib/email';

const TABLE_NAME = 'LayyahSBG_Data';
const ADMIN_EMAIL = 'admin@uol-aws.community';

export async function POST(request: NextRequest) {
  try {
    const { name, email, subject, message } = await request.json();
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }

    const msgId = randomUUID();
    const client = getDynamoDBClient();
    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `MSG#${msgId}`,
          SK: 'CONTACT',
          Name: name,
          Email: email,
          Subject: subject,
          Message: message,
          CreatedAt: new Date().toISOString(),
        }),
      })
    );

    try {
      await sendEmail({
        to: [ADMIN_EMAIL],
        subject: `Contact: ${subject}`,
        htmlBody: contactNotificationHtml(name, email, subject, message),
        textBody: `New Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`,
      });
    } catch (emailErr) {
      console.error('[Contact Email Error]', emailErr);
    }

    return NextResponse.json({ success: true, message: 'Message received.' });
  } catch (error) {
    console.error('[Contact Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
