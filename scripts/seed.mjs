import {
  DynamoDBClient,
  PutItemCommand,
} from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const ENDPOINT = 'http://localhost:4566';
const REGION = 'us-east-1';
const TABLE = 'LayyahSBG_Data';
const BUCKET = 'layyah-sbg-media';

const db = new DynamoDBClient({ endpoint: ENDPOINT, region: REGION, credentials: { accessKeyId: 'mock', secretAccessKey: 'mock' } });
const s3 = new S3Client({ endpoint: ENDPOINT, region: REGION, forcePathStyle: true, credentials: { accessKeyId: 'mock', secretAccessKey: 'mock' } });

async function put(item) {
  await db.send(new PutItemCommand({ TableName: TABLE, Item: marshall(item) }));
  console.log(`  ✓ ${item.PK} / ${item.SK}`);
}

async function main() {
  console.log('Seeding DynamoDB LayyahSBG_Data...\n');

  // 1. Admin profile
  await put({
    PK: 'USER#admin-001', SK: 'PROFILE',
    Email: 'admin@uol-aws.community',
    FullName: 'Admin User',
    Role: 'Admin',
    CreatedAt: new Date().toISOString(),
    UpdatedAt: new Date().toISOString(),
  });

  // 2. Sample student profile
  await put({
    PK: 'USER#student-001', SK: 'PROFILE',
    Email: 'student@ul.edu.pk',
    FullName: 'Muhammad Hanan',
    Role: 'Student',
    CreatedAt: new Date().toISOString(),
    UpdatedAt: new Date().toISOString(),
  });

  // 3. Hero slides config
  await put({
    PK: 'HERO#CONFIG', SK: 'METADATA',
    Slides: [
      {
        imageS3Url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600',
        title: 'BUILD YOUR AWS SKILLS TODAY',
        description: 'Learn cloud, build projects, and start your journey with the AWS Student Builder Group at University of Layyah.',
        order: 0,
      },
      {
        imageS3Url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600',
        title: 'HANDS-ON WORKSHOPS',
        description: 'Monthly workshops on EC2, Lambda, S3, and more. No prior experience needed.',
        order: 1,
      },
      {
        imageS3Url: 'https://images.unsplash.com/photo-1563986768609-322da13575f2?w=1600',
        title: 'BUILD & DEPLOY',
        description: 'Ship real cloud projects, compete in buildathons, and earn AWS credits.',
        order: 2,
      },
    ],
  });

  // 4. Sample news
  await put({
    PK: 'NEWS#news-001', SK: 'METADATA',
    Title: 'Cloud Foundations Workshop Announced',
    Content: 'Join us for a hands-on workshop covering EC2, S3, IAM, and Lambda. Open to all students.',
    PublishDate: new Date().toISOString(),
  });

  // 5. Sample events
  await put({
    PK: 'EVENT#evt-001', SK: 'METADATA',
    Title: 'Cloud Fundamentals Workshop',
    Description: 'Hands-on intro to AWS core services.',
    Date: 'Weekly',
    Tag: 'WORKSHOP',
    Icon: '📅',
    UpdatedAt: new Date().toISOString(),
  });
  await put({
    PK: 'EVENT#evt-002', SK: 'METADATA',
    Title: 'Build-a-thon Weekend',
    Description: '24-hour hackathon with prizes and AWS credits.',
    Date: 'Quarterly',
    Tag: 'BUILDATHON',
    Icon: '⚡',
    UpdatedAt: new Date().toISOString(),
  });

  // 6. Upload a test object to S3
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: 'hero-backgrounds/placeholder.txt',
    Body: 'Floci S3 is working',
    ContentType: 'text/plain',
  }));
  console.log(`\n  ✓ s3://${BUCKET}/hero-backgrounds/placeholder.txt`);

  console.log('\n✅ Seed complete. All resources ready.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
