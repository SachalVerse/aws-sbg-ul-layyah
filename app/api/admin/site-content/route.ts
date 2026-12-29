import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';
import { getSiteCms, saveSiteCms } from '@/src/lib/public-cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cms = await getSiteCms();
    return NextResponse.json({ success: true, cms });
  } catch (error: any) {
    console.error('[Site Content GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to load site content' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, agenda, sponsors, contact, registration } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    const updated = await saveSiteCms({ agenda, sponsors, contact, registration });

    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES (
        'SITE_CMS_UPDATED',
        ${adminId},
        'SITE_CONTENT',
        'public_site_cms',
        ${JSON.stringify({
          agendaCount: updated.agenda.length,
          partnersCount: updated.sponsors.partners.length,
          showChiefGuest: updated.sponsors.showChiefGuest,
          registrationOpen: updated.registration.isOpen,
        })}
      )
    `.catch(() => undefined);

    try {
      revalidatePath('/', 'layout');
    } catch {
      // ignore if outside request revalidation context
    }

    return NextResponse.json({
      success: true,
      cms: updated,
      message: 'Website settings & registration controls updated live!',
    });
  } catch (error: any) {
    console.error('[Site Content POST Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save site content' },
      { status: 500 }
    );
  }
}
