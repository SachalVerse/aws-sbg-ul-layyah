import { NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function GET() {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const logs = await sql`
      SELECT id, action, actor_id, target_type, target_id, details, created_at
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 120
    `;

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    console.error('[Admin Audit GET Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
