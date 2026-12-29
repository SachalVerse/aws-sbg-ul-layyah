import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ regId: string }> }
) {
  try {
    const { regId } = await params;
    const rows = await sql`
      SELECT payment_slip_url FROM event_registrations WHERE UPPER(id) = UPPER(${regId}) LIMIT 1
    `;

    if (rows.length === 0 || !rows[0].payment_slip_url) {
      return NextResponse.json({ error: 'Payment slip not found' }, { status: 404 });
    }

    const slipUrl: string = rows[0].payment_slip_url;

    // If stored as base64 Data URI
    if (slipUrl.startsWith('data:')) {
      const match = slipUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return NextResponse.json({ error: 'Malformed slip image data' }, { status: 400 });
      }
      const mimeType = match[1] || 'image/jpeg';
      const buffer = Buffer.from(match[2], 'base64');

      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // If external URL, redirect
    if (slipUrl.startsWith('http://') || slipUrl.startsWith('https://')) {
      return NextResponse.redirect(slipUrl);
    }

    return NextResponse.json({ error: 'Unsupported payment slip format' }, { status: 400 });
  } catch (error: any) {
    console.error('[Slip Image GET Error]', error);
    return NextResponse.json({ error: 'Server error loading payment slip' }, { status: 500 });
  }
}
