import sql from '@/src/lib/db';
import { sendEmail, digitalTicketHtml, registrationRejectedHtml } from '@/src/lib/email';
import crypto from 'crypto';

export const WHATSAPP_CONFIG = {
  AGENT_SERVER_URL: (
    process.env.WHATSAPP_AGENT_URL ||
    process.env.NEXT_PUBLIC_WHATSAPP_AGENT_URL ||
    'https://omnimind-whatsapp-agent.vercel.app'
  )
    .replace(/[\uFEFF\s]+/g, '')
    .replace(/\/+$/, ''),
  GRAPH_VERSION: (process.env.WHATSAPP_GRAPH_VERSION || 'v21.0').replace(/[\uFEFF\s]+/g, ''),
  ACCESS_TOKEN: (
    process.env.WHATSAPP_ACCESS_TOKEN ||
    'EAAVs9PLdwf0BS0ZBz8OoI2FTxrjIvwKVCFbZCDP5pI2D2DeJYNufYVVL3Qeru0cPwswtiekmPuSKGRTIy4MlZAF3hgmGmcNXEZCwUyYBqd2ZB5FRvts3Qe2aC2a9S9DkZCErbeLZCNy9JP27O6o4xZCKKhHgHSsRHbQOCwt8fmN4vue2A6madgeo0nf0LK1XxQZDZD'
  ).replace(/[\uFEFF\s]+/g, ''),
  PHONE_NUMBER_ID: (process.env.WHATSAPP_PHONE_NUMBER_ID || '1355032347704139').replace(/[\uFEFF\s]+/g, ''),
  WABA_ID: (process.env.WHATSAPP_WABA_ID || '1805138040688402').replace(/[\uFEFF\s]+/g, ''),
  BUSINESS_ID: (process.env.WHATSAPP_BUSINESS_ID || '1105927008992134').replace(/[\uFEFF\s]+/g, ''),
  REGISTERED_NUMBER: (process.env.WHATSAPP_REGISTERED_NUMBER || '+923440442160').replace(/[\uFEFF\s]+/g, ''),
  WEBHOOK_VERIFY_TOKEN: (process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'omnimind_whatsapp_verify_2026').replace(/[\uFEFF\s]+/g, ''),
  GROQ_API_KEY: (process.env.GROQ_API_KEY || '').replace(/[\uFEFF\s]+/g, ''),
  GROQ_BASE_URL: (process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1')
    .replace(/[\uFEFF\s]+/g, '')
    .replace(/\/+$/, ''),
  GROQ_MODEL: (process.env.GROQ_MODEL || 'openai/gpt-oss-20b').replace(/[\uFEFF\s]+/g, ''),
  APP_URL: (process.env.NEXT_PUBLIC_APP_URL || 'https://awsbuilderlayyah-kappa.vercel.app')
    .replace(/[\uFEFF\s]+/g, '')
    .replace(/\/+$/, ''),
};

export interface PaymentWhatsAppSettings {
  defaultRegistrationFee: number;
  jazzcashNumber: string;
  jazzcashAccountName: string;
  easypaisaNumber?: string;
  easypaisaAccountName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountTitle?: string;
  adminWhatsappNumber: string;
  botWhatsappNumber: string;
  whatsappAgentUrl: string;
  neonBucketName: string;
  paymentInstructions: string;
  adminReviewerPhones?: string[];
}

export const DEFAULT_PAYMENT_SETTINGS: PaymentWhatsAppSettings = {
  defaultRegistrationFee: 300,
  jazzcashNumber: '03440442160',
  jazzcashAccountName: 'Sachal (AWS Student Builder Group)',
  easypaisaNumber: '03440442160',
  easypaisaAccountName: 'Sachal (AWS Student Builder Group)',
  bankName: 'Raast / JazzCash IBFT',
  bankAccountNumber: '03440442160',
  bankAccountTitle: 'Sachal (AWS Student Builder Group)',
  adminWhatsappNumber: '03188201502',
  botWhatsappNumber: '+923440442160',
  whatsappAgentUrl: 'https://omnimind-whatsapp-agent.vercel.app',
  neonBucketName: 'awscheck',
  paymentInstructions:
    'Please pay the registration fee to the account above, take a clear screenshot of your receipt, and upload it below.',
  adminReviewerPhones: [],
};

/**
 * Normalizes Pakistani & international phone numbers for Meta WhatsApp Cloud API.
 * e.g. "0300-1234567" -> "923001234567", "+92 344 0442160" -> "923440442160"
 */
export function normalizeWhatsAppPhone(raw?: string | null): string {
  if (!raw) return '';
  let digits = String(raw).replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('03') && digits.length === 11) {
    digits = '92' + digits.slice(1);
  } else if (digits.startsWith('3') && digits.length === 10) {
    digits = '92' + digits;
  }
  return digits;
}

export const BOT_SELF_PHONE = normalizeWhatsAppPhone(WHATSAPP_CONFIG.REGISTERED_NUMBER);

export function isBotSelfPhone(raw?: string | null): boolean {
  const clean = normalizeWhatsAppPhone(raw);
  return Boolean(clean && BOT_SELF_PHONE && clean === BOT_SELF_PHONE);
}

/**
 * Checks if the recipient has sent an incoming message to the Cloud API bot within the last 24 hours.
 * Meta WhatsApp Cloud API drops free-form text/image/interactive messages (error 131047) outside the 24h window.
 */
export async function isWithin24HourWindow(rawPhone?: string | null): Promise<boolean> {
  const cleanPhone = normalizeWhatsAppPhone(rawPhone);
  if (!cleanPhone || cleanPhone.length < 10) return false;
  try {
    const rows = await sql`
      SELECT 1
      FROM whatsapp_bot_logs
      WHERE sender_phone = ${cleanPhone}
        AND id LIKE 'wamid.%'
        AND created_at > NOW() - INTERVAL '23 hours 50 minutes'
      LIMIT 1
    `;
    return rows.length > 0;
  } catch {
    return false;
  }
}

/**
 * Fetches global Payment & WhatsApp settings from `site_content`.
 */
export async function getPaymentWhatsAppSettings(): Promise<PaymentWhatsAppSettings> {
  try {
    const rows = await sql`
      SELECT value FROM site_content WHERE key = 'payment_whatsapp_settings' ORDER BY updated_at DESC LIMIT 1
    `;
    if (rows.length > 0 && rows[0].value) {
      const parsed =
        typeof rows[0].value === 'string' ? JSON.parse(rows[0].value) : rows[0].value;
      return {
        ...DEFAULT_PAYMENT_SETTINGS,
        ...parsed,
      };
    }
  } catch (err) {
    console.warn('[getPaymentWhatsAppSettings] fallback to defaults:', err);
  }
  return DEFAULT_PAYMENT_SETTINGS;
}

/**
 * Saves global Payment & WhatsApp settings into `site_content`.
 */
export async function savePaymentWhatsAppSettings(
  partial: Partial<PaymentWhatsAppSettings>
): Promise<PaymentWhatsAppSettings> {
  const current = await getPaymentWhatsAppSettings();
  const updated: PaymentWhatsAppSettings = {
    ...current,
    ...partial,
  };

  const existing = await sql`SELECT id FROM site_content WHERE key = 'payment_whatsapp_settings'`;
  if (existing.length > 0) {
    await sql`
      UPDATE site_content
      SET value = ${JSON.stringify(updated)}::jsonb, updated_at = NOW()
      WHERE key = 'payment_whatsapp_settings'
    `;
  } else {
    await sql`
      INSERT INTO site_content (section, key, value, updated_at)
      VALUES ('payment_whatsapp', 'payment_whatsapp_settings', ${JSON.stringify(updated)}::jsonb, NOW())
    `;
  }

  return updated;
}

/**
 * Low-level Meta Graph API call for WhatsApp Cloud API.
 */
export async function callWhatsAppGraph<T = any>(
  endpoint: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T }> {
  const url = `https://graph.facebook.com/${WHATSAPP_CONFIG.GRAPH_VERSION}${endpoint}`;
  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${WHATSAPP_CONFIG.ACCESS_TOKEN}`,
      ...(init?.headers as Record<string, string>),
    };
    if (!(init?.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(url, {
      ...init,
      headers,
    });
    const data = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, data };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      data: { error: { message: err?.message || String(err) } } as any,
    };
  }
}

/**
 * Sends a standard text message via the deployed WhatsApp Agent Server (`omnimind-whatsapp-agent.vercel.app`)
 * with direct Graph API fallback.
 */
export async function sendWhatsAppText(toPhone: string, text: string, previewUrl = false) {
  const cleanPhone = normalizeWhatsAppPhone(toPhone);
  if (!cleanPhone || cleanPhone.length < 10 || isBotSelfPhone(cleanPhone)) {
    return {
      ok: false,
      status: 400,
      data: {
        error: isBotSelfPhone(cleanPhone)
          ? 'Cannot send WhatsApp message to the Cloud API bot sender number itself.'
          : 'Invalid phone number',
      },
    };
  }

  return await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanPhone,
      type: 'text',
      text: {
        preview_url: previewUrl,
        body: text,
      },
    }),
  });
}

/**
 * Sends an approved Meta WhatsApp Utility/Marketing Template message (delivers even outside the 24h window).
 */
export async function sendWhatsAppTemplate(
  toPhone: string,
  templateName: string,
  bodyParams: string[] = [],
  languageCode = 'en_US'
) {
  const cleanPhone = normalizeWhatsAppPhone(toPhone);
  if (!cleanPhone || cleanPhone.length < 10 || isBotSelfPhone(cleanPhone)) {
    return { ok: false, status: 400, data: { error: 'Invalid recipient phone number' } };
  }

  const templateObj: Record<string, any> = {
    name: templateName,
    language: { code: languageCode },
  };

  if (bodyParams.length > 0) {
    templateObj.components = [
      {
        type: 'body',
        parameters: bodyParams.map((val) => ({
          type: 'text',
          text: String(val || '-').slice(0, 500),
        })),
      },
    ];
  }

  return await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: cleanPhone,
      type: 'template',
      template: templateObj,
    }),
  });
}

/**
 * Uploads a Data URL or Buffer directly to Meta WhatsApp Media API.
 */
export async function uploadMediaToWhatsApp(
  source: string | Buffer,
  mimeType = 'image/jpeg',
  filename = 'payment-slip.jpg'
): Promise<string | null> {
  try {
    let buffer: Buffer;
    let detectedMime = mimeType;

    if (typeof source === 'string') {
      if (source.startsWith('data:')) {
        const match = source.match(/^data:([^;]+);base64,(.+)$/);
        if (!match) return null;
        detectedMime = match[1] || 'image/jpeg';
        buffer = Buffer.from(match[2], 'base64');
      } else if (source.startsWith('http://') || source.startsWith('https://')) {
        const imgRes = await fetch(source);
        if (!imgRes.ok) return null;
        detectedMime = imgRes.headers.get('content-type') || 'image/jpeg';
        const arrayBuf = await imgRes.arrayBuffer();
        buffer = Buffer.from(arrayBuf);
      } else {
        buffer = Buffer.from(source, 'base64');
      }
    } else {
      buffer = source;
    }

    const ext = detectedMime.includes('png') ? 'png' : detectedMime.includes('webp') ? 'webp' : 'jpg';
    const formData = new FormData();
    formData.append('messaging_product', 'whatsapp');
    formData.append('type', detectedMime);
    const blob = new Blob([new Uint8Array(buffer)], { type: detectedMime });
    formData.append('file', blob, filename.endsWith(ext) ? filename : `slip.${ext}`);

    const res = await callWhatsAppGraph<{ id?: string }>(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/media`, {
      method: 'POST',
      body: formData,
    });

    if (res.ok && res.data?.id) {
      return res.data.id;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Sends an image message (by `mediaId` or public `imageUrl` from Neon Object Storage `aws_check`).
 */
export async function sendWhatsAppImage(params: {
  toPhone: string;
  mediaId?: string | null;
  imageUrl?: string | null;
  caption?: string;
}) {
  const cleanPhone = normalizeWhatsAppPhone(params.toPhone);
  if (!cleanPhone || cleanPhone.length < 10) {
    return { ok: false, status: 400, data: { error: 'Invalid phone number' } };
  }

  const imageObj: Record<string, string> = {};
  if (params.mediaId) {
    imageObj.id = params.mediaId;
  } else if (params.imageUrl) {
    imageObj.link = params.imageUrl;
  } else {
    return { ok: false, status: 400, data: { error: 'No mediaId or imageUrl provided' } };
  }

  if (params.caption) {
    imageObj.caption = params.caption.slice(0, 1024);
  }

  return await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanPhone,
      type: 'image',
      image: imageObj,
    }),
  });
}

/**
 * Sends an Interactive Button message (with Neon Object Storage Image Header) to the Admin.
 */
export async function sendWhatsAppInteractiveApproval(params: {
  toPhone: string;
  regId: string;
  bodyText: string;
  mediaId?: string | null;
  imageUrl?: string | null;
}) {
  const cleanPhone = normalizeWhatsAppPhone(params.toPhone);
  if (!cleanPhone || cleanPhone.length < 10 || isBotSelfPhone(cleanPhone)) {
    return {
      ok: false,
      status: 400,
      data: {
        error: isBotSelfPhone(cleanPhone)
          ? 'Cannot send WhatsApp message to the Cloud API bot sender number itself.'
          : 'Invalid phone number',
      },
    };
  }

  // Always prefer uploading image bytes directly to Meta Media API to avoid async URL crawler drops (131053)
  let resolvedMediaId = params.mediaId || null;
  if (!resolvedMediaId && params.imageUrl) {
    resolvedMediaId = await uploadMediaToWhatsApp(
      params.imageUrl,
      'image/jpeg',
      `slip-${params.regId}.jpg`
    );
  }

  const interactive: Record<string, any> = {
    type: 'button',
    body: {
      text: params.bodyText.slice(0, 1024),
    },
    footer: {
      text: 'AWS Student Builder Group — Layyah',
    },
    action: {
      buttons: [
        {
          type: 'reply',
          reply: {
            id: `APPROVE_${params.regId}`,
            title: 'Approve (OK)',
          },
        },
        {
          type: 'reply',
          reply: {
            id: `REJECT_${params.regId}`,
            title: 'Reject',
          },
        },
      ],
    },
  };

  if (resolvedMediaId) {
    interactive.header = {
      type: 'image',
      image: { id: resolvedMediaId },
    };
  } else if (params.imageUrl && params.imageUrl.startsWith('https://')) {
    interactive.header = {
      type: 'image',
      image: { link: params.imageUrl },
    };
  }

  const res = await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanPhone,
      type: 'interactive',
      interactive,
    }),
  });

  if (!res.ok) {
    if (resolvedMediaId || params.imageUrl) {
      await sendWhatsAppImage({
        toPhone: cleanPhone,
        mediaId: resolvedMediaId,
        imageUrl: params.imageUrl,
        caption: params.bodyText,
      });
    }
    delete interactive.header;
    const retryRes = await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: cleanPhone,
        type: 'interactive',
        interactive,
      }),
    });
    if (retryRes.ok) return retryRes;
    return await sendWhatsAppText(cleanPhone, params.bodyText, true);
  }

  return res;
}

/**
 * Records a WhatsApp interaction in `whatsapp_bot_logs` table.
 */
export async function logWhatsAppInteraction(entry: {
  id?: string;
  senderPhone: string;
  senderName?: string;
  incomingText: string;
  mediaType?: string;
  replyText: string;
  aiModel?: string;
  deliveryStatus?: 'sent' | 'failed';
  deliveryError?: string;
}) {
  try {
    const id = entry.id || `wa_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
    await sql`
      INSERT INTO whatsapp_bot_logs (
        id, sender_phone, sender_name, incoming_text, media_type,
        reply_text, ai_model, delivery_status, delivery_error, created_at
      )
      VALUES (
        ${id},
        ${entry.senderPhone},
        ${entry.senderName || entry.senderPhone},
        ${entry.incomingText},
        ${entry.mediaType || 'text'},
        ${entry.replyText},
        ${entry.aiModel || WHATSAPP_CONFIG.GROQ_MODEL},
        ${entry.deliveryStatus || 'sent'},
        ${entry.deliveryError || null},
        NOW()
      )
      ON CONFLICT (id) DO NOTHING
    `;
  } catch (err) {
    console.warn('[logWhatsAppInteraction] failed:', err);
  }
}

/**
 * Dispatches the Payment Slip (stored in Neon Object Storage `aws_check`) & Registration Alert
 * via the deployed WhatsApp Agent Server (`https://omnimind-whatsapp-agent.vercel.app`)
 * to the Admin's WhatsApp Number(s) and sends confirmation to the Student.
 */
export async function notifyWhatsAppOnRegistration(params: {
  regId: string;
  eventId: string;
  eventTitle: string;
  fullName: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  cnic?: string | null;
  university?: string | null;
  department?: string | null;
  semester?: string | null;
  studentId?: string | null;
  paymentAmount: number;
  paymentMethod?: string;
  paymentTxId?: string | null;
  paymentSlipDataUrl?: string | null;
  eventAdminPhone?: string | null;
}) {
  const settings = await getPaymentWhatsAppSettings();

  const slipPublicUrl =
    params.paymentSlipDataUrl && params.paymentSlipDataUrl.startsWith('https://')
      ? params.paymentSlipDataUrl
      : `${WHATSAPP_CONFIG.APP_URL}/api/register/slip/${encodeURIComponent(params.regId)}`;

  // Filter out the Cloud API bot's own sender number (+923440442160) so we never try to message ourselves
  const rawAdminPhones = [
    params.eventAdminPhone,
    settings.adminWhatsappNumber,
    ...(settings.adminReviewerPhones || []),
  ]
    .filter(Boolean)
    .flatMap((p) => String(p).split(/[,;\s]+/))
    .map((p) => normalizeWhatsAppPhone(p))
    .filter((p) => p.length >= 10 && !isBotSelfPhone(p));

  const uniqueAdminPhones = Array.from(new Set(rawAdminPhones));

  const feeLabel =
    params.paymentAmount > 0
      ? `PKR ${params.paymentAmount} (${params.paymentMethod || 'JazzCash'})`
      : 'FREE PASS';

  const adminBodyText =
    `🧾 *NEW EVENT REGISTRATION & PAYMENT SLIP*\n\n` +
    `• *Reg ID*: ${params.regId}\n` +
    `• *Event*: ${params.eventTitle}\n` +
    `• *Attendee*: ${params.fullName}${params.gender ? ` (${params.gender})` : ''}\n` +
    `• *WhatsApp*: ${params.phone || 'N/A'}\n` +
    `• *Email*: ${params.email}\n` +
    (params.cnic ? `• *CNIC*: ${params.cnic}\n` : '') +
    `• *University/Org*: ${params.university || 'University of Layyah'}${params.department ? ` — ${params.department}` : ''}\n` +
    `• *Fee Paid*: ${feeLabel}\n` +
    (params.paymentTxId ? `• *TID / Ref*: ${params.paymentTxId}\n` : '') +
    `• *Slip URL*: ${slipPublicUrl}\n` +
    `\n👉 Tap *Approve (OK)* below (or reply *OK ${params.regId}*) to verify payment & issue their QR Ticket!`;

  const studentPhone = params.phone ? normalizeWhatsAppPhone(params.phone) : '';
  const studentMsg =
    `✅ *AWS Student Builder Group — Layyah*\n\n` +
    `Assalam-o-Alaikum *${params.fullName}*! Your registration & payment transcript for *${params.eventTitle}* have been received.\n\n` +
    `• *Registration ID*: ${params.regId}\n` +
    `• *Amount Submitted*: ${feeLabel}\n` +
    (params.paymentTxId ? `• *Transaction Ref*: ${params.paymentTxId}\n` : '') +
    `• *Current Status*: Pending Admin Verification\n\n` +
    `As soon as our Admin verifies your payment slip, your official scannable *Digital QR Pass* will be sent directly to your WhatsApp and Email!`;

  let adminNotified = false;
  let lastError: string | undefined;

  // Upload the payment receipt bytes directly to Meta Media API once so every Admin receives a guaranteed native media_id
  let uploadedSlipMediaId: string | null = null;
  if (params.paymentSlipDataUrl) {
    uploadedSlipMediaId = await uploadMediaToWhatsApp(
      params.paymentSlipDataUrl,
      'image/jpeg',
      `slip-${params.regId}.jpg`
    );
  }

  for (const adminPhone of uniqueAdminPhones) {
    const inWindow = await isWithin24HourWindow(adminPhone);
    const res = await sendWhatsAppInteractiveApproval({
      toPhone: adminPhone,
      regId: params.regId,
      bodyText: adminBodyText,
      mediaId: uploadedSlipMediaId,
      imageUrl: params.paymentSlipDataUrl ? slipPublicUrl : null,
    });

    let deliveredOrAccepted = res.ok && inWindow;

    // If Admin hasn't messaged the bot in >24 hours, also attempt the Utility Template fallback
    if (!inWindow) {
      const tplRes = await sendWhatsAppTemplate(adminPhone, 'aws_admin_reg_alert', [
        params.eventTitle,
        params.regId,
        params.fullName,
        params.phone || 'N/A',
        feeLabel,
        slipPublicUrl,
      ]);
      if (tplRes.ok) {
        deliveredOrAccepted = true;
      } else if (!lastError) {
        lastError =
          'Admin outside 24h WhatsApp customer service window (send "ADMIN" or "Hi" to +92 344 0442160 to activate instant free-form alerts).';
      }
    }

    if (deliveredOrAccepted) {
      adminNotified = true;
    } else if (!res.ok) {
      lastError = JSON.stringify(res.data);
    }

    const wamid = (res.data as any)?.messages?.[0]?.id;
    await logWhatsAppInteraction({
      id: wamid ? `out_${wamid}` : undefined,
      senderPhone: adminPhone,
      senderName: 'Admin Notification (Direct Cloud API)',
      incomingText: `[SYSTEM ALERT] New Registration ${params.regId} (${params.fullName})`,
      mediaType: uploadedSlipMediaId ? 'image' : 'text',
      replyText: adminBodyText,
      aiModel: 'whatsapp-cloud-api',
      deliveryStatus: deliveredOrAccepted ? 'sent' : 'failed',
      deliveryError: deliveredOrAccepted ? undefined : lastError,
    });
  }

  // Send confirmation to Student (if valid and not the bot's own number)
  if (studentPhone.length >= 10 && !isBotSelfPhone(studentPhone)) {
    const studentInWindow = await isWithin24HourWindow(studentPhone);
    if (studentInWindow) {
      await sendWhatsAppText(studentPhone, studentMsg);
    } else {
      const tplStudent = await sendWhatsAppTemplate(studentPhone, 'aws_student_reg_received', [
        params.fullName,
        params.eventTitle,
        params.regId,
        feeLabel,
      ]);
      if (!tplStudent.ok) {
        await sendWhatsAppText(studentPhone, studentMsg);
      }
    }
  }

  if (adminNotified) {
    await sql`
      UPDATE event_registrations
      SET whatsapp_notified = TRUE
      WHERE id = ${params.regId}
    `.catch(() => undefined);
  }

  return { adminNotified, slipPublicUrl, error: lastError };
}

/**
 * Verifies the configured Admin WhatsApp number by sending a live connection message
 * AND pushing any pending unverified payment slips with Approve/Reject buttons!
 */
export async function sendAdminTestAndPendingSlips(overridePhone?: string | null) {
  const settings = await getPaymentWhatsAppSettings();
  const rawPhone = overridePhone || settings.adminWhatsappNumber;
  const cleanPhone = normalizeWhatsAppPhone(rawPhone);

  if (!cleanPhone || cleanPhone.length < 10) {
    return {
      ok: false,
      adminPhone: cleanPhone,
      in24hWindow: false,
      pendingPushed: 0,
      error: 'Please enter a valid WhatsApp number (e.g. 03188201502 or +923188201502).',
    };
  }

  if (isBotSelfPhone(cleanPhone)) {
    return {
      ok: false,
      adminPhone: cleanPhone,
      in24hWindow: false,
      pendingPushed: 0,
      error:
        `+${BOT_SELF_PHONE} (03440442160) is the Cloud API Bot's own sender number — a WhatsApp bot cannot message itself. ` +
        `Please enter your personal Admin WhatsApp number (e.g. 03188201502).`,
    };
  }

  const in24hWindow = await isWithin24HourWindow(cleanPhone);

  const pendingRows = await sql`
    SELECT r.*, e.title AS event_title
    FROM event_registrations r
    JOIN events e ON e.id = r.event_id
    WHERE r.approval_status = 'Pending'
    ORDER BY r.created_at DESC
    LIMIT 5
  `.catch(() => []);

  const headerMsg =
    `✅ *AWS SBG Layyah — Admin WhatsApp Active!*\n\n` +
    `Your Admin WhatsApp (*+${cleanPhone}*) is verified and linked to receive all new student event registrations & JazzCash payment receipts.\n\n` +
    (pendingRows.length > 0
      ? `📋 Found *${pendingRows.length} pending registration(s)* — sending payment slip(s) below:`
      : `✨ Currently *0 pending registrations* awaiting review.`);

  const pingRes = await sendWhatsAppText(cleanPhone, headerMsg);
  let tplOk = false;

  if (!in24hWindow) {
    const tplRes = await sendWhatsAppTemplate(cleanPhone, 'aws_admin_reg_alert', [
      'AWS SBG Admin Setup',
      'ADMIN-VERIFY',
      'Chapter Admin',
      cleanPhone,
      `PKR ${settings.defaultRegistrationFee}`,
      `${WHATSAPP_CONFIG.APP_URL}/admin`,
    ]);
    tplOk = tplRes.ok;
  }

  let pendingPushed = 0;
  for (const r of pendingRows) {
    const slipUrl =
      r.payment_slip_url && String(r.payment_slip_url).startsWith('https://')
        ? String(r.payment_slip_url)
        : `${WHATSAPP_CONFIG.APP_URL}/api/register/slip/${encodeURIComponent(r.id)}`;

    const bodyText =
      `🧾 *PENDING REGISTRATION & PAYMENT SLIP*\n\n` +
      `• *Reg ID*: ${r.id}\n` +
      `• *Event*: ${r.event_title}\n` +
      `• *Attendee*: ${r.full_name}\n` +
      `• *WhatsApp*: ${r.phone || 'N/A'}\n` +
      `• *Email*: ${r.email}\n` +
      `• *Fee*: PKR ${r.payment_amount ?? 0} (${r.payment_method || 'JazzCash'})\n` +
      (r.payment_tx_id ? `• *TID*: ${r.payment_tx_id}\n` : '') +
      `\n👉 Tap *Approve (OK)* below to verify & issue QR Pass!`;

    const slipRes = await sendWhatsAppInteractiveApproval({
      toPhone: cleanPhone,
      regId: r.id,
      bodyText,
      imageUrl: r.payment_slip_url ? slipUrl : null,
    });

    if (slipRes.ok && in24hWindow) {
      pendingPushed++;
      await sql`
        UPDATE event_registrations SET whatsapp_notified = TRUE WHERE id = ${r.id}
      `.catch(() => undefined);
    }
  }

  await logWhatsAppInteraction({
    senderPhone: cleanPhone,
    senderName: 'Admin WhatsApp Setup Verification',
    incomingText: `[ADMIN TEST] Verify +${cleanPhone} (${pendingRows.length} pending)`,
    mediaType: 'text',
    replyText: headerMsg,
    aiModel: 'admin-setup-verifier',
    deliveryStatus: pingRes.ok && (in24hWindow || tplOk) ? 'sent' : 'failed',
    deliveryError:
      pingRes.ok && (in24hWindow || tplOk)
        ? undefined
        : !in24hWindow
          ? 'Outside 24h window — Admin must send "ADMIN" or "Hi" once to +92 344 0442160 to open 24h session.'
          : JSON.stringify(pingRes.data),
  });

  return {
    ok: pingRes.ok,
    adminPhone: cleanPhone,
    in24hWindow,
    templateDelivered: tplOk,
    pendingCount: pendingRows.length,
    pendingPushed,
    activateUrl: `https://wa.me/${BOT_SELF_PHONE}?text=ADMIN`,
    error: !pingRes.ok ? JSON.stringify(pingRes.data) : undefined,
  };
}

/**
 * Approves a registration, marks payment as Verified, generates the official `TKT-...` QR ticket,
 * and dispatches the QR pass to the student via BOTH the WhatsApp Agent Server and Email!
 */
export async function approveRegistrationAndDispatchTicket(
  regIdInput: string,
  approvedBy = 'whatsapp-admin'
): Promise<{
  success: boolean;
  regId?: string;
  fullName?: string;
  email?: string;
  phone?: string | null;
  eventTitle?: string;
  ticketToken?: string;
  ticketUrl?: string;
  whatsappSent?: boolean;
  emailSent?: boolean;
  error?: string;
}> {
  const cleanId = regIdInput.trim();

  const regRows =
    cleanId.toUpperCase() === 'LATEST'
      ? await sql`
          SELECT r.*, e.title AS event_title, e.date AS event_date, e.venue AS event_venue, e.location AS event_location
          FROM event_registrations r
          JOIN events e ON e.id = r.event_id
          WHERE r.approval_status = 'Pending'
          ORDER BY r.created_at DESC
          LIMIT 1
        `
      : await sql`
          SELECT r.*, e.title AS event_title, e.date AS event_date, e.venue AS event_venue, e.location AS event_location
          FROM event_registrations r
          JOIN events e ON e.id = r.event_id
          WHERE UPPER(r.id) = UPPER(${cleanId})
          LIMIT 1
        `;

  if (regRows.length === 0) {
    return {
      success: false,
      error:
        cleanId.toUpperCase() === 'LATEST'
          ? 'No pending registrations found to approve.'
          : `Registration "${cleanId}" not found.`,
    };
  }

  const reg = regRows[0];
  const regId: string = reg.id;
  const eventId: string = reg.event_id;
  const eventTitle: string = reg.event_title || 'AWS SBG Event';
  const eventDateFormatted = reg.event_date ? new Date(reg.event_date).toLocaleDateString() : 'Upcoming';
  const eventVenue: string = reg.event_venue || reg.event_location || 'University of Layyah';

  // 1. Update registration status to Approved & Payment Verified
  await sql`
    UPDATE event_registrations
    SET
      approval_status = 'Approved',
      payment_status = 'Verified',
      ticket_issued = TRUE,
      approved_by = ${approvedBy},
      approved_at = NOW(),
      updated_at = NOW()
    WHERE id = ${regId}
  `;

  // 2. Ensure ticket exists in `event_tickets`
  const existingTicket = await sql`
    SELECT id, ticket_token, email_sent FROM event_tickets WHERE registration_id = ${regId} LIMIT 1
  `;

  let ticketToken = existingTicket[0]?.ticket_token as string | undefined;

  if (!ticketToken) {
    const cleanEventId = String(eventId).replace('EVENT#', '').replace('event-', '');
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    ticketToken = `TKT-${cleanEventId.toUpperCase()}-${randomSuffix}`;
    const ticketId = `tkt-${Date.now()}-${randomSuffix}`;

    await sql`
      INSERT INTO event_tickets (
        id, registration_id, event_id, ticket_token, status, email_sent, created_at
      )
      VALUES (
        ${ticketId}, ${regId}, ${eventId}, ${ticketToken}, 'Valid', FALSE, NOW()
      )
    `;
  }

  const ticketUrl = `${WHATSAPP_CONFIG.APP_URL}/ticket/${ticketToken}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=16&data=${encodeURIComponent(
    ticketToken
  )}`;

  // 3. Send Official QR Ticket to Student via WhatsApp Agent Server (`omnimind-whatsapp-agent.vercel.app`) & Email in parallel
  let whatsappSent = false;
  let emailSent = false;

  const whatsappTask = (async () => {
    if (!reg.phone) return;
    const studentPhone = normalizeWhatsAppPhone(reg.phone);
    if (studentPhone.length < 10 || isBotSelfPhone(studentPhone)) return;

    const passCaption =
      `🎟️ *OFFICIAL DIGITAL QR PASS — APPROVED!*\n\n` +
      `Congratulations *${reg.full_name}*! Your payment & registration have been verified by the Admin.\n\n` +
      `• *Event*: ${eventTitle}\n` +
      `• *Date*: ${eventDateFormatted}\n` +
      `• *Venue*: ${eventVenue}\n` +
      `• *Ticket Token*: ${ticketToken}\n` +
      `• *Reg ID*: ${regId}\n\n` +
      `🔗 *Download / View Pass*: ${ticketUrl}\n\n` +
      `Present this QR code at the entrance gate for instant check-in!`;

    const qrMediaId = await uploadMediaToWhatsApp(qrImageUrl, 'image/png', `qr-${ticketToken}.png`);
    const imgRes = await sendWhatsAppImage({
      toPhone: studentPhone,
      mediaId: qrMediaId,
      imageUrl: qrImageUrl,
      caption: passCaption,
    });
    if (imgRes.ok) {
      whatsappSent = true;
      return;
    }

    const txtRes = await sendWhatsAppText(studentPhone, passCaption, true);
    whatsappSent = txtRes.ok;
  })();

  const emailTask = (async () => {
    try {
      await sendEmail({
        to: [reg.email],
        subject: `Your AWS SBG Event Ticket Is Ready! - ${eventTitle}`,
        htmlBody: digitalTicketHtml(
          reg.full_name,
          eventTitle,
          eventDateFormatted,
          eventVenue,
          regId,
          ticketToken,
          ticketUrl
        ),
      });
      emailSent = true;
      await sql`
        UPDATE event_tickets
        SET email_sent = TRUE, email_sent_at = NOW()
        WHERE registration_id = ${regId}
      `;
    } catch (err) {
      console.warn('[approveRegistrationAndDispatchTicket] email error:', err);
    }
  })();

  await Promise.allSettled([whatsappTask, emailTask]);

  // 4. Audit log
  await sql`
    INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
    VALUES (
      'REGISTRATION_VERIFIED_AND_TICKET_ISSUED',
      ${approvedBy},
      'REGISTRATION',
      ${regId},
      ${JSON.stringify({ ticketToken, whatsappSent, emailSent })}
    )
  `.catch(() => undefined);

  return {
    success: true,
    regId,
    fullName: reg.full_name,
    email: reg.email,
    phone: reg.phone,
    eventTitle,
    ticketToken,
    ticketUrl,
    whatsappSent,
    emailSent,
  };
}

/**
 * Rejects a registration and notifies the student via WhatsApp & Email.
 */
export async function rejectRegistrationAndNotify(
  regIdInput: string,
  reason = 'Payment slip could not be verified.',
  rejectedBy = 'whatsapp-admin'
): Promise<{
  success: boolean;
  regId?: string;
  fullName?: string;
  eventTitle?: string;
  error?: string;
}> {
  const cleanId = regIdInput.trim();
  const regRows = await sql`
    SELECT r.*, e.title AS event_title
    FROM event_registrations r
    JOIN events e ON e.id = r.event_id
    WHERE UPPER(r.id) = UPPER(${cleanId})
    LIMIT 1
  `;

  if (regRows.length === 0) {
    return { success: false, error: `Registration "${cleanId}" not found.` };
  }

  const reg = regRows[0];
  const regId: string = reg.id;
  const eventTitle: string = reg.event_title || 'AWS SBG Event';

  await sql`
    UPDATE event_registrations
    SET
      approval_status = 'Rejected',
      payment_status = 'Rejected',
      rejection_reason = ${reason},
      approved_by = ${rejectedBy},
      updated_at = NOW()
    WHERE id = ${regId}
  `;

  if (reg.phone) {
    const studentPhone = normalizeWhatsAppPhone(reg.phone);
    if (studentPhone.length >= 10) {
      await sendWhatsAppText(
        studentPhone,
        `⚠️ *Registration Update — ${eventTitle}*\n\n` +
          `Hello *${reg.full_name}*, your registration (${regId}) could not be approved.\n` +
          `• *Reason*: ${reason}\n\n` +
          `If you have a valid JazzCash receipt, please reply with your receipt photo or contact the chapter team.`
      );
    }
  }

  try {
    await sendEmail({
      to: [reg.email],
      subject: `Update Regarding Your AWS SBG Registration - ${eventTitle}`,
      htmlBody: registrationRejectedHtml(reg.full_name, eventTitle, reason),
    });
  } catch {}

  return {
    success: true,
    regId,
    fullName: reg.full_name,
    eventTitle,
  };
}
