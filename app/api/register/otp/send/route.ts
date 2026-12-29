import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { sendEmail, otpVerificationHtml } from '@/src/lib/email';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email, name, eventId } = await request.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanName = (name || 'Student').trim();

    // Check for rate limiting: 15s cooldown
    const recent = await sql`
      SELECT created_at FROM email_verifications
      WHERE email = ${cleanEmail} AND created_at > NOW() - INTERVAL '15 seconds'
      ORDER BY created_at DESC LIMIT 1
    `;

    if (recent.length > 0) {
      return NextResponse.json(
        { error: 'Please wait a few seconds before requesting another verification code.' },
        { status: 429 }
      );
    }

    // Lookup event title if eventId provided
    let eventTitle = '';
    if (eventId) {
      const eventRes = await sql`SELECT title FROM events WHERE id = ${eventId}`;
      if (eventRes.length > 0) eventTitle = eventRes[0].title;
    }

    // Generate 6-digit OTP
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate previous unverified OTPs for this email
    await sql`
      DELETE FROM email_verifications
      WHERE email = ${cleanEmail} AND verified = FALSE
    `;

    // Save new OTP record
    await sql`
      INSERT INTO email_verifications (email, otp_hash, purpose, event_id, expires_at)
      VALUES (${cleanEmail}, ${otpHash}, 'registration', ${eventId || null}, ${expiresAt})
    `;

    // Attempt sending email with Nodemailer
    let emailSent = false;
    let smtpWarning = '';
    try {
      await sendEmail({
        to: [cleanEmail],
        subject: 'Verify Your AWS SBG Registration',
        htmlBody: otpVerificationHtml(cleanName, otpCode, eventTitle),
      });
      emailSent = true;
    } catch (emailErr: any) {
      console.warn('[OTP Send] SMTP delivery issue (falling back to direct code):', emailErr?.message || emailErr);
      smtpWarning = 'Email gateway is in fallback mode.';
    }

    return NextResponse.json({
      success: true,
      message: emailSent
        ? 'A 6-digit verification code has been dispatched to your email.'
        : 'Instant verification code generated.',
      emailSent,
      // Provide fallback OTP when email delivery is not available
      fallbackOtp: emailSent ? undefined : otpCode,
      warning: smtpWarning || undefined,
    });
  } catch (error: any) {
    console.error('[OTP Send Error]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send OTP code. Please verify email and try again.' },
      { status: 500 }
    );
  }
}
