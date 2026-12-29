import { getSESClient } from './aws-clients';
import { SendEmailCommand } from '@aws-sdk/client-ses';

const FROM_ADDRESS = 'AWS Student Builder Group <support@uol-aws.community>';

export function wrapHtml(bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f3ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;padding:40px 20px">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:3px solid #15151a;border-radius:0;overflow:hidden">
<tr><td style="background:#f1671d;padding:24px 32px;text-align:center">
<h1 style="margin:0;color:#ffffff;font-size:22px;letter-spacing:1px">AWS STUDENT BUILDER GROUP</h1>
<p style="margin:4px 0 0;color:rgba(255,255,255,0.85);font-size:13px">University of Layyah</p>
</td></tr>
<tr><td style="padding:32px">
${bodyHtml}
</td></tr>
<tr><td style="background:#15151a;padding:20px 32px;text-align:center">
<p style="margin:0;color:#888;font-size:11px;letter-spacing:0.5px">AWS Student Builder Group &bull; University of Layyah &bull; Katchehry Road, Layyah, Punjab, Pakistan</p>
<p style="margin:6px 0 0;color:#555;font-size:10px">This is an automated message from the AWS SBG Layyah system.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export function wrapText(bodyText) {
  return `AWS STUDENT BUILDER GROUP - University of Layyah\n\n${bodyText}\n\n---\nAWS Student Builder Group | University of Layyah\nKatchehry Road, Layyah, Punjab, Pakistan`;
}

export async function sendEmail({ to, subject, htmlBody, textBody = '' }) {
  const ses = getSESClient();
  await ses.send(
    new SendEmailCommand({
      Source: FROM_ADDRESS,
      Destination: { ToAddresses: to },
      Message: {
        Subject: { Data: `[AWS SBG] ${subject}`, Charset: 'UTF-8' },
        Body: {
          Html: { Data: wrapHtml(htmlBody), Charset: 'UTF-8' },
          Text: { Data: wrapText(textBody || htmlBody.replace(/<[^>]*>/g, '')), Charset: 'UTF-8' },
        },
      },
    })
  );
}

export function welcomeEmailHtml(name) {
  return `
<p style="margin:0 0 20px;color:#15151a;font-size:16px;line-height:1.6">Dear <strong style="color:#f1671d">${name}</strong>,</p>
<p style="margin:0 0 16px;color:#333;font-size:14px;line-height:1.6">Welcome to the <strong>AWS Student Builder Group</strong> at the University of Layyah! Your passport has been created successfully.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;border:2px solid #15151a;margin:24px 0;padding:20px">
<tr><td style="text-align:center">
<p style="margin:0 0 8px;color:#15151a;font-size:13px;font-weight:bold">WHAT'S NEXT?</p>
<p style="margin:0;color:#555;font-size:13px;line-height:1.8">✓ Join our WhatsApp community for updates<br>✓ Attend workshops and build real cloud projects<br>✓ Earn badges and certification vouchers<br>✓ Compete in cloud challenges</p>
</td></tr>
</table>
<p style="margin:0 0 8px;color:#333;font-size:14px;line-height:1.6">Visit your dashboard to track progress and RSVP for events.</p>
<p style="margin:0;color:#333;font-size:14px;line-height:1.6"><a href="http://localhost:3000/dashboard" style="color:#f1671d;font-weight:bold;text-decoration:none">Go to Dashboard &rarr;</a></p>
<p style="margin:24px 0 0;color:#666;font-size:13px;line-height:1.6">Best regards,<br><strong style="color:#15151a">AWS SBG Layyah Team</strong></p>
`;
}

export function contactNotificationHtml(name, email, subject, message) {
  return `
<p style="margin:0 0 20px;color:#15151a;font-size:16px;font-weight:bold">New Contact Form Submission</p>
<table role="presentation" width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #ddd;margin:16px 0">
<tr><td style="border-bottom:1px solid #ddd;font-weight:bold;color:#555;font-size:13px;width:100px">Name</td><td style="border-bottom:1px solid #ddd;color:#15151a;font-size:13px">${name}</td></tr>
<tr><td style="border-bottom:1px solid #ddd;font-weight:bold;color:#555;font-size:13px">Email</td><td style="border-bottom:1px solid #ddd;color:#15151a;font-size:13px">${email}</td></tr>
<tr><td style="border-bottom:1px solid #ddd;font-weight:bold;color:#555;font-size:13px">Subject</td><td style="border-bottom:1px solid #ddd;color:#15151a;font-size:13px">${subject}</td></tr>
<tr><td style="font-weight:bold;color:#555;font-size:13px;vertical-align:top">Message</td><td style="color:#15151a;font-size:13px;line-height:1.6">${message.replace(/\n/g, '<br>')}</td></tr>
</table>
<p style="margin:16px 0 0;color:#888;font-size:12px">Reply to <a href="mailto:${email}" style="color:#f1671d">${email}</a> to respond.</p>
`;
}
