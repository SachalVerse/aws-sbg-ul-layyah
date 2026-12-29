import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { sendEmail, welcomeEmailHtml } from '@/src/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { UserID, Email, FullName, University, Department, YearOfStudy } = body;

    if (!Email) {
      return NextResponse.json(
        { error: 'Missing required field: Email' },
        { status: 400 }
      );
    }

    const cleanEmail = Email.toLowerCase().trim();
    const cleanId = (UserID || cleanEmail.replace(/[^a-zA-Z0-9]/g, '-')).trim();
    const cleanName = (FullName || 'Student').trim();

    // Check if user already exists
    const existing = await sql`SELECT id FROM users WHERE email = ${cleanEmail}`;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'A passport with this email already exists. Please log in.' },
        { status: 409 }
      );
    }

    // Insert new student into users table
    await sql`
      INSERT INTO users (
        id, email, name, role, dept, year, university, created_at, updated_at
      )
      VALUES (
        ${cleanId}, ${cleanEmail}, ${cleanName}, 'student',
        ${Department || 'Computer Science'}, ${YearOfStudy || '1st Year'},
        ${University || 'University of Layyah'}, NOW(), NOW()
      )
    `;

    // Send Welcome Email
    try {
      await sendEmail({
        to: [cleanEmail],
        subject: 'Welcome to AWS SBG Layyah!',
        htmlBody: welcomeEmailHtml(cleanName),
      });
    } catch (emailErr) {
      console.warn('[Welcome Email Warning]', emailErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Student passport profile created successfully.',
      userId: cleanId,
      role: 'student',
    });
  } catch (error: any) {
    console.error('[Auth Sync Error]', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
