import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const region = process.env.AWS_REGION || process.env.APP_AWS_REGION || 'ap-south-1';

export const AWS_S3_BUCKET =
  process.env.APP_S3_BUCKET || process.env.AWS_S3_BUCKET || 'awslayah-storage-415754421980';
export const AWS_SES_FROM = process.env.SES_FROM_EMAIL || process.env.AWS_SES_FROM || '';

export const s3Client = new S3Client({ region });
export const dynamoClient = new DynamoDBClient({ region });
export const docClient = DynamoDBDocumentClient.from(dynamoClient);
export const sesClient = new SESClient({ region });

export async function uploadToS3(params: {
  key: string;
  body: Buffer;
  contentType: string;
  bucket?: string;
}) {
  const bucket = params.bucket || AWS_S3_BUCKET;
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    })
  );
  const signedUrl = await getSignedUrl(
    s3Client,
    new GetObjectCommand({ Bucket: bucket, Key: params.key }),
    { expiresIn: 3600 }
  );
  return { bucket, key: params.key, signedUrl };
}

export async function deleteFromS3(key: string, bucket = AWS_S3_BUCKET) {
  await s3Client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export async function sendSesEmail(params: {
  to: string[];
  bcc?: string[];
  subject: string;
  htmlBody: string;
  textBody?: string;
  from?: string;
}) {
  const source = params.from || AWS_SES_FROM;
  if (!source) {
    throw new Error('SES_FROM_EMAIL is not configured. Verify a sender email in AWS SES first.');
  }
  return sesClient.send(
    new SendEmailCommand({
      Source: source,
      Destination: {
        ToAddresses: params.to,
        ...(params.bcc && params.bcc.length > 0 ? { BccAddresses: params.bcc } : {}),
      },
      Message: {
        Subject: { Data: params.subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: params.htmlBody, Charset: 'UTF-8' },
          ...(params.textBody ? { Text: { Data: params.textBody, Charset: 'UTF-8' } } : {}),
        },
      },
    })
  );
}
