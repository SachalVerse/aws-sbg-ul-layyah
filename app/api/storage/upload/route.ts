import { NextRequest, NextResponse } from 'next/server';
import { uploadToNeonStorage } from '@/src/lib/neon-storage';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';

    // 1. Multipart form-data upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const folder = (formData.get('folder') as string) || 'payment-slips';

      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid image type. Allowed: ${ALLOWED_TYPES.join(', ')}` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: 'File too large (Max 5MB).' }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const stored = await uploadToNeonStorage({
        buffer,
        fileName: file.name,
        mimeType: file.type,
        folder,
        uploadedBy: 'student-portal',
      });

      return NextResponse.json({
        success: true,
        ...stored,
      });
    }

    // 2. JSON base64 / dataUrl upload
    const body = await request.json();
    const { dataUrl, fileName, folder } = body;

    if (!dataUrl) {
      return NextResponse.json(
        { error: 'dataUrl is required for JSON upload to Neon Storage' },
        { status: 400 }
      );
    }

    const stored = await uploadToNeonStorage({
      dataUrl,
      fileName: fileName || 'payment-slip.jpg',
      folder: folder || 'payment-slips',
      uploadedBy: 'student-portal',
    });

    return NextResponse.json({
      success: true,
      ...stored,
    });
  } catch (error: any) {
    console.error('[Neon Storage Upload Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload image to Neon Database Storage' },
      { status: 500 }
    );
  }
}
