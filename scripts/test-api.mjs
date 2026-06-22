const BASE = 'http://localhost:3000/api';
const ADMIN_ID = 'admin-001';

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

async function api(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok && !data.error) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
  return { status: res.status, data };
}

async function main() {
  console.log('\n🧪 Testing Next.js API Routes\n');

  // Clean up any leftovers from prior runs
  const { DynamoDBClient, UpdateItemCommand, DeleteItemCommand, ScanCommand } = await import('@aws-sdk/client-dynamodb');
  const { marshall, unmarshall } = await import('@aws-sdk/util-dynamodb');
  const db = new DynamoDBClient({
    endpoint: 'http://localhost:4566', region: 'us-east-1',
    credentials: { accessKeyId: 'mock', secretAccessKey: 'mock' },
  });
  const existing = await db.send(new ScanCommand({ TableName: 'LayyahSBG_Data' }));
  for (const item of existing.Items || []) {
    const obj = unmarshall(item);
    const pk = obj.PK;
    const sk = obj.SK;
    // Remove anything that's not seeded metadata or core profiles
    const seededMeta = ['HERO#CONFIG', 'USER#admin-001', 'USER#student-001', 'NEWS#news-001', 'EVENT#evt-001', 'EVENT#evt-002'];
    const keep = seededMeta.includes(pk) && (sk === 'METADATA' || sk === 'PROFILE');
    if (!keep) {
      await db.send(new DeleteItemCommand({ TableName: 'LayyahSBG_Data', Key: { PK: item.PK, SK: item.SK } }));
    }
  }

  // 1. Re-seed hero slides first (directly via DynamoDB)
  console.log('── Seed Data ──');
  await db.send(new UpdateItemCommand({
    TableName: 'LayyahSBG_Data',
    Key: marshall({ PK: 'HERO#CONFIG', SK: 'METADATA' }),
    UpdateExpression: 'SET Slides = :slides',
    ExpressionAttributeValues: marshall({
      ':slides': [
        { imageS3Url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600', title: 'BUILD YOUR AWS SKILLS', description: 'Learn cloud at UOL', order: 0 },
        { imageS3Url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600', title: 'HANDS-ON WORKSHOPS', description: 'Monthly cloud workshops', order: 1 },
      ],
    }),
  }));
  console.log('  ✓ Hero slides seeded');

  // ── Hero API ──
  console.log('\n── /api/admin/hero ──');

  await test('GET returns slides', async () => {
    const { data } = await api('GET', '/admin/hero');
    if (!data.success) throw new Error('Not successful');
    if (!Array.isArray(data.slides)) throw new Error('slides not an array');
  });

  await test('POST appends a slide', async () => {
    const { data } = await api('POST', '/admin/hero', {
      AdminUserID: ADMIN_ID,
      imageS3Url: 'https://example.com/new.jpg',
      title: 'New Slide',
      description: 'Test',
    });
    if (!data.success) throw new Error('Not successful');
    if (data.slides.length !== 3) throw new Error(`Expected 3 slides, got ${data.slides.length}`);
  });

  await test('POST rejects non-admin', async () => {
    const { status } = await api('POST', '/admin/hero', {
      AdminUserID: 'student-001',
      imageS3Url: 'https://example.com/bad.jpg',
      title: 'Nope',
    });
    if (status !== 403) throw new Error(`Expected 403, got ${status}`);
  });

  await test('PATCH reorders slides', async () => {
    const { data: getData } = await api('GET', '/admin/hero');
    const reversed = [...getData.slides].reverse();
    const { data } = await api('PATCH', '/admin/hero', {
      AdminUserID: ADMIN_ID,
      slides: reversed,
    });
    if (!data.success) throw new Error('Not successful');
    if (data.slides[0].order !== 0) throw new Error('Order not reindexed');
  });

  await test('DELETE removes a slide', async () => {
    const { data: getData } = await api('GET', '/admin/hero');
    const target = getData.slides[0].imageS3Url;
    const { data } = await api('DELETE', '/admin/hero', {
      AdminUserID: ADMIN_ID,
      imageS3Url: target,
    });
    if (!data.success) throw new Error('Not successful');
    if (data.slides.length !== 2) throw new Error(`Expected 2 slides, got ${data.slides.length}`);
  });

  // ── News API ──
  console.log('\n── /api/admin/news ──');

  await test('POST creates news article', async () => {
    const { data } = await api('POST', '/admin/news', {
      AdminUserID: ADMIN_ID,
      Title: 'Test News',
      Content: 'This is test content.',
    });
    if (!data.success) throw new Error('Not successful');
    if (!data.newsId) throw new Error('No newsId returned');
  });

  await test('POST news rejects non-admin', async () => {
    const { status } = await api('POST', '/admin/news', {
      AdminUserID: 'student-001',
      Title: 'Bad News',
      Content: 'Should not work',
    });
    if (status !== 403) throw new Error(`Expected 403, got ${status}`);
  });

  // ── Events API ──
  console.log('\n── /api/admin/events ──');

  await test('POST creates event', async () => {
    const { data } = await api('POST', '/admin/events', {
      AdminUserID: ADMIN_ID,
      Title: 'Test Workshop',
      Description: 'A test workshop',
      Date: 'Weekly',
      Tag: 'WORKSHOP',
      Icon: '📅',
    });
    if (!data.success) throw new Error('Not successful');
    if (!data.eventId) throw new Error('No eventId returned');
  });

  await test('POST updates existing event', async () => {
    const { data } = await api('POST', '/admin/events', {
      AdminUserID: ADMIN_ID,
      EventID: 'evt-001',
      Title: 'Updated Workshop',
    });
    if (!data.success) throw new Error('Not successful');
  });

  // ── Get Upload URL API ──
  console.log('\n── /api/admin/get-upload-url ──');

  await test('POST generates presigned URL', async () => {
    const { data } = await api('POST', '/admin/get-upload-url', {
      AdminUserID: ADMIN_ID,
      fileName: 'test.png',
      fileType: 'image/png',
      subfolder: 'hero',
    });
    if (!data.success) throw new Error('Not successful');
    if (!data.presignedUrl) throw new Error('No presignedUrl');
    if (!data.presignedUrl.startsWith('http')) throw new Error('Invalid URL');
  });

  await test('POST rejects invalid file type', async () => {
    const { status } = await api('POST', '/admin/get-upload-url', {
      AdminUserID: ADMIN_ID,
      fileName: 'test.gif',
      fileType: 'image/gif',
    });
    if (status !== 400) throw new Error(`Expected 400, got ${status}`);
  });

  // ── Notify API ──
  console.log('\n── /api/admin/notify ──');

  await test('POST notify rejects non-admin', async () => {
    const { status } = await api('POST', '/admin/notify', {
      AdminUserID: 'student-001',
      Subject: 'Test',
      Message: 'Test',
    });
    if (status !== 403) throw new Error(`Expected 403, got ${status}`);
  });

  await test('POST notify with admin succeeds', async () => {
    const { data } = await api('POST', '/admin/notify', {
      AdminUserID: ADMIN_ID,
      Subject: 'Test Notification',
      Message: 'This is a test email from Floci SES.',
    });
    if (!data.success) throw new Error('Not successful');
    if (data.recipientCount < 1) throw new Error('Expected at least 1 recipient');
  });

  // ── Auth Sync ──
  console.log('\n── /api/auth/sync ──');

  await test('POST auth/sync creates profile', async () => {
    const { data } = await api('POST', '/auth/sync', {
      UserID: 'test-user-001',
      Email: 'test@ul.edu.pk',
      FullName: 'Test User',
    });
    if (!data.success) throw new Error('Not successful');
    if (data.role !== 'Student') throw new Error(`Expected Student, got ${data.role}`);
  });

  await test('POST auth/sync rejects duplicate', async () => {
    const { status } = await api('POST', '/auth/sync', {
      UserID: 'test-user-001',
      Email: 'test@ul.edu.pk',
    });
    if (status !== 409) throw new Error(`Expected 409, got ${status}`);
  });

  // ── RSVP ──
  console.log('\n── /api/events/rsvp ──');

  await test('POST rsvp creates entry', async () => {
    const { data } = await api('POST', '/events/rsvp', {
      EventID: 'evt-001',
      UserID: 'student-001',
      FullName: 'Muhammad Hanan',
    });
    if (!data.success) throw new Error('Not successful');
  });

  await test('POST rsvp rejects duplicate', async () => {
    const { status } = await api('POST', '/events/rsvp', {
      EventID: 'evt-001',
      UserID: 'student-001',
      FullName: 'Muhammad Hanan',
    });
    if (status !== 409) throw new Error(`Expected 409, got ${status}`);
  });

  await test('DELETE event removes event', async () => {
    // First create a disposable event
    const { data: createData } = await api('POST', '/admin/events', {
      AdminUserID: ADMIN_ID,
      Title: 'Delete Test Event',
    });
    if (!createData.success || !createData.eventId) throw new Error('Create failed');
    const { data } = await api('DELETE', '/admin/events', {
      AdminUserID: ADMIN_ID,
      EventID: createData.eventId,
    });
    if (!data.success) throw new Error('Delete not successful');
  });

  await test('DELETE event rejects non-admin', async () => {
    const { status } = await api('DELETE', '/admin/events', {
      AdminUserID: 'student-001',
      EventID: 'evt-001',
    });
    if (status !== 403) throw new Error(`Expected 403, got ${status}`);
  });

  // ── Profile API ──
  console.log('\n── /api/profile ──');

  await test('GET profile returns user', async () => {
    const { data } = await api('GET', '/profile?userId=admin-001');
    if (!data.success) throw new Error('Not successful');
    if (data.profile.Role !== 'Admin') throw new Error('Expected Admin role');
  });

  await test('GET profile returns 404 for missing user', async () => {
    const res = await fetch(`${BASE}/profile?userId=nonexistent`);
    if (res.status !== 404) throw new Error(`Expected 404, got ${res.status}`);
  });

  // ── Events List API ──
  console.log('\n── /api/events/list ──');

  await test('GET events returns list', async () => {
    const { data } = await api('GET', '/events/list');
    if (!data.success) throw new Error('Not successful');
    if (!Array.isArray(data.events)) throw new Error('events not an array');
    if (data.events.length === 0) throw new Error('Expected at least 1 event');
  });

  // ── Contact API ──
  console.log('\n── /api/contact ──');

  await test('POST contact stores message', async () => {
    const { data } = await api('POST', '/contact', {
      name: 'Test User',
      email: 'test@ul.edu.pk',
      subject: 'Test Subject',
      message: 'Test message body.',
    });
    if (!data.success) throw new Error('Not successful');
  });

  await test('POST contact rejects missing fields', async () => {
    const { status } = await api('POST', '/contact', { name: 'Test' });
    if (status !== 400) throw new Error(`Expected 400, got ${status}`);
  });

  // ── Admin Login / Me / Logout ──
  console.log('\n── /api/admin/login ──');

  await test('POST login with valid admin succeeds', async () => {
    const { data, status } = await api('POST', '/admin/login', {
      UserID: 'admin-001',
      Email: 'admin@uol-aws.community',
    });
    if (!data.success) throw new Error('Login failed');
  });

  await test('POST login with non-admin rejects', async () => {
    const { status } = await api('POST', '/admin/login', {
      UserID: 'student-001',
      Email: 'student@ul.edu.pk',
    });
    if (status !== 403) throw new Error(`Expected 403, got ${status}`);
  });

  // ── Admin Me (manual cookie handling) ──
  console.log('\n── /api/admin/me ──');

  await test('GET /admin/me returns session info', async () => {
    // Login first to get a session cookie
    const loginRes = await fetch(`${BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ UserID: 'admin-001', Email: 'admin@uol-aws.community' }),
    });
    const loginData = await loginRes.json();
    if (!loginData.success) throw new Error('Login failed for session test');

    // Extract cookie and use it
    const cookies = loginRes.headers.get('set-cookie') || '';
    if (!cookies.includes('sbg_admin_token')) throw new Error('No session cookie set');

    const meRes = await fetch(`${BASE}/admin/me`, {
      headers: { Cookie: cookies.split(';')[0] },
    });
    const meData = await meRes.json();
    if (!meRes.ok) throw new Error(`Expected 200, got ${meRes.status}`);
    if (!meData.success || !meData.user) throw new Error('No user data');
  });

  // ── Admin Students ──
  console.log('\n── /api/admin/students ──');

  await test('GET students returns list', async () => {
    const { data } = await api('GET', '/admin/students');
    if (!data.success) throw new Error('Not successful');
    if (!Array.isArray(data.students)) throw new Error('students not an array');
  });

  // ── Summary ──
  console.log(`\n${'═'.repeat(50)}`);
  console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => { console.error('Fatal:', err); process.exit(1); });
