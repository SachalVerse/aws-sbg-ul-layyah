import { NextRequest, NextResponse } from 'next/server';
import { getS3Client } from '@/src/lib/aws-clients';
import { PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getDynamoDBClient } from '@/src/lib/aws-clients';
import { GetItemCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { randomUUID } from 'crypto';

const BUCKET_NAME = 'layyah-sbg-media';
const TABLE_NAME = 'LayyahSBG_Data';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024;

async function requireAdmin() {
  const { cookies } = await import('next/headers');
  const token = (await cookies()).get('sbg_admin_token')?.value;
  if (!token) return null;
  const client = getDynamoDBClient();
  const result = await client.send(
    new GetItemCommand({
      TableName: TABLE_NAME,
      Key: { PK: { S: `SESSION#${token}` }, SK: { S: 'ADMIN' } },
    })
  );
  if (!result.Item) return null;
  const session = unmarshall(result.Item);
  if (new Date(session.ExpiresAt) < new Date()) return null;
  return session;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const subfolder = (formData.get('subfolder') as string) || 'content-media';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: `Invalid type. Allowed: ${ALLOWED_TYPES.join(', ')}` }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File too large. Max 5MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop() || 'jpg';
    const key = `${subfolder}/${randomUUID()}.${ext}`;

    const s3 = getS3Client();
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    }));

    const isLocal = process.env.IS_LOCAL_EMULATION === 'true';
    const publicUrl = isLocal
      ? `http://localhost:4566/${BUCKET_NAME}/${key}`
      : `https://${BUCKET_NAME}.s3.amazonaws.com/${key}`;

    return NextResponse.json({ success: true, publicUrl, key, fileName: file.name });
  } catch (error) {
    console.error('[Upload Error]', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const s3 = getS3Client();
    const result = await s3.send(new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
    }));

    const isLocal = process.env.IS_LOCAL_EMULATION === 'true';
    const images = (result.Contents || [])
      .filter((obj: any) => obj.Key && /\.(jpg|jpeg|png|webp|gif)$/i.test(obj.Key))
      .map((obj: any) => ({
        key: obj.Key,
        url: isLocal
          ? `http://localhost:4566/${BUCKET_NAME}/${obj.Key}`
          : `https://${BUCKET_NAME}.s3.amazonaws.com/${obj.Key}`,
        size: obj.Size,
        lastModified: obj.LastModified?.toISOString(),
      }));

    return NextResponse.json({ success: true, images });
  } catch (error) {
    console.error('[List Images Error]', error);
    return NextResponse.json({ error: 'Failed to list images' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { key } = await request.json();
    if (!key) {
      return NextResponse.json({ error: 'Key is required' }, { status: 400 });
    }

    const s3 = getS3Client();
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }));

    return NextResponse.json({ success: true, message: 'Deleted' });
  } catch (error) {
    console.error('[Delete Image Error]', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
