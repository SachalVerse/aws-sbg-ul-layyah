import sql from '@/src/lib/db';
import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';
import { s3Client, AWS_S3_BUCKET } from '@/src/lib/aws-native';

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://main.d3jsqad8hwy3re.amplifyapp.com')
  .replace(/[\uFEFF\s]+/g, '')
  .replace(/\/+$/, '');

// Amazon S3 (ap-south-1) replaces the old Neon object storage.
export const NEON_BUCKET_NAME = AWS_S3_BUCKET;
export const NEON_BUCKET_REGION = process.env.APP_AWS_REGION || 'ap-south-1';
export const neonS3Client = s3Client;

export interface NeonStoredObject {
  id: string;
  bucket: string;
  region: string;
  key: string;
  fileName: string;
  folder: string;
  mimeType: string;
  sizeBytes: number;
  publicUrl: string;
  signedUrl: string;
  createdAt?: string;
}

/**
 * Generates a presigned GET URL for an object in the Neon S3 bucket (`awscheck`).
 */
export async function getNeonSignedUrl(
  key: string,
  bucket: string = NEON_BUCKET_NAME,
  expiresIn: number = 604800
): Promise<string> {
  return getSignedUrl(
    neonS3Client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn }
  );
}

/**
 * Ensures the `neon_object_storage` index/cache table exists in Neon PostgreSQL (`production` branch).
 */
async function ensureStorageTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS neon_object_storage (
      id TEXT PRIMARY KEY,
      bucket TEXT DEFAULT 'awslayah-storage-415754421980',
      region TEXT DEFAULT 'ap-south-1',
      key TEXT NOT NULL,
      file_name TEXT NOT NULL,
      folder TEXT DEFAULT 'aws-sbg',
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      size_bytes INTEGER NOT NULL DEFAULT 0,
      data_base64 TEXT NOT NULL,
      uploaded_by TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `.catch(() => undefined);
}

/**
 * Uploads an image/file (Buffer or base64 Data URL) into Neon S3-Compatible Object Storage (`awscheck` bucket)
 * using `@aws-sdk/client-s3` (`PutObjectCommand`) + `@aws-sdk/s3-request-presigner` (`getSignedUrl`),
 * and indexes it in `neon_object_storage` so `/api/storage/[id]` can also serve it permanently.
 */
export async function uploadToNeonStorage(params: {
  buffer?: Buffer;
  dataUrl?: string;
  fileName?: string;
  mimeType?: string;
  folder?: string;
  bucket?: string;
  uploadedBy?: string;
}): Promise<NeonStoredObject> {
  await ensureStorageTable();

  let mimeType = params.mimeType || 'image/jpeg';
  let fileBuffer: Buffer;
  let base64Data = '';

  if (params.buffer) {
    fileBuffer = params.buffer;
    base64Data = params.buffer.toString('base64');
  } else if (params.dataUrl) {
    if (params.dataUrl.startsWith('data:')) {
      const match = params.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        throw new Error('Invalid Data URL format for Neon storage upload.');
      }
      mimeType = match[1] || mimeType;
      base64Data = match[2];
      fileBuffer = Buffer.from(base64Data, 'base64');
    } else {
      base64Data = params.dataUrl;
      fileBuffer = Buffer.from(base64Data, 'base64');
    }
  } else {
    throw new Error('Either buffer or dataUrl is required for Neon storage upload.');
  }

  const sizeBytes = fileBuffer.byteLength;
  const ext = mimeType.includes('png')
    ? 'png'
    : mimeType.includes('webp')
    ? 'webp'
    : mimeType.includes('gif')
    ? 'gif'
    : 'jpg';

  const randomHex = crypto.randomBytes(5).toString('hex');
  const id = `obj_${Date.now()}_${randomHex}`;
  const cleanName = (params.fileName || `upload-${randomHex}.${ext}`).replace(
    /[^a-zA-Z0-9._-]/g,
    '_'
  );
  const bucket = params.bucket || NEON_BUCKET_NAME;
  const folder = params.folder || 'payment-slips';
  const key = `${folder}/${id}-${cleanName}`;
  const publicUrl = `${APP_URL}/api/storage/${id}`;

  // 1. Upload directly to Neon S3-compatible bucket (`awscheck`)
  await (neonS3Client as any).send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
    })
  );

  // 2. Generate S3 presigned URL via getSignedUrl
  const signedUrl = await getNeonSignedUrl(key, bucket, 604800);

  // 3. Record in `neon_object_storage` for fast permanent proxy access via `/api/storage/[id]`
  await sql`
    INSERT INTO neon_object_storage (
      id, bucket, region, key, file_name, folder, mime_type, size_bytes, data_base64, uploaded_by, created_at
    )
    VALUES (
      ${id}, ${bucket}, ${NEON_BUCKET_REGION}, ${key}, ${cleanName}, ${folder}, ${mimeType}, ${sizeBytes}, ${base64Data}, ${params.uploadedBy || 'system'}, NOW()
    )
  `;

  return {
    id,
    bucket,
    region: NEON_BUCKET_REGION,
    key,
    fileName: cleanName,
    folder,
    mimeType,
    sizeBytes,
    publicUrl,
    signedUrl,
  };
}

/**
 * Retrieves a binary object from `neon_object_storage` or directly from Neon S3 bucket `awscheck` (`GetObjectCommand`).
 */
export async function getFromNeonStorage(idOrKey: string): Promise<{
  id: string;
  bucket: string;
  key: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  buffer: Buffer;
  signedUrl?: string;
} | null> {
  const rows = await sql`
    SELECT id, bucket, key, file_name, mime_type, size_bytes, data_base64
    FROM neon_object_storage
    WHERE id = ${idOrKey} OR key = ${idOrKey}
    LIMIT 1
  `;

  if (rows.length > 0) {
    const row = rows[0];
    const bucket = row.bucket || NEON_BUCKET_NAME;
    const s3Key = String(row.key || '').replace(/^awscheck\//, '');

    if (row.data_base64) {
      const buffer = Buffer.from(row.data_base64, 'base64');
      const signedUrl = await getNeonSignedUrl(s3Key, bucket, 3600).catch(() => undefined);
      return {
        id: row.id,
        bucket,
        key: s3Key,
        fileName: row.file_name,
        mimeType: row.mime_type || 'image/jpeg',
        sizeBytes: Number(row.size_bytes || buffer.byteLength),
        buffer,
        signedUrl,
      };
    }

    try {
      const s3Res: any = await (neonS3Client as any).send(
        new GetObjectCommand({ Bucket: bucket, Key: s3Key })
      );
      if (s3Res.Body) {
        const byteArray = await s3Res.Body.transformToByteArray();
        const buffer = Buffer.from(byteArray);
        return {
          id: row.id,
          bucket,
          key: s3Key,
          fileName: row.file_name,
          mimeType: row.mime_type || s3Res.ContentType || 'image/jpeg',
          sizeBytes: buffer.byteLength,
          buffer,
        };
      }
    } catch (err) {
      console.error('[NEON-STORAGE] S3 GetObject fallback failed:', err);
    }
  }

  try {
    const s3Res: any = await (neonS3Client as any).send(
      new GetObjectCommand({ Bucket: NEON_BUCKET_NAME, Key: idOrKey })
    );
    if (s3Res.Body) {
      const byteArray = await s3Res.Body.transformToByteArray();
      const buffer = Buffer.from(byteArray);
      return {
        id: idOrKey,
        bucket: NEON_BUCKET_NAME,
        key: idOrKey,
        fileName: idOrKey.split('/').pop() || 'file',
        mimeType: s3Res.ContentType || 'image/jpeg',
        sizeBytes: buffer.byteLength,
        buffer,
      };
    }
  } catch {
    // Object not found
  }

  return null;
}

/**
 * Lists objects stored in Neon S3 / `neon_object_storage` (`awscheck` bucket) with fresh S3 signed URLs.
 */
export async function listNeonStorageObjects(folder?: string): Promise<
  Array<{
    id: string;
    bucket: string;
    region: string;
    key: string;
    fileName: string;
    folder: string;
    mimeType: string;
    size: number;
    url: string;
    signedUrl: string;
    createdAt: string;
  }>
> {
  await ensureStorageTable();
  const rows = folder
    ? await sql`
        SELECT id, bucket, region, key, file_name, folder, mime_type, size_bytes, created_at
        FROM neon_object_storage
        WHERE folder = ${folder}
        ORDER BY created_at DESC
        LIMIT 100
      `
    : await sql`
        SELECT id, bucket, region, key, file_name, folder, mime_type, size_bytes, created_at
        FROM neon_object_storage
        ORDER BY created_at DESC
        LIMIT 100
      `;

  return Promise.all(
    rows.map(async (r: any) => {
      const bucket = r.bucket || NEON_BUCKET_NAME;
      const cleanKey = String(r.key || '').replace(/^awscheck\//, '');
      const signedUrl = await getNeonSignedUrl(cleanKey, bucket, 3600).catch(
        () => `${APP_URL}/api/storage/${r.id}`
      );
      return {
        id: r.id,
        bucket,
        region: r.region || NEON_BUCKET_REGION,
        key: cleanKey,
        fileName: r.file_name,
        folder: r.folder,
        mimeType: r.mime_type,
        size: Number(r.size_bytes || 0),
        url: `${APP_URL}/api/storage/${r.id}`,
        signedUrl,
        createdAt: r.created_at,
      };
    })
  );
}

/**
 * Deletes an object from both Neon S3 bucket `awscheck` (`DeleteObjectCommand`) and `neon_object_storage`.
 */
export async function deleteFromNeonStorage(idOrKey: string): Promise<boolean> {
  const rows = await sql`
    DELETE FROM neon_object_storage
    WHERE id = ${idOrKey} OR key = ${idOrKey}
    RETURNING id, bucket, key
  `;

  if (rows.length > 0) {
    const row = rows[0];
    const bucket = row.bucket || NEON_BUCKET_NAME;
    const cleanKey = String(row.key || '').replace(/^awscheck\//, '');
    await (neonS3Client as any)
      .send(new DeleteObjectCommand({ Bucket: bucket, Key: cleanKey }))
      .catch((err: any) => console.warn('[NEON-STORAGE] S3 DeleteObject warning:', err));
    return true;
  }

  return false;
}
