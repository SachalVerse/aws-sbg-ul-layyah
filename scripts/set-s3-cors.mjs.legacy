import { S3Client, PutBucketCorsCommand } from '@aws-sdk/client-s3';

const ENDPOINT = 'http://localhost:4566';
const REGION = 'us-east-1';
const BUCKET = 'layyah-sbg-media';

const s3 = new S3Client({
  endpoint: ENDPOINT,
  region: REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: 'mock', secretAccessKey: 'mock' },
});

async function main() {
  await s3.send(new PutBucketCorsCommand({
    Bucket: BUCKET,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedOrigins: ['*'],
          AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
          AllowedHeaders: ['*'],
          ExposeHeaders: ['ETag'],
          MaxAgeSeconds: 3600,
        },
      ],
    },
  }));
  console.log('CORS configured on', BUCKET);
}

main().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
