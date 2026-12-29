import { NextRequest, NextResponse } from 'next/server';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';
import {
  uploadToNeonStorage,
  listNeonStorageObjects,
  deleteFromNeonStorage,
} from '@/src/lib/neon-storage';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const subfolder = (formData.get('subfolder') as string) || 'aws-sbg';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid type. Allowed: ${ALLOWED_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File too large. Max 5MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await uploadToNeonStorage({
      buffer,
      fileName: file.name,
      mimeType: file.type,
      folder: subfolder,
      uploadedBy: auth.userId || 'admin',
    });

    return NextResponse.json({
      success: true,
      id: stored.id,
      publicUrl: stored.publicUrl,
      key: stored.key,
      fileName: stored.fileName,
      size: stored.sizeBytes,
    });
  } catch (error: any) {
    console.error('[Admin Neon Storage Upload Error]', error);
    return NextResponse.json(
      { error: error.message || 'Upload to Neon Storage failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const images = await listNeonStorageObjects();
    return NextResponse.json({ success: true, images });
  } catch (error: any) {
    console.error('[Admin Neon Storage List Error]', error);
    return NextResponse.json({ success: true, images: [] });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { key, id } = await request.json();
    const target = id || key;
    if (target) {
      await deleteFromNeonStorage(target);
    }

    return NextResponse.json({ success: true, message: 'Deleted from Neon Storage' });
  } catch (error: any) {
    console.error('[Delete Neon Storage Image Error]', error);
    return NextResponse.json(
      { error: error.message || 'Delete failed' },
      { status: 500 }
    );
  }
}
