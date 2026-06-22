import { NextRequest, NextResponse } from 'next/server';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { sendEmail, welcomeEmailHtml } from '@/src/lib/email';

const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { UserID, Email, FullName, University, Department, YearOfStudy } = body;

    if (!UserID || !Email) {
      return NextResponse.json(
        { error: 'Missing required fields: UserID, Email' },
        { status: 400 }
      );
    }

    const client = getDynamoDBClient();

    const profile = {
      PK: `USER#${UserID}`,
      SK: 'PROFILE',
      Email,
      FullName: FullName || '',
      University: University || 'University of Layyah',
      Department: Department || '',
      YearOfStudy: YearOfStudy || '',
      Role: 'Student',
      CreatedAt: new Date().toISOString(),
      UpdatedAt: new Date().toISOString(),
    };

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall(profile),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      })
    );

    try {
      await sendEmail({
        to: [Email],
        subject: 'Welcome to AWS SBG Layyah!',
        htmlBody: welcomeEmailHtml(FullName || 'Builder'),
        textBody: `Dear ${FullName || 'Builder'},\n\nWelcome to the AWS Student Builder Group at the University of Layyah! Your passport has been created successfully.\n\nBest regards,\nAWS SBG Layyah Team`,
      });
    } catch (emailErr) {
      console.error('[Welcome Email Error]', emailErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Student profile created successfully.',
      userId: UserID,
      role: 'Student',
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'ConditionalCheckFailedException') {
      return NextResponse.json(
        { error: 'Profile already exists for this user' },
        { status: 409 }
      );
    }

    console.error('[Auth Sync Error]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
