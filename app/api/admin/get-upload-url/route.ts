import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { AdminUserID, fileName } = body;

    let adminId = AdminUserID;
    if (!adminId) {
      const auth = await requireAdminFromCookies();
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 401 });
      adminId = auth.userId;
    } else {
      const auth = await requireAdmin(adminId);
      if (!auth.allowed) return NextResponse.json({ error: auth.error }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      presignedUrl: '/api/admin/upload',
      publicUrl: `/images/${fileName || 'default.jpg'}`,
      key: fileName || 'default.jpg',
      message: 'Upload handler ready.',
    });
  } catch (error: any) {
    console.error('[GetUploadUrl Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
