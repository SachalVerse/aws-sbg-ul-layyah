import { NextRequest, NextResponse } from 'next/server';
import { getS3Client, getDynamoDBClient } from '@/src/lib/aws-clients';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';

const BUCKET_NAME = 'layyah-sbg-media';
const TABLE_NAME = 'LayyahSBG_Data';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { UserID, ProjectID, Title, Description, fileType } = body;

    if (!UserID || !ProjectID || !Title) {
      return NextResponse.json(
        { error: 'Missing required fields: UserID, ProjectID, Title' },
        { status: 400 }
      );
    }

    const s3 = getS3Client();
    const timestamp = Date.now();
    const key = `portfolio-pics/PROJECT#${ProjectID}-${timestamp}.png`;

    const presignedUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: fileType || 'image/png',
      }),
      { expiresIn: 3600 }
    );

    const dynamo = getDynamoDBClient();
    await dynamo.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: marshall({
          PK: `USER#${UserID}`,
          SK: `PROJECT#${ProjectID}`,
          Title,
          Description: Description || '',
          ImageKey: key,
          CreatedAt: new Date().toISOString(),
        }),
      })
    );

    return NextResponse.json({
      success: true,
      presignedUrl,
      imageKey: key,
      message: 'Presigned URL generated and portfolio record saved.',
    });
  } catch (error) {
    console.error('[Portfolio Upload Error]', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
