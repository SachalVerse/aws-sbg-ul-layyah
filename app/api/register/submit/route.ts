import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { sendEmail, registrationReceivedHtml } from '@/src/lib/email';
import {
  WHATSAPP_CONFIG,
  getPaymentWhatsAppSettings,
  notifyWhatsAppOnRegistration,
} from '@/src/lib/whatsapp';
import { NEON_BUCKET_NAME, uploadToNeonStorage } from '@/src/lib/neon-storage';
import { getSiteCms } from '@/src/lib/public-cms';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const cms = await getSiteCms();
    if (!cms.registration.isOpen) {
      return NextResponse.json(
        {
          error:
            cms.registration.closedMessage ||
            'Registration is currently closed.',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      eventId,
      fullName,
      email,
      phone,
      gender,
      cnic,
      university,
      organization,
      department,
      degreeProgram,
      semester,
      studentId,
      github,
      linkedin,
      technicalInterests,
      awsExperience,
      paymentSlipUrl,
      paymentTxId,
      paymentMethod,
    } = body;

    if (!eventId || !fullName || !email) {
      return NextResponse.json(
        { error: 'Event, Full Name, and Email are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanName = String(fullName).trim();
    const cleanOrg = String(university || organization || 'University of Layyah').trim();
    const cleanGender = gender ? String(gender).trim() : null;
    const cleanCnic = cnic ? String(cnic).replace(/[^0-9]/g, '').trim() || null : null;

    const eventRows = await sql`
      SELECT id, title, status, max_attendees, registration_fee, jazzcash_number, admin_whatsapp_number
      FROM events WHERE id = ${eventId}
    `;
    if (eventRows.length === 0) {
      return NextResponse.json({ error: 'Selected event not found.' }, { status: 404 });
    }

    const event = eventRows[0];
    if (event.status === 'Cancelled') {
      return NextResponse.json({ error: 'This event has been cancelled.' }, { status: 400 });
    }
    if (event.status === 'Registration Closed' || event.status === 'Past' || event.status === 'Completed') {
      return NextResponse.json(
        {
          error:
            cms.registration.closedMessage ||
            'Registration for this event is closed.',
        },
        { status: 403 }
      );
    }

    const globalSettings = await getPaymentWhatsAppSettings();
    const eventFee =
      event.registration_fee !== null && event.registration_fee !== undefined
        ? Number(event.registration_fee)
        : globalSettings.defaultRegistrationFee;

    if (eventFee > 0 && !paymentSlipUrl) {
      return NextResponse.json(
        {
          error: `Please pay the PKR ${eventFee} registration fee and upload your payment receipt first.`,
        },
        { status: 400 }
      );
    }

    const existing = await sql`
      SELECT id, approval_status FROM event_registrations
      WHERE event_id = ${eventId} AND email = ${cleanEmail}
    `;

    if (existing.length > 0) {
      return NextResponse.json(
        {
          error: `You are already registered for this event (Reference: ${existing[0].id} · Status: ${existing[0].approval_status}).`,
        },
        { status: 409 }
      );
    }

    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const regId = `REG-${eventId.slice(0, 8).toUpperCase()}-${randomHex}`;
    const paymentStatus = eventFee > 0 ? 'Pending' : 'Free';

    // Store Payment Slip in Neon S3-Compatible Object Storage (`awscheck` bucket) if passed as base64 Data URL
    let finalSlipUrl: string | null = paymentSlipUrl || null;
    if (finalSlipUrl && finalSlipUrl.startsWith('data:')) {
      try {
        const storedObj = await uploadToNeonStorage({
          dataUrl: finalSlipUrl,
          fileName: `slip-${regId}.jpg`,
          bucket: NEON_BUCKET_NAME,
          folder: 'payment-slips',
          uploadedBy: cleanEmail,
        });
        finalSlipUrl = storedObj.publicUrl;
      } catch (storageErr) {
        console.warn('[Neon Object Storage upload fallback]:', storageErr);
      }
    }

    const payMethodLabel = paymentMethod || 'JazzCash';

    // Insert direct event registration (no student portal login required)
    await sql`
      INSERT INTO event_registrations (
        id, event_id, user_id, full_name, email, phone, gender, cnic,
        university, department, degree_program, semester, student_id,
        github, linkedin, technical_interests, aws_experience,
        is_guest, email_verified, approval_status,
        payment_amount, payment_method, payment_slip_url, payment_tx_id, payment_status,
        created_at, updated_at
      )
      VALUES (
        ${regId}, ${eventId}, ${null}, ${cleanName}, ${cleanEmail}, ${phone || null}, ${cleanGender}, ${cleanCnic},
        ${cleanOrg}, ${department || null}, ${degreeProgram || null},
        ${semester || null}, ${studentId || null},
        ${github || null}, ${linkedin || null}, ${technicalInterests || null}, ${awsExperience || null},
        TRUE, TRUE, 'Pending',
        ${eventFee}, ${payMethodLabel}, ${finalSlipUrl}, ${paymentTxId || null}, ${paymentStatus},
        NOW(), NOW()
      )
    `;

    // Dispatch to WhatsApp Agent Server (`https://omnimind-whatsapp-agent.vercel.app`) + Admin Email in parallel
    let whatsappNotified = false;

    const whatsappTask = (async () => {
      try {
        const waRes = await notifyWhatsAppOnRegistration({
          regId,
          eventId,
          eventTitle: event.title,
          fullName: cleanName,
          email: cleanEmail,
          phone: phone || null,
          gender: cleanGender,
          cnic: cleanCnic,
          university: cleanOrg,
          department: department || null,
          semester: semester || null,
          studentId: studentId || null,
          paymentAmount: eventFee,
          paymentMethod: payMethodLabel,
          paymentTxId: paymentTxId || null,
          paymentSlipDataUrl: finalSlipUrl,
          eventAdminPhone: event.admin_whatsapp_number || globalSettings.adminWhatsappNumber,
        });
        whatsappNotified = waRes.adminNotified;
      } catch (waErr) {
        console.warn('[WhatsApp Notification Error]', waErr);
      }
    })();

    const emailTask = (async () => {
      try {
        await sendEmail({
          to: [cleanEmail],
          subject: `Registration Received (${regId}) — ${event.title}`,
          htmlBody: registrationReceivedHtml(cleanName, event.title, regId),
        });

        const adminEmail = process.env.EMAIL_USER || 'infosachalsultan@gmail.com';
        const adminPortalUrl = `${WHATSAPP_CONFIG.APP_URL}/admin/events/${eventId}`;
        await sendEmail({
          to: [adminEmail],
          subject: `New Registration & Payment Receipt (${regId}) — ${cleanName}`,
          htmlBody: `
            <p style="margin:0 0 12px;font-size:15px;color:#13132B"><strong>New Event Registration &amp; Payment Receipt</strong></p>
            <table role="presentation" width="100%" cellpadding="8" cellspacing="0" style="background:#f5f3ef;border:2px solid #13132B;margin:16px 0;font-size:13px">
              <tr><td style="font-weight:bold;width:140px">Registration ID:</td><td style="font-family:monospace;font-weight:bold;color:#9b59f5">${regId}</td></tr>
              <tr><td style="font-weight:bold">Event:</td><td><strong>${event.title}</strong></td></tr>
              <tr><td style="font-weight:bold">Full Name:</td><td>${cleanName}${cleanGender ? ` (${cleanGender})` : ''}</td></tr>
              <tr><td style="font-weight:bold">Email / Phone:</td><td>${cleanEmail} &bull; ${phone || 'N/A'}</td></tr>
              ${cleanCnic ? `<tr><td style="font-weight:bold">CNIC:</td><td>${cleanCnic}</td></tr>` : ''}
              <tr><td style="font-weight:bold">University / Org:</td><td>${cleanOrg}${department ? ` &mdash; ${department}` : ''}</td></tr>
              <tr><td style="font-weight:bold">Fee Paid:</td><td><strong style="color:#16a34a">${eventFee > 0 ? `PKR ${eventFee} (${payMethodLabel})` : 'FREE PASS'}</strong></td></tr>
              <tr><td style="font-weight:bold">Transaction ID:</td><td>${paymentTxId || 'N/A'}</td></tr>
              <tr><td style="font-weight:bold">Receipt URL:</td><td><a href="${finalSlipUrl || '#'}">${finalSlipUrl || 'N/A'}</a></td></tr>
            </table>
            ${
              finalSlipUrl
                ? `<div style="margin:16px 0;text-align:center;background:#0a0a0f;padding:12px;border:2px solid #9b59f5;border-radius:8px">
                    <div style="color:#ff9900;font-size:11px;font-family:monospace;font-weight:bold;margin-bottom:8px">NEON OBJECT STORAGE (BUCKET: ${NEON_BUCKET_NAME})</div>
                    <img src="${finalSlipUrl}" alt="Payment Receipt" style="max-width:100%;max-height:420px;border:1px solid rgba(255,255,255,0.2);border-radius:6px" />
                  </div>`
                : ''
            }
            <div style="text-align:center;margin:20px 0">
              <a href="${adminPortalUrl}" style="background:#9b59f5;color:#ffffff;font-size:14px;font-weight:800;text-decoration:none;padding:12px 24px;border-radius:8px;display:inline-block">
                OPEN ADMIN PORTAL TO VERIFY &amp; ISSUE QR PASS &rarr;
              </a>
            </div>
          `,
        });
      } catch (emailErr) {
        console.warn('[Confirmation Email Error]', emailErr);
      }
    })();

    await Promise.allSettled([whatsappTask, emailTask]);

    return NextResponse.json({
      success: true,
      registrationId: regId,
      eventTitle: event.title,
      paymentAmount: eventFee,
      paymentSlipUrl: finalSlipUrl,
      whatsappAgentUrl: WHATSAPP_CONFIG.AGENT_SERVER_URL,
      whatsappNotified,
      message:
        'Registration confirmed! Your payment receipt has been uploaded and sent for verification.',
    });
  } catch (error: any) {
    console.error('[Registration Submit Error]', error);
    return NextResponse.json(
      {
        error:
          error.message || 'Registration failed due to a server error. Please try again.',
      },
      { status: 500 }
    );
  }
}
