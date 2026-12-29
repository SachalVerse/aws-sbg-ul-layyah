import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import {
  WHATSAPP_CONFIG,
  normalizeWhatsAppPhone,
  getPaymentWhatsAppSettings,
  savePaymentWhatsAppSettings,
  callWhatsAppGraph,
  sendWhatsAppText,
  sendWhatsAppInteractiveApproval,
  approveRegistrationAndDispatchTicket,
  rejectRegistrationAndNotify,
  logWhatsAppInteraction,
} from '@/src/lib/whatsapp';

const BASE_AWS_MENTOR_PROMPT = `You are the official AI Mentor & Event Registration Assistant for the AWS Student Builder Group — University of Layyah Chapter (and AWS Community Builder mentor) chatting on WhatsApp.

STRICT FORMATTING & STYLE RULES (FOLLOW EXACTLY):
1. NEVER write robotic section labels like "Key Points", "Fresh Ideas to Try", "Next Step", "Intro", or "Summary".
2. NEVER put a bullet point (• or -) in front of your opening greeting/sentence or your closing question.
3. NEVER repeat the user's name or say "bhai/bro" repeatedly.
4. NEVER use nested sub-bullets, markdown tables, or ### headings.
5. ALWAYS put a blank line between every point so the message is clean, airy, and easy to read on WhatsApp!

LANGUAGE RULE:
Always reply in the exact same language the user writes in (English, Roman Urdu, Urdu script اردو, etc.).

HOW TO REPLY WHEN USER ASKS ABOUT EVENT REGISTRATION, FEE, OR WHERE TO PAY (JAZZCASH):
Give them the exact upcoming event details, the Registration Fee (in PKR), the Official JazzCash Account Number & Account Title, and the Registration Portal URL. Tell them:
1. First send the registration fee via JazzCash to the official JazzCash number and take a screenshot of the payment receipt/transcript.
2. Open the Registration Portal link, upload the payment slip screenshot first, fill in their details, and submit (no email OTP wait required!).
3. Alternatively, they can also send their payment slip screenshot or verification video right here on WhatsApp and our Admin will verify and issue their official QR Pass!

CORE KNOWLEDGE (AWS & AWS COMMUNITY BUILDERS):
- Official Page: https://aws.amazon.com/developer/community/community-builders/
- Selection Criteria: Reviewers look for 2–3 original public technical contributions (articles on DEV.to/Medium, YouTube tutorials, GitHub repos with AWS CDK/Serverless, or talks at AWS User Groups).
- Benefits: $500 AWS Promotional Credits, 1 free AWS Certification exam voucher/year, exclusive AWS swag kit, Cloud Academy subscription, and private Slack.`;

function cleanWhatsAppFormatting(raw: string): string {
  let text = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  text = text.replace(/^#{1,6}\s+(.+)$/gm, '*$1*');
  text = text.replace(/\*\*([^*]+)\*\*/g, '*$1*');
  text = text.replace(/^[ \t]*[•\-*]\s+/, '');
  text = text.replace(/^[ \t]+/gm, '');
  text = text.replace(/^-\s+/gm, '• ');
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}

async function generateGroqReplyWithLivePortalContext(
  senderPhone: string,
  userMessage: string
): Promise<{ reply: string; modelUsed: string }> {
  const settings = await getPaymentWhatsAppSettings();
  const events = await sql`
    SELECT id, title, description, date, venue, location, category, max_attendees,
           registration_fee, jazzcash_number, jazzcash_account_name, status
    FROM events
    WHERE status IN ('Published', 'Registration Open') OR status IS NULL
    ORDER BY date ASC
    LIMIT 5
  `.catch(() => []);

  const eventsContext =
    events.length > 0
      ? events
          .map((e: any) => {
            const fee =
              e.registration_fee !== null && e.registration_fee !== undefined
                ? Number(e.registration_fee)
                : settings.defaultRegistrationFee;
            const jcNum = e.jazzcash_number || settings.jazzcashNumber || '03440442160';
            const jcName =
              e.jazzcash_account_name ||
              settings.jazzcashAccountName ||
              'Sachal (AWS Student Builder Group)';
            return `• Event: "${e.title}" (${e.category || 'WORKSHOP'}) on ${new Date(
              e.date
            ).toLocaleDateString()} at ${e.venue || e.location || 'University of Layyah'} | Registration Fee: PKR ${fee} | Official JazzCash Number: ${jcNum} (${jcName}) | Register at: ${
              WHATSAPP_CONFIG.APP_URL
            }/register`;
          })
          .join('\n')
      : `• Default Registration Fee: PKR ${settings.defaultRegistrationFee} | Official JazzCash Number: ${settings.jazzcashNumber} (${settings.jazzcashAccountName}) | Register at: ${WHATSAPP_CONFIG.APP_URL}/register`;

  const dynamicSystemPrompt = `${BASE_AWS_MENTOR_PROMPT}

LIVE PORTAL & EVENT PAYMENT DETAILS (USE THESE EXACT DETAILS WHEN ASKED ABOUT EVENTS, REGISTRATION, FEES, OR JAZZCASH):
${eventsContext}
Official Registration Portal: ${WHATSAPP_CONFIG.APP_URL}/register`;

  const modelCascade = [
    WHATSAPP_CONFIG.GROQ_MODEL || 'openai/gpt-oss-20b',
    'openai/gpt-oss-20b',
    'openai/gpt-oss-120b',
  ];

  for (const model of modelCascade) {
    try {
      const res = await fetch(`${WHATSAPP_CONFIG.GROQ_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${WHATSAPP_CONFIG.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: dynamicSystemPrompt },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.6,
          max_tokens: 1024,
        }),
        signal: AbortSignal.timeout(8000),
      });

      const data = (await res.json().catch(() => ({}))) as any;
      if (!res.ok) continue;

      const raw = data?.choices?.[0]?.message?.content || '';
      const cleaned = cleanWhatsAppFormatting(raw);
      if (cleaned.length > 0) {
        return { reply: cleaned, modelUsed: model };
      }
    } catch {}
  }

  return {
    modelUsed: 'fallback',
    reply:
      `Welcome to *AWS Student Builder Group — University of Layyah*!\n\n` +
      `• *Upcoming Event Registration*: ${WHATSAPP_CONFIG.APP_URL}/register\n` +
      `• *Registration Fee*: PKR ${settings.defaultRegistrationFee}\n` +
      `• *Official JazzCash Account*: *${settings.jazzcashNumber}* (${settings.jazzcashAccountName})\n\n` +
      `Pay your fee via JazzCash, upload your payment receipt screenshot on the registration portal (or send it right here), and our Admin will verify and issue your Digital QR Pass!`,
  };
}

// Meta Webhook Verification Challenge (GET /api/whatsapp/webhook)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === WHATSAPP_CONFIG.WEBHOOK_VERIFY_TOKEN) {
    return new Response(challenge || '', { status: 200 });
  }

  return NextResponse.json(
    {
      success: true,
      service: 'AWS SBG Layyah WhatsApp Cloud API & Payment Verification Webhook',
      registered_number: WHATSAPP_CONFIG.REGISTERED_NUMBER,
      phone_number_id: WHATSAPP_CONFIG.PHONE_NUMBER_ID,
    },
    { status: 200 }
  );
}

// Incoming WhatsApp Messages & Admin Verification Webhook (POST /api/whatsapp/webhook)
export async function POST(request: NextRequest) {
  const processedLogs: any[] = [];

  try {
    const body = await request.json();
    if (body?.object === 'whatsapp_business_account') {
      const settings = await getPaymentWhatsAppSettings();

      for (const entry of body.entry || []) {
        for (const change of entry.changes || []) {
          const value = change.value;

          // Track asynchronous Meta Cloud API delivery status callbacks (e.g. 131047 24h window, 131053 media error)
          const statuses = value?.statuses;
          if (Array.isArray(statuses) && statuses.length > 0) {
            for (const st of statuses) {
              const stId = String(st.id || '');
              const stStatus = String(st.status || '');
              const recipientId = normalizeWhatsAppPhone(String(st.recipient_id || ''));
              if (stStatus === 'failed') {
                const errSummary = JSON.stringify(st.errors || []);
                if (stId) {
                  await sql`
                    UPDATE whatsapp_bot_logs
                    SET delivery_status = 'failed', delivery_error = ${errSummary}
                    WHERE id = ${`out_${stId}`} OR id = ${stId}
                  `.catch(() => undefined);
                }
                await logWhatsAppInteraction({
                  id: stId ? `fail_${stId}` : undefined,
                  senderPhone: recipientId || 'unknown',
                  senderName: 'Meta Delivery Callback',
                  incomingText: `[DELIVERY FAILED] ${stId || ''}`,
                  mediaType: 'status',
                  replyText: errSummary,
                  aiModel: 'meta-webhook-status',
                  deliveryStatus: 'failed',
                  deliveryError: errSummary,
                });
              }
            }
          }

          const messages = value?.messages;
          const contacts = value?.contacts;
          if (!Array.isArray(messages) || messages.length === 0) continue;

          const contactName =
            Array.isArray(contacts) && contacts[0]?.profile?.name
              ? String(contacts[0].profile.name)
              : undefined;

          for (const msg of messages) {
            const fromPhone = normalizeWhatsAppPhone(String(msg.from || ''));
            const msgId = String(msg.id || '');
            const msgType = String(msg.type || 'text');
            if (!fromPhone) continue;

            // Mark message as read
            if (msgId) {
              callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
                method: 'POST',
                body: JSON.stringify({
                  messaging_product: 'whatsapp',
                  status: 'read',
                  message_id: msgId,
                }),
              }).catch(() => undefined);
            }

            // Extract text / interactive button ID
            let incomingText = '';
            let interactiveId = '';
            if (msgType === 'text' && msg.text?.body) {
              incomingText = String(msg.text.body).trim();
            } else if (msgType === 'button' && msg.button) {
              incomingText = String(msg.button.text || msg.button.payload || '').trim();
              interactiveId = String(msg.button.payload || msg.button.text || '').trim();
            } else if (msgType === 'interactive') {
              interactiveId = String(
                msg.interactive?.button_reply?.id ||
                  msg.interactive?.list_reply?.id ||
                  ''
              ).trim();
              incomingText = String(
                msg.interactive?.button_reply?.title ||
                  msg.interactive?.list_reply?.title ||
                  interactiveId
              ).trim();
            } else if (msg[msgType]?.caption) {
              incomingText = String(msg[msgType].caption).trim();
            }

            const upperText = incomingText.toUpperCase();
            const upperInteractive = interactiveId.toUpperCase();

            // -----------------------------------------------------------------
            // 1. CHECK FOR INTERACTIVE APPROVE / REJECT BUTTON TAP
            // -----------------------------------------------------------------
            if (
              upperInteractive.startsWith('APPROVE_') ||
              upperInteractive.startsWith('REJECT_')
            ) {
              const isApprove = upperInteractive.startsWith('APPROVE_');
              const targetRegId = interactiveId.replace(/^(APPROVE_|REJECT_)/i, '').trim();

              if (isApprove) {
                const res = await approveRegistrationAndDispatchTicket(
                  targetRegId,
                  `whatsapp:${fromPhone}`
                );
                const reply = res.success
                  ? `✅ *STUDENT VERIFIED & QR PASS ISSUED*\n\n` +
                    `• *Student*: ${res.fullName}\n` +
                    `• *Event*: ${res.eventTitle}\n` +
                    `• *Reg ID*: ${res.regId}\n` +
                    `• *Ticket Token*: ${res.ticketToken}\n` +
                    `• *Pass Link*: ${res.ticketUrl}\n\n` +
                    `Official Digital QR Ticket has been sent to the student via WhatsApp & Email!`
                  : `⚠️ Could not approve ${targetRegId}: ${res.error}`;

                const sendRes = await sendWhatsAppText(fromPhone, reply);
                await logWhatsAppInteraction({
                  id: msgId,
                  senderPhone: fromPhone,
                  senderName: contactName,
                  incomingText: `[BUTTON] ${incomingText} (${targetRegId})`,
                  replyText: reply,
                  aiModel: 'admin-verifier',
                  deliveryStatus: sendRes.ok ? 'sent' : 'failed',
                });
                processedLogs.push({ fromPhone, incomingText, reply });
                continue;
              } else {
                const res = await rejectRegistrationAndNotify(
                  targetRegId,
                  'Payment transcript could not be verified by Admin.',
                  `whatsapp:${fromPhone}`
                );
                const reply = res.success
                  ? `❌ *REGISTRATION REJECTED*\n\n• *Student*: ${res.fullName}\n• *Reg ID*: ${res.regId}\n\nThe student has been notified via WhatsApp & Email.`
                  : `⚠️ Could not reject ${targetRegId}: ${res.error}`;

                const sendRes = await sendWhatsAppText(fromPhone, reply);
                await logWhatsAppInteraction({
                  id: msgId,
                  senderPhone: fromPhone,
                  senderName: contactName,
                  incomingText: `[BUTTON] ${incomingText} (${targetRegId})`,
                  replyText: reply,
                  aiModel: 'admin-verifier',
                  deliveryStatus: sendRes.ok ? 'sent' : 'failed',
                });
                processedLogs.push({ fromPhone, incomingText, reply });
                continue;
              }
            }

            // -----------------------------------------------------------------
            // 2. CHECK FOR TEXT COMMANDS: "OK <REG_ID>", "APPROVE <REG_ID>", "OK", "PENDING", "ADMIN"
            // -----------------------------------------------------------------
            const approveMatch = upperText.match(
              /^(?:OK|APPROVE|VERIFY|YES|CONFIRM)(?:\s+(REG-[A-Z0-9-]+))?$/i
            );
            const rejectMatch = upperText.match(/^REJECT\s+(REG-[A-Z0-9-]+)(?:\s+(.+))?$/i);
            const isAdminListCmd = /^(?:ADMIN|PENDING|SLIPS|LIST\s*PENDING)$/i.test(upperText);

            if (isAdminListCmd) {
              // Register this sender as an active Admin Reviewer Phone so they receive all future slips too!
              const existingReviewers = settings.adminReviewerPhones || [];
              if (!existingReviewers.includes(fromPhone)) {
                await savePaymentWhatsAppSettings({
                  adminReviewerPhones: [...existingReviewers, fromPhone],
                });
              }

              const pendingRows = await sql`
                SELECT r.*, e.title AS event_title
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                WHERE r.approval_status = 'Pending'
                ORDER BY r.created_at DESC
                LIMIT 5
              `;

              if (pendingRows.length === 0) {
                const reply =
                  `✅ *ADMIN WHATSAPP VERIFIER LINKED*\n\n` +
                  `Your WhatsApp number (*+${fromPhone}*) is now linked to receive all student registrations & JazzCash payment transcripts.\n\n` +
                  `Currently there are *0 pending registrations* awaiting verification.`;
                await sendWhatsAppText(fromPhone, reply);
                processedLogs.push({ fromPhone, incomingText, reply });
                continue;
              }

              await sendWhatsAppText(
                fromPhone,
                `📋 *FOUND ${pendingRows.length} PENDING REGISTRATION(S)*\nSending payment transcripts with *Approve (OK)* / *Reject* buttons below:`
              );

              for (const r of pendingRows) {
                const slipUrl = `${WHATSAPP_CONFIG.APP_URL}/api/register/slip/${encodeURIComponent(
                  r.id
                )}`;
                const bodyText =
                  `🧾 *PENDING REGISTRATION*\n\n` +
                  `• *Reg ID*: ${r.id}\n` +
                  `• *Event*: ${r.event_title}\n` +
                  `• *Student*: ${r.full_name}\n` +
                  `• *Phone*: ${r.phone || 'N/A'}\n` +
                  `• *Email*: ${r.email}\n` +
                  `• *Fee*: PKR ${r.payment_amount ?? 0}\n` +
                  (r.payment_tx_id ? `• *TID*: ${r.payment_tx_id}\n` : '') +
                  `\nTap *Approve (OK)* below to verify & issue QR Pass!`;

                await sendWhatsAppInteractiveApproval({
                  toPhone: fromPhone,
                  regId: r.id,
                  bodyText,
                  imageUrl: r.payment_slip_url ? slipUrl : null,
                });
              }
              continue;
            }

            if (approveMatch) {
              const targetRegId = approveMatch[1] || 'LATEST';
              const res = await approveRegistrationAndDispatchTicket(
                targetRegId,
                `whatsapp:${fromPhone}`
              );
              if (res.success) {
                const reply =
                  `✅ *STUDENT VERIFIED & QR PASS ISSUED*\n\n` +
                  `• *Student*: ${res.fullName}\n` +
                  `• *Event*: ${res.eventTitle}\n` +
                  `• *Reg ID*: ${res.regId}\n` +
                  `• *Ticket Token*: ${res.ticketToken}\n` +
                  `• *Pass Link*: ${res.ticketUrl}\n\n` +
                  `Official Digital QR Ticket has been sent to the student via WhatsApp & Email!`;
                await sendWhatsAppText(fromPhone, reply);
                await logWhatsAppInteraction({
                  id: msgId,
                  senderPhone: fromPhone,
                  senderName: contactName,
                  incomingText,
                  replyText: reply,
                  aiModel: 'admin-verifier',
                  deliveryStatus: 'sent',
                });
                processedLogs.push({ fromPhone, incomingText, reply });
                continue;
              } else if (approveMatch[1]) {
                await sendWhatsAppText(fromPhone, `⚠️ ${res.error}`);
                continue;
              }
            }

            if (rejectMatch) {
              const targetRegId = rejectMatch[1];
              const reason = rejectMatch[2] || 'Payment slip could not be verified.';
              const res = await rejectRegistrationAndNotify(
                targetRegId,
                reason,
                `whatsapp:${fromPhone}`
              );
              const reply = res.success
                ? `❌ *REGISTRATION REJECTED*\n\n• *Student*: ${res.fullName}\n• *Reg ID*: ${res.regId}\n• *Reason*: ${reason}`
                : `⚠️ ${res.error}`;
              await sendWhatsAppText(fromPhone, reply);
              processedLogs.push({ fromPhone, incomingText, reply });
              continue;
            }

            // -----------------------------------------------------------------
            // 3. IF STUDENT SENDS AN IMAGE / VIDEO / DOCUMENT (PAYMENT SLIP OR VERIFICATION VIDEO) ON WHATSAPP
            // -----------------------------------------------------------------
            if (msgType === 'image' || msgType === 'video' || msgType === 'document') {
              const mediaObj = msg[msgType] || {};
              const incomingMediaId = mediaObj.id as string | undefined;

              // Check if sender has a pending registration in DB
              const studentRegs = await sql`
                SELECT r.id, r.full_name, r.email, r.payment_amount, e.title AS event_title, e.admin_whatsapp_number
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                WHERE REGEXP_REPLACE(COALESCE(r.phone, ''), '[^0-9]', '', 'g') LIKE ${'%' + fromPhone.slice(-9)}
                ORDER BY r.created_at DESC
                LIMIT 1
              `.catch(() => []);

              const matchedReg = studentRegs[0];
              const adminPhones = Array.from(
                new Set(
                  [
                    matchedReg?.admin_whatsapp_number,
                    settings.adminWhatsappNumber,
                    ...(settings.adminReviewerPhones || []),
                  ]
                    .filter(Boolean)
                    .map((p) => normalizeWhatsAppPhone(String(p)))
                    .filter((p) => p.length >= 10)
                )
              );

              // Forward the uploaded image/video + Approve/Reject buttons to Admin WhatsApp
              for (const adminPhone of adminPhones) {
                if (msgType === 'video' && incomingMediaId) {
                  await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
                    method: 'POST',
                    body: JSON.stringify({
                      messaging_product: 'whatsapp',
                      to: adminPhone,
                      type: 'video',
                      video: {
                        id: incomingMediaId,
                        caption:
                          `🎥 *STUDENT VERIFICATION VIDEO RECEIVED*\n` +
                          `• *From*: ${contactName || 'Student'} (+${fromPhone})\n` +
                          (matchedReg
                            ? `• *Reg ID*: ${matchedReg.id} (${matchedReg.full_name})\n• *Event*: ${matchedReg.event_title}\n`
                            : '') +
                          (incomingText ? `• *Caption*: ${incomingText}` : ''),
                      },
                    }),
                  });
                }

                if (matchedReg) {
                  await sendWhatsAppInteractiveApproval({
                    toPhone: adminPhone,
                    regId: matchedReg.id,
                    mediaId: msgType === 'image' ? incomingMediaId : null,
                    bodyText:
                      `🧾 *WHATSAPP ${msgType.toUpperCase()} UPLOAD FROM STUDENT*\n\n` +
                      `• *Reg ID*: ${matchedReg.id}\n` +
                      `• *Student*: ${matchedReg.full_name} (+${fromPhone})\n` +
                      `• *Event*: ${matchedReg.event_title}\n` +
                      (incomingText ? `• *Note*: ${incomingText}\n` : '') +
                      `\nTap *Approve (OK)* below to verify & issue their QR Ticket!`,
                  });
                } else if (msgType === 'image' && incomingMediaId) {
                  await callWhatsAppGraph(`/${WHATSAPP_CONFIG.PHONE_NUMBER_ID}/messages`, {
                    method: 'POST',
                    body: JSON.stringify({
                      messaging_product: 'whatsapp',
                      to: adminPhone,
                      type: 'image',
                      image: {
                        id: incomingMediaId,
                        caption:
                          `🧾 *PAYMENT SLIP RECEIVED ON WHATSAPP*\n` +
                          `• *Sender*: ${contactName || 'Student'} (+${fromPhone})\n` +
                          (incomingText ? `• *Note*: ${incomingText}\n` : '') +
                          `\nAsk student to complete form at ${WHATSAPP_CONFIG.APP_URL}/register or reply *OK* to approve latest pending registration.`,
                      },
                    }),
                  });
                }
              }

              const studentReply = matchedReg
                ? `✅ *Receipt / Media Received!*\n\nThank you *${matchedReg.full_name}*! We have forwarded your uploaded ${msgType} for *${matchedReg.event_title}* (Reg ID: *${matchedReg.id}*) to our Admin on WhatsApp.\n\nAs soon as the Admin taps *OK*, your official scannable *Digital QR Pass* will be sent right here!`
                : `✅ *Payment Slip / Media Received!*\n\nWe have forwarded your uploaded ${msgType} to our Admin.\n\nIf you haven't filled out your registration form yet, please also submit your details at:\n${WHATSAPP_CONFIG.APP_URL}/register`;

              const sendRes = await sendWhatsAppText(fromPhone, studentReply);
              await logWhatsAppInteraction({
                id: msgId,
                senderPhone: fromPhone,
                senderName: contactName,
                incomingText: `[${msgType.toUpperCase()}] ${incomingText}`,
                mediaType: msgType,
                replyText: studentReply,
                aiModel: 'media-forwarder',
                deliveryStatus: sendRes.ok ? 'sent' : 'failed',
              });
              processedLogs.push({ fromPhone, incomingText: `[${msgType}]`, reply: studentReply });
              continue;
            }

            // -----------------------------------------------------------------
            // 4. IF CONFIGURED ADMIN SENDS A MESSAGE, AUTO-PUSH ANY PENDING SLIPS FIRST
            // -----------------------------------------------------------------
            const configuredAdminPhone = normalizeWhatsAppPhone(settings.adminWhatsappNumber);
            const isConfiguredAdmin =
              (configuredAdminPhone && fromPhone === configuredAdminPhone) ||
              (settings.adminReviewerPhones || []).some(
                (p) => normalizeWhatsAppPhone(p) === fromPhone
              );

            if (isConfiguredAdmin) {
              const unpushedRows = await sql`
                SELECT r.*, e.title AS event_title
                FROM event_registrations r
                JOIN events e ON e.id = r.event_id
                WHERE r.approval_status = 'Pending'
                ORDER BY r.created_at DESC
                LIMIT 5
              `.catch(() => []);

              if (unpushedRows.length > 0) {
                await sendWhatsAppText(
                  fromPhone,
                  `✅ *Admin Session Active (+${fromPhone})*\n📋 Pushing *${unpushedRows.length} pending registration(s)* for review:`
                );

                for (const r of unpushedRows) {
                  const slipUrl =
                    r.payment_slip_url && String(r.payment_slip_url).startsWith('https://')
                      ? String(r.payment_slip_url)
                      : `${WHATSAPP_CONFIG.APP_URL}/api/register/slip/${encodeURIComponent(r.id)}`;

                  const bodyText =
                    `🧾 *PENDING REGISTRATION*\n\n` +
                    `• *Reg ID*: ${r.id}\n` +
                    `• *Event*: ${r.event_title}\n` +
                    `• *Student*: ${r.full_name}\n` +
                    `• *Phone*: ${r.phone || 'N/A'}\n` +
                    `• *Email*: ${r.email}\n` +
                    `• *Fee*: PKR ${r.payment_amount ?? 0}\n` +
                    (r.payment_tx_id ? `• *TID*: ${r.payment_tx_id}\n` : '') +
                    `\nTap *Approve (OK)* below to verify & issue QR Pass!`;

                  const pushRes = await sendWhatsAppInteractiveApproval({
                    toPhone: fromPhone,
                    regId: r.id,
                    bodyText,
                    imageUrl: r.payment_slip_url ? slipUrl : null,
                  });
                  if (pushRes.ok) {
                    await sql`
                      UPDATE event_registrations SET whatsapp_notified = TRUE WHERE id = ${r.id}
                    `.catch(() => undefined);
                  }
                }
              }
            }

            // -----------------------------------------------------------------
            // 5. STANDARD CHAT MESSAGE -> GROQ AI MENTOR + LIVE EVENT & JAZZCASH CONTEXT
            // -----------------------------------------------------------------
            const { reply, modelUsed } = await generateGroqReplyWithLivePortalContext(
              fromPhone,
              incomingText || 'Hello'
            );

            const sendRes = await sendWhatsAppText(fromPhone, reply);
            await logWhatsAppInteraction({
              id: msgId,
              senderPhone: fromPhone,
              senderName: contactName,
              incomingText: incomingText || `[${msgType}]`,
              mediaType: msgType,
              replyText: reply,
              aiModel: modelUsed,
              deliveryStatus: sendRes.ok ? 'sent' : 'failed',
              deliveryError: sendRes.ok ? undefined : JSON.stringify(sendRes.data),
            });

            processedLogs.push({ fromPhone, incomingText, reply, modelUsed });
          }
        }
      }
    }
  } catch (err) {
    console.error('[WhatsApp Webhook POST Error]', err);
  }

  return NextResponse.json({
    success: true,
    status: 'EVENT_RECEIVED',
    processed: processedLogs.length,
    logs: processedLogs,
  });
}
