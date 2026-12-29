import { sendSesEmail } from '@/src/lib/aws-native';

const FROM_ADDRESS = (
  process.env.SES_FROM_EMAIL ||
  process.env.AWS_SES_FROM ||
  'infosachalsultan@gmail.com'
).replace(/[\uFEFF\s]+/g, '');
const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://main.d3jsqad8hwy3re.amplifyapp.com')
  .replace(/[\uFEFF\s]+/g, '')
  .replace(/\/+$/, '');

export function wrapHtml(bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>AWS Student Builder Group - University of Layyah</title>
</head>
<body style="margin:0;padding:0;background:#f5f3ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" style="max-width:600px;background:#ffffff;border:3px solid #13132B;box-shadow:6px 6px 0px #13132B;overflow:hidden">
<tr><td style="background:#F1671D;padding:24px 32px;border-bottom:3px solid #13132B">
  <div style="font-size:12px;font-weight:900;letter-spacing:1.5px;color:#13132B;text-transform:uppercase;background:#f5f3ef;display:inline-block;padding:4px 8px;margin-bottom:8px;border:2px solid #13132B">
    OFFICIAL CHAPTER
  </div>
  <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:900;letter-spacing:0.5px">AWS STUDENT BUILDER GROUP</h1>
  <p style="margin:4px 0 0;color:rgba(255,255,255,0.9);font-size:13px;font-weight:bold">University of Layyah &bull; Pakistan</p>
</td></tr>
<tr><td style="padding:32px 28px;background:#ffffff;color:#13132B">
  ${bodyHtml}
</td></tr>
<tr><td style="background:#13132B;padding:24px 32px;text-align:center;border-top:3px solid #13132B">
  <p style="margin:0;color:#f5f3ef;font-size:12px;font-weight:bold;letter-spacing:0.5px">AWS Student Builder Group &bull; University of Layyah</p>
  <p style="margin:6px 0 0;color:#888;font-size:11px">Katchehry Road, Layyah, Punjab, Pakistan</p>
  <p style="margin:10px 0 0;color:#666;font-size:10px">This is an automated transmission from the AWS SBG Layyah Event &amp; Attendance Management System.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function wrapText(bodyText: string): string {
  return `AWS STUDENT BUILDER GROUP - University of Layyah\n\n${bodyText}\n\n---\nAWS Student Builder Group | University of Layyah\nKatchehry Road, Layyah, Punjab, Pakistan`;
}

export async function sendEmail({
  to,
  subject,
  htmlBody,
  textBody = '',
  attachments = [],
}: {
  to: string[];
  subject: string;
  htmlBody: string;
  textBody?: string;
  attachments?: any[];
}) {
  if (attachments.length > 0) {
    console.warn('[SES] Attachments are not yet supported in simple SendEmailCommand; sending HTML/text body.');
  }
  const result = await sendSesEmail({
    from: `"AWS SBG University of Layyah" <${FROM_ADDRESS}>`,
    to,
    subject: `[AWS SBG] ${subject}`,
    htmlBody: wrapHtml(htmlBody),
    textBody: textBody || htmlBody.replace(/<[^>]*>/g, ''),
  });
  return { messageId: result.MessageId, ...result };
}

export async function sendBulkEmail({
  to,
  bcc,
  subject,
  htmlBody,
  textBody = '',
}: {
  to: string[];
  bcc?: string[];
  subject: string;
  htmlBody: string;
  textBody?: string;
}) {
  const result = await sendSesEmail({
    from: `"AWS SBG University of Layyah" <${FROM_ADDRESS}>`,
    to,
    bcc,
    subject: `[AWS SBG] ${subject}`,
    htmlBody: wrapHtml(htmlBody),
    textBody: textBody || htmlBody.replace(/<[^>]*>/g, ''),
  });
  return { messageId: result.MessageId, ...result };
}

// ── Email 1: OTP Verification ──────────────────────────────────────
export function otpVerificationHtml(name: string, otp: string, eventTitle?: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Thank you for applying to participate with the AWS Student Builder Group at the University of Layyah${eventTitle ? ` for <strong>${eventTitle}</strong>` : ''}.
</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Please enter the following 6-digit One-Time Password (OTP) to verify your Gmail address and complete your application submission:
</p>

<div style="background:#f5f3ef;border:3px solid #13132B;box-shadow:4px 4px 0px #13132B;padding:20px;text-align:center;margin:24px 0">
  <div style="font-size:11px;font-weight:900;letter-spacing:2px;color:#F1671D;text-transform:uppercase;margin-bottom:6px">VERIFICATION CODE</div>
  <div style="font-size:32px;font-weight:900;letter-spacing:6px;color:#13132B;font-family:monospace">${otp}</div>
  <div style="font-size:11px;color:#777;margin-top:6px">Expires in 10 minutes &bull; Single-use only</div>
</div>

<p style="margin:0 0 8px;color:#666;font-size:12px;line-height:1.5">
  If you did not initiate this request, please disregard this email. Never share your OTP with anyone.
</p>
`;
}

// ── Email 2: Registration Received ─────────────────────────────────
export function registrationReceivedHtml(name: string, eventTitle: string, regId: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<div style="background:#e0f2fe;border:2px solid #0284c7;padding:12px 16px;margin-bottom:20px;font-weight:bold;color:#0369a1;font-size:14px">
  ✓ Application Successfully Received &bull; Under Admin Review
</div>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Your registration for <strong>${eventTitle}</strong> has been received and logged in our system.
</p>

<table role="presentation" width="100%" cellpadding="8" cellspacing="0" style="background:#f5f3ef;border:2px solid #13132B;margin:20px 0;font-size:13px">
  <tr><td style="font-weight:bold;color:#555;width:140px;border-bottom:1px solid #ddd">Registration ID:</td><td style="font-family:monospace;font-weight:bold;border-bottom:1px solid #ddd">${regId}</td></tr>
  <tr><td style="font-weight:bold;color:#555;width:140px;border-bottom:1px solid #ddd">Event:</td><td style="font-weight:bold;border-bottom:1px solid #ddd">${eventTitle}</td></tr>
  <tr><td style="font-weight:bold;color:#555;width:140px">Review Status:</td><td><strong style="color:#d97706">Pending Administrative Approval</strong></td></tr>
</table>

<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Our event management team is reviewing registrations based on seat availability and academic criteria. You will receive an automated notification as soon as your application is approved and your digital QR ticket is finalized.
</p>
`;
}

// ── Email 3: Registration Approved ─────────────────────────────────
export function registrationApprovedHtml(name: string, eventTitle: string, regId: string, ticketUrl: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Congratulations <strong>${name}</strong>!</p>
<div style="background:#dcfce7;border:3px solid #16a34a;box-shadow:4px 4px 0px #16a34a;padding:16px;margin-bottom:20px">
  <div style="font-size:12px;font-weight:900;color:#15803d;letter-spacing:1px;text-transform:uppercase">ADMISSION STATUS</div>
  <div style="font-size:20px;font-weight:900;color:#166534;margin-top:4px">REGISTRATION APPROVED ✓</div>
</div>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Your seat for <strong>${eventTitle}</strong> has been officially approved by the AWS Student Builder Group organizers.
</p>

<div style="text-align:center;margin:28px 0">
  <a href="${ticketUrl}" style="background:#F1671D;color:#ffffff;font-size:15px;font-weight:900;text-decoration:none;padding:14px 28px;border:3px solid #13132B;box-shadow:4px 4px 0px #13132B;display:inline-block">
    VIEW &amp; DOWNLOAD YOUR TICKET &rarr;
  </a>
</div>

<p style="margin:0 0 8px;color:#666;font-size:13px;line-height:1.6">
  Please bring your digital QR ticket or printed copy with you to the venue. Our scanning volunteers will scan your QR code at the entrance for verification.
</p>
`;
}

// ── Email 4: Registration Rejected ─────────────────────────────────
export function registrationRejectedHtml(name: string, eventTitle: string, reason?: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Thank you for your interest in attending <strong>${eventTitle}</strong> with the AWS Student Builder Group at the University of Layyah.
</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Due to limited hall capacity and seat availability, we regret to inform you that we are unable to accommodate your registration for this specific session.
</p>
${reason ? `
<div style="background:#fef2f2;border:2px solid #ef4444;padding:14px;margin:20px 0;font-size:13px;color:#991b1b">
  <strong>Note from Event Organizers:</strong><br>${reason}
</div>` : ''}
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  We encourage you to stay active in our chapter and look out for upcoming workshops, certifications, and buildathons!
</p>
`;
}

// ── Email 5: Digital Ticket Delivery ───────────────────────────────
export function digitalTicketHtml(
  name: string,
  eventTitle: string,
  date: string,
  venue: string,
  regId: string,
  ticketToken: string,
  ticketUrl: string
): string {
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(ticketToken)}`;

  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<div style="background:#F1671D;color:#ffffff;padding:12px 18px;font-weight:900;font-size:14px;letter-spacing:1px;border:3px solid #13132B;box-shadow:4px 4px 0px #13132B">
  OFFICIAL EVENT ADMISSION PASS
</div>

<p style="margin:16px 0;color:#444;font-size:14px;line-height:1.6">
  Here is your verified digital admission ticket for <strong>${eventTitle}</strong>.
</p>

<!-- Brutalist Ticket Box -->
<div style="background:#f5f3ef;border:3px solid #13132B;box-shadow:6px 6px 0px #13132B;padding:24px;margin:24px 0;text-align:center">
  <div style="font-size:12px;font-weight:900;color:#F1671D;letter-spacing:2px;text-transform:uppercase">UNIVERSITY OF LAYYAH</div>
  <h2 style="margin:6px 0 16px;font-size:20px;font-weight:900;color:#13132B">${eventTitle}</h2>

  <div style="background:#ffffff;border:3px solid #13132B;display:inline-block;padding:12px;margin:12px auto">
    <img src="${qrImgUrl}" alt="QR Ticket" width="180" height="180" style="display:block" />
  </div>

  <div style="font-family:monospace;font-size:12px;color:#555;margin-top:6px">TOKEN: ${ticketToken}</div>

  <table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="margin-top:20px;text-align:left;font-size:13px;border-top:2px dashed #13132B;padding-top:16px">
    <tr><td style="font-weight:bold;color:#555">Attendee:</td><td style="font-weight:bold;color:#13132B">${name}</td></tr>
    <tr><td style="font-weight:bold;color:#555">Reg ID:</td><td style="font-family:monospace;font-weight:bold;color:#13132B">${regId}</td></tr>
    <tr><td style="font-weight:bold;color:#555">Date &amp; Time:</td><td style="font-weight:bold;color:#13132B">${date}</td></tr>
    <tr><td style="font-weight:bold;color:#555">Venue:</td><td style="font-weight:bold;color:#13132B">${venue}</td></tr>
  </table>
</div>

<div style="text-align:center;margin:24px 0">
  <a href="${ticketUrl}" style="background:#13132B;color:#ffffff;font-size:14px;font-weight:900;text-decoration:none;padding:12px 24px;border:3px solid #F1671D;box-shadow:4px 4px 0px #F1671D;display:inline-block">
    OPEN DIGITAL TICKET ONLINE &rarr;
  </a>
</div>

<p style="margin:0;color:#777;font-size:12px;line-height:1.5">
  Important: Present this QR code on your mobile screen or on paper at the registration counter for entry.
</p>
`;
}

// ── Email 6: Event Reminder ────────────────────────────────────────
export function eventReminderHtml(name: string, eventTitle: string, date: string, venue: string, ticketUrl: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Hello <strong>${name}</strong>,</p>
<div style="background:#fef3c7;border:2px solid #f59e0b;padding:12px 16px;margin-bottom:20px;font-weight:bold;color:#92400e;font-size:14px">
  ⏰ Event Reminder &bull; Coming Soon!
</div>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  This is a reminder that <strong>${eventTitle}</strong> will take place on <strong>${date}</strong> at <strong>${venue}</strong>.
</p>
<p style="margin:0 0 20px;color:#444;font-size:14px;line-height:1.6">
  Please ensure your phone is charged and have your ticket QR code ready for seamless scanning.
</p>
<div style="text-align:center;margin:20px 0">
  <a href="${ticketUrl}" style="background:#F1671D;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none;padding:12px 24px;display:inline-block;border:2px solid #13132B">
    View Ticket
  </a>
</div>
`;
}

// ── Email 7: Registration Cancelled ────────────────────────────────
export function registrationCancelledHtml(name: string, eventTitle: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  Your registration for <strong>${eventTitle}</strong> has been cancelled. Any issued QR tickets associated with this registration have been deactivated.
</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  If you believe this was an error, please reach out to the AWS Student Builder Group administrators.
</p>
`;
}

// ── Email 8: Event Update ──────────────────────────────────────────
export function eventUpdateHtml(name: string, eventTitle: string, updateMessage: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Dear <strong>${name}</strong>,</p>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">
  There is an important announcement regarding <strong>${eventTitle}</strong>:
</p>
<div style="background:#f5f3ef;border:2px solid #13132B;padding:16px;margin:20px 0;font-size:14px;line-height:1.6">
  ${updateMessage.replace(/\n/g, '<br>')}
</div>
<p style="margin:0;color:#666;font-size:13px">
  Best regards,<br><strong>AWS SBG Layyah Operations Team</strong>
</p>
`;
}

// ── Email 9: Welcome Email ──────────────────────────────────────────
export function welcomeEmailHtml(name: string, email: string = ''): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px">Welcome to the AWS Student Builder Group, <strong>${name}</strong>!</p>
<div style="background:#fef3c7;border:2px solid #F1671D;padding:16px;margin-bottom:20px">
  <p style="margin:0 0 8px;font-weight:900;color:#13132B;font-size:15px">🎉 Builder Passport Activated</p>
  <p style="margin:0;color:#555;font-size:13px">Your student passport ${email ? `(${email}) ` : ''}is now active. You can explore workshops, access digital passes, and attend AWS learning sessions at University of Layyah.</p>
</div>
<div style="text-align:center;margin:24px 0">
  <a href="${APP_URL}/dashboard" style="background:#13132B;color:#ffffff;font-size:14px;font-weight:900;text-decoration:none;padding:12px 24px;border:3px solid #F1671D;box-shadow:4px 4px 0px #F1671D;display:inline-block">
    ACCESS STUDENT PORTAL &rarr;
  </a>
</div>
<p style="margin:0;color:#666;font-size:12px">
  Keep building with us!<br><strong>AWS Student Builder Group &bull; University of Layyah</strong>
</p>
`;
}

// ── Email 10: Contact Notification ──────────────────────────────────
export function contactNotificationHtml(name: string, email: string, subject: string, message: string): string {
  return `
<p style="margin:0 0 16px;color:#13132B;font-size:16px"><strong>New Contact Form Inquiry</strong></p>
<table role="presentation" width="100%" style="border-collapse:collapse;margin-bottom:20px;border:2px solid #13132B">
  <tr><td style="padding:10px 14px;background:#f5f3ef;font-weight:bold;width:120px;border-bottom:1px solid #13132B">From</td><td style="padding:10px 14px;border-bottom:1px solid #13132B">${name} &lt;${email}&gt;</td></tr>
  <tr><td style="padding:10px 14px;background:#f5f3ef;font-weight:bold;border-bottom:1px solid #13132B">Subject</td><td style="padding:10px 14px;border-bottom:1px solid #13132B">${subject}</td></tr>
</table>
<div style="background:#ffffff;border:2px solid #13132B;padding:16px;font-size:14px;line-height:1.6">
  ${message.replace(/\n/g, '<br>')}
</div>
`;
}
