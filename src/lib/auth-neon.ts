import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import sql from './db';
import bcrypt from 'bcryptjs';

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function generateId(): string {
  return crypto.randomUUID();
}

// ── Admin auth ──────────────────────────────────────────────────────

export async function requireAdmin(AdminUserID?: string) {
  if (!AdminUserID || typeof AdminUserID !== 'string') {
    return { allowed: false, error: 'AdminUserID is required' };
  }
  try {
    const result = await sql('SELECT role FROM users WHERE id = $1', [AdminUserID]);
    const user = result[0];
    if (!user) return { allowed: false, error: 'User not found' };
    if (user.role !== 'admin' && user.role !== 'superadmin') {
      return { allowed: false, error: 'Forbidden: Admin privileges required' };
    }
    return { allowed: true, user };
  } catch {
    return { allowed: false, error: 'Authorization check failed' };
  }
}

export async function requireAdminFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sbg_admin_token')?.value;
  if (!token) return { allowed: false, error: 'Not authenticated' };
  try {
    const result = await sql(
      'SELECT user_id, role, expires_at FROM sessions WHERE token = $1',
      [token]
    );
    const session = result[0];
    if (!session) return { allowed: false, error: 'Session not found' };
    if (new Date(session.expires_at) < new Date()) {
      await sql('DELETE FROM sessions WHERE token = $1', [token]);
      return { allowed: false, error: 'Session expired' };
    }
    if (session.role !== 'admin' && session.role !== 'superadmin') {
      return { allowed: false, error: 'Forbidden' };
    }
    return { allowed: true, userId: session.user_id, role: session.role };
  } catch {
    return { allowed: false, error: 'Auth check failed' };
  }
}

// ── Scanner Volunteer Auth ──────────────────────────────────────────

export async function requireScannerAuth(request: NextRequest) {
  // Check Authorization Bearer header first
  const authHeader = request.headers.get('authorization');
  let token = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else {
    // Check cookies
    const cookieStore = await cookies();
    token = cookieStore.get('sbg_scanner_token')?.value || cookieStore.get('sbg_admin_token')?.value || '';
  }

  if (!token) {
    return { allowed: false, error: 'Missing scanner authentication token', status: 401 };
  }

  try {
    const sessionResult = await sql(
      'SELECT user_id, role, expires_at FROM sessions WHERE token = $1',
      [token]
    );
    const session = sessionResult[0];
    if (!session) {
      return { allowed: false, error: 'Invalid or expired session token', status: 401 };
    }

    if (new Date(session.expires_at) < new Date()) {
      await sql('DELETE FROM sessions WHERE token = $1', [token]);
      return { allowed: false, error: 'Session expired', status: 401 };
    }

    const validRoles = ['admin', 'superadmin', 'event_admin', 'scanner', 'volunteer'];
    if (!validRoles.includes(String(session.role || '').toLowerCase())) {
      return { allowed: false, error: 'Forbidden: Scanner access required', status: 403 };
    }

    const userResult = await sql('SELECT id, email, name, role FROM users WHERE id = $1', [session.user_id]);
    const user = userResult[0];
    if (!user) {
      return { allowed: false, error: 'User account not found', status: 404 };
    }

    return { allowed: true, userId: user.id, role: session.role, user };
  } catch (err: any) {
    return { allowed: false, error: err.message || 'Authentication error', status: 500 };
  }
}

// ── Student auth ─────────────────────────────────────────────────────

export async function getCurrentUser(sessionToken?: string) {
  if (!sessionToken) return null;
  try {
    const result = await sql(
      'SELECT user_id, role, expires_at FROM sessions WHERE token = $1',
      [sessionToken]
    );
    const session = result[0];
    if (!session) return null;
    if (new Date(session.expires_at) < new Date()) {
      await sql('DELETE FROM sessions WHERE token = $1', [sessionToken]);
      return null;
    }
    const userResult = await sql('SELECT * FROM users WHERE id = $1', [session.user_id]);
    const user = userResult[0];
    if (!user) return null;
    return {
      UserID: user.id,
      Email: user.email,
      FullName: user.name,
      University: user.university,
      Department: user.dept,
      YearOfStudy: user.year,
      Role: user.role,
    };
  } catch {
    return null;
  }
}

export async function createSession(userId: string, role: string, durationMs = SESSION_DURATION_MS): Promise<string> {
  const token = generateId();
  const expiresAt = new Date(Date.now() + durationMs).toISOString();
  await sql(
    'INSERT INTO sessions (token, user_id, role, expires_at) VALUES ($1, $2, $3, $4)',
    [token, userId, role, expiresAt]
  );
  return token;
}

export async function deleteSession(token: string) {
  await sql('DELETE FROM sessions WHERE token = $1', [token]);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
