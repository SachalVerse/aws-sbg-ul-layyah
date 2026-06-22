import { NextRequest, NextResponse } from 'next/server';
import { getS3Client } from '@/src/lib/aws-clients';
import { requireAdmin } from '@/src/lib/admin-auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

const BUCKET_NAME = 'layyah-sbg-media';
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, fileName, fileType, subfolder } = body;

    if (!AdminUserID || !fileName || !fileType) {
      return NextResponse.json(
        { error: 'Missing required fields: AdminUserID, fileName, fileType' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(fileType)) {
      return NextResponse.json(
        { error: `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    const auth = await requireAdmin(AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const folder = subfolder === 'hero' ? 'hero-backgrounds' : 'content-media';
    const ext = fileType === 'image/png' ? '.png' : '.jpg';
    const key = `${folder}/${randomUUID()}${ext}`;

    const s3 = getS3Client();
    const presignedUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: fileType,
      }),
      { expiresIn: 3600 }
    );

    return NextResponse.json({
      success: true,
      presignedUrl,
      publicUrl: presignedUrl.split('?')[0],
      key,
      message: 'Presigned upload URL generated.',
    });
  } catch (error) {
    console.error('[GetUploadUrl Error]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
