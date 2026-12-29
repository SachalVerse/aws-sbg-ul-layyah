import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sql from '@/src/lib/db';
import { requireAdmin, requireAdminFromCookies } from '@/src/lib/auth-neon';

export const dynamic = 'force-dynamic';

async function checkAdmin(request: NextRequest, bodyAdminId?: string) {
  const cookieAuth = await requireAdminFromCookies();
  if (cookieAuth.allowed) return cookieAuth;

  const headerAdminId = request.headers.get('x-admin-id') || bodyAdminId;
  if (headerAdminId) {
    return await requireAdmin(headerAdminId);
  }

  return { allowed: false, error: 'Unauthorized: Admin authentication required' };
}

function normalizeSocialUrl(raw: unknown, fallback = ''): string {
  const str = String(raw ?? '').trim();
  if (!str) return fallback;
  if (/^https?:\/\//i.test(str)) return str;
  if (str.includes('.') && !str.includes(' ')) return `https://${str}`;
  return str;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await checkAdmin(request);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const members = await sql`
      SELECT 
        id,
        name,
        role,
        COALESCE(category, dept, 'Cloud') AS category,
        COALESCE(bg_color, '#9b59f5') AS bg_color,
        COALESCE(image_url, photo_url, '') AS image_url,
        COALESCE(linkedin, '') AS linkedin,
        COALESCE(github, '') AS github,
        COALESCE(bio, '') AS bio,
        COALESCE(is_leader, is_lead, FALSE) AS is_leader,
        COALESCE(display_order, sort_order, 0) AS display_order,
        created_at
      FROM team_members
      ORDER BY COALESCE(is_leader, is_lead, FALSE) DESC, COALESCE(display_order, sort_order, 0) ASC, id ASC
    `;

    return NextResponse.json({ success: true, members });
  } catch (error: any) {
    console.error('[Admin Team GET Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const {
      id,
      name,
      role,
      category = 'Cloud',
      bg_color = '#9b59f5',
      image_url = '',
      linkedin = '',
      github = '',
      bio = '',
      is_leader = false,
      display_order = 0,
    } = body;

    const cleanName = String(name || '').trim();
    const cleanRole = String(role || '').trim();
    if (!cleanName || !cleanRole) {
      return NextResponse.json({ error: 'Name and Role are required' }, { status: 400 });
    }

    const cleanImg = String(image_url || '').trim();
    const cleanLinkedin = normalizeSocialUrl(linkedin);
    const cleanGithub = normalizeSocialUrl(github);
    const cleanOrder = parseInt(String(display_order), 10) || 0;

    if (is_leader) {
      await sql`
        UPDATE team_members
        SET is_leader = FALSE, is_lead = FALSE
      `;
    }

    const numericId = id !== undefined && id !== null && String(id).trim() !== '' ? Number(id) : NaN;

    if (!Number.isNaN(numericId) && numericId > 0) {
      const existing = await sql`SELECT id FROM team_members WHERE id = ${numericId}`;
      if (existing.length > 0) {
        await sql`
          UPDATE team_members
          SET 
            name = ${cleanName},
            role = ${cleanRole},
            category = ${category},
            dept = ${category},
            bg_color = ${bg_color},
            image_url = ${cleanImg},
            photo_url = ${cleanImg},
            linkedin = ${cleanLinkedin},
            github = ${cleanGithub},
            bio = ${bio},
            is_leader = ${Boolean(is_leader)},
            is_lead = ${Boolean(is_leader)},
            display_order = ${cleanOrder},
            sort_order = ${cleanOrder},
            updated_at = NOW()
          WHERE id = ${numericId}
        `;

        try {
          revalidatePath('/', 'layout');
          revalidatePath('/team');
        } catch {}

        return NextResponse.json({
          success: true,
          id: numericId,
          message: 'Team member updated successfully.',
        });
      }
    }

    // Insert new member using PostgreSQL SERIAL primary key (omit `id` column!)
    const inserted = await sql`
      INSERT INTO team_members (
        name, role, category, dept, bg_color, image_url, photo_url,
        linkedin, github, bio, is_leader, is_lead, display_order, sort_order, created_at, updated_at
      ) VALUES (
        ${cleanName}, ${cleanRole}, ${category}, ${category}, ${bg_color}, ${cleanImg}, ${cleanImg},
        ${cleanLinkedin}, ${cleanGithub}, ${bio}, ${Boolean(is_leader)}, ${Boolean(is_leader)}, ${cleanOrder}, ${cleanOrder}, NOW(), NOW()
      )
      RETURNING id
    `;

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/team');
    } catch {}

    return NextResponse.json({
      success: true,
      id: inserted[0]?.id,
      message: 'New team member added successfully.',
    });
  } catch (error: any) {
    console.error('[Admin Team POST Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const auth = await checkAdmin(request, body.AdminUserID);
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { id } = body;
    const numericId = Number(id);
    if (!id || Number.isNaN(numericId)) {
      return NextResponse.json({ error: 'Valid numeric member id is required' }, { status: 400 });
    }

    await sql`DELETE FROM team_members WHERE id = ${numericId}`;

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/team');
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Team member removed from chapter roster.',
    });
  } catch (error: any) {
    console.error('[Admin Team DELETE Error]', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
