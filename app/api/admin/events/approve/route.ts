import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import { approveRegistrationAndDispatchTicket } from '@/src/lib/whatsapp';

async function checkAdmin(request: NextRequest, bodyAdminId?: string) {
  const cookieAuth = await requireAdminFromCookies();
  if (cookieAuth.allowed) return cookieAuth;

  const headerAdminId = request.headers.get('x-admin-id') || bodyAdminId;
  if (headerAdminId) {
    return await requireAdmin(headerAdminId);
  }

  return { allowed: false, error: 'Unauthorized: Admin privileges required' };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { eventId, registrationIds } = body;

    if (!eventId || !Array.isArray(registrationIds) || registrationIds.length === 0) {
      return NextResponse.json(
        { error: 'eventId and registrationIds array are required' },
        { status: 400 }
      );
    }

    const adminUserId =
      (auth as any).userId || (auth as any).user?.id || body.AdminUserID || 'admin-1';

    let approvedCount = 0;
    let whatsappCount = 0;
    let emailCount = 0;

    for (const regId of registrationIds) {
      const result = await approveRegistrationAndDispatchTicket(regId, adminUserId);
      if (result.success) {
        approvedCount++;
        if (result.whatsappSent) whatsappCount++;
        if (result.emailSent) emailCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Approved ${approvedCount} student(s) & dispatched official QR Ticket(s) via WhatsApp (${whatsappCount}) & Email (${emailCount}).`,
      count: approvedCount,
      whatsappCount,
      emailCount,
    });
  } catch (error: any) {
    console.error('[Admin Approve Error]', error);
    return NextResponse.json(
      { error: error.message || 'Server error approving registrations' },
      { status: 500 }
    );
  }
}
