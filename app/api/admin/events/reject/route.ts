import { NextRequest, NextResponse } from 'next/server';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';
import { rejectRegistrationAndNotify } from '@/src/lib/whatsapp';

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { eventId, registrationIds, reason } = await request.json();

    if (!eventId || !Array.isArray(registrationIds) || registrationIds.length === 0) {
      return NextResponse.json(
        { error: 'eventId and registrationIds array are required' },
        { status: 400 }
      );
    }

    let count = 0;
    for (const regId of registrationIds) {
      const res = await rejectRegistrationAndNotify(
        regId,
        reason || 'Payment slip could not be verified.',
        auth.userId
      );
      if (res.success) {
        count++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully rejected ${count} registration(s) and notified applicant(s) via WhatsApp & Email.`,
      count,
    });
  } catch (error: any) {
    console.error('[Admin Reject Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error rejecting registrations' },
      { status: 500 }
    );
  }
}
