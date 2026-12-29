import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  ScanCommand,
  UpdateItemCommand,
  DeleteItemCommand,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const ENDPOINT = 'http://localhost:4566';
const REGION = 'us-east-1';
const TABLE = 'LayyahSBG_Data';
const BUCKET = 'layyah-sbg-media';
const CREDS = { accessKeyId: 'mock', secretAccessKey: 'mock' };

const db = new DynamoDBClient({ endpoint: ENDPOINT, region: REGION, credentials: CREDS });
const s3 = new S3Client({ endpoint: ENDPOINT, region: REGION, forcePathStyle: true, credentials: CREDS });

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`  ❌ ${name}: ${err.message}`);
    failed++;
  }
}

async function main() {
  console.log('\n🧪 Testing Floci AWS Emulator Integration\n');

  // ── DynamoDB ──
  console.log('── DynamoDB ──');

  await test('Get admin profile', async () => {
    const r = await db.send(new GetItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'USER#admin-001', SK: 'PROFILE' }),
    }));
    if (!r.Item) throw new Error('Item not found');
    const p = unmarshall(r.Item);
    if (p.Role !== 'Admin') throw new Error('Wrong role: ' + p.Role);
  });

  await test('PutItem with condition (no duplicate)', async () => {
    await db.send(new PutItemCommand({
      TableName: TABLE,
      Item: marshall({ PK: 'TEST#unique', SK: 'TEST', Value: 'ok' }),
      ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
    }));
    // Confirm it exists
    const r = await db.send(new GetItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'TEST#unique', SK: 'TEST' }),
    }));
    if (!r.Item) throw new Error('Item not found after put');
  });

  await test('PutItem condition rejects duplicates', async () => {
    try {
      await db.send(new PutItemCommand({
        TableName: TABLE,
        Item: marshall({ PK: 'TEST#unique', SK: 'TEST', Value: 'dup' }),
        ConditionExpression: 'attribute_not_exists(PK) AND attribute_not_exists(SK)',
      }));
      throw new Error('Should have thrown ConditionalCheckFailedException');
    } catch (err) {
      if (err.name !== 'ConditionalCheckFailedException') throw err;
    }
  });

  await test('UpdateItemCommand (hero config)', async () => {
    const slides = [
      { imageS3Url: 'https://example.com/1.jpg', title: 'Slide 1', description: 'Desc', order: 0 },
      { imageS3Url: 'https://example.com/2.jpg', title: 'Slide 2', description: 'Desc', order: 1 },
    ];
    await db.send(new UpdateItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'HERO#CONFIG', SK: 'METADATA' }),
      UpdateExpression: 'SET Slides = :slides',
      ExpressionAttributeValues: marshall({ ':slides': slides }),
    }));
    const r = await db.send(new GetItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'HERO#CONFIG', SK: 'METADATA' }),
    }));
    const updated = unmarshall(r.Item);
    if (updated.Slides.length !== 2) throw new Error('Expected 2 slides');
  });

  await test('Scan for profiles', async () => {
    const r = await db.send(new ScanCommand({
      TableName: TABLE,
      FilterExpression: 'begins_with(PK, :p) AND SK = :sk',
      ExpressionAttributeValues: marshall({ ':p': 'USER#', ':sk': 'PROFILE' }),
      ProjectionExpression: 'Email',
    }));
    if (!r.Items || r.Items.length < 2) throw new Error('Expected at least 2 profiles');
  });

  // GetItem for admin profile (confirm Role)
  await test('Admin profile has Role=Admin', async () => {
    const r = await db.send(new GetItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'USER#admin-001', SK: 'PROFILE' }),
    }));
    const p = unmarshall(r.Item);
    if (p.Role !== 'Admin') throw new Error('Not admin');
  });

  // ── S3 ──
  console.log('\n── S3 ──');

  await test('S3 PutObject (upload test file)', async () => {
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: 'test/hello.txt',
      Body: 'Hello from Floci!',
      ContentType: 'text/plain',
    }));
  });

  await test('S3 GetObject (read back)', async () => {
    const r = await s3.send(new GetObjectCommand({
      Bucket: BUCKET,
      Key: 'test/hello.txt',
    }));
    const body = await r.Body.transformToString();
    if (body !== 'Hello from Floci!') throw new Error('Content mismatch: ' + body);
  });

  await test('S3 Presigned URL generation', async () => {
    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    const url = await getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: BUCKET, Key: 'test/presigned-test.txt', ContentType: 'text/plain' }),
      { expiresIn: 3600 }
    );
    if (!url || !url.startsWith('http')) throw new Error('Invalid presigned URL');
    // Actually PUT via the presigned URL
    const resp = await fetch(url, {
      method: 'PUT',
      body: 'Uploaded via presigned URL',
      headers: { 'Content-Type': 'text/plain' },
    });
    if (!resp.ok) throw new Error('Presigned PUT failed: ' + resp.status);
    // Verify
    const r = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: 'test/presigned-test.txt' }));
    const body = await r.Body.transformToString();
    if (body !== 'Uploaded via presigned URL') throw new Error('Content mismatch');
  });

  // Cleanup test data
  await test('Cleanup test items', async () => {
    const { DeleteItemCommand } = await import('@aws-sdk/client-dynamodb');
    await db.send(new DeleteItemCommand({ TableName: TABLE, Key: marshall({ PK: 'TEST#unique', SK: 'TEST' }) }));
    // Restore hero slides
    await db.send(new UpdateItemCommand({
      TableName: TABLE,
      Key: marshall({ PK: 'HERO#CONFIG', SK: 'METADATA' }),
      UpdateExpression: 'SET Slides = :slides',
      ExpressionAttributeValues: marshall({ ':slides': [] }),
    }));
  });

  // ── Summary ──
  console.log(`\n${'═'.repeat(40)}`);
  console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => { console.error('Fatal:', err); process.exit(1); });
