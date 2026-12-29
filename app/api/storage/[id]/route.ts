import { NextRequest, NextResponse } from 'next/server';
import { getFromNeonStorage } from '@/src/lib/neon-storage';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const obj = await getFromNeonStorage(id);

    if (!obj) {
      return NextResponse.json({ error: 'Object not found in Neon Storage' }, { status: 404 });
    }

    return new Response(new Uint8Array(obj.buffer), {
      status: 200,
      headers: {
        'Content-Type': obj.mimeType,
        'Content-Length': String(obj.buffer.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${obj.fileName}"`,
      },
    });
  } catch (error: any) {
    console.error('[Neon Storage GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to read object from Neon Storage' },
      { status: 500 }
    );
  }
}
