import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { whatsappConfig } from './config';
import { WhatsAppCloudClient } from './whatsapp.client';
import {
  generateChatbotReply,
  getRecentChatLogs,
  recordChatLog,
} from './chatbot.engine';
import {
  askGroqHumanAgent,
  listAvailableGroqModels,
  VERIFIED_GROQ_MODELS,
} from './groq.ai';

export function createWhatsAppServer() {
  const app = express();
  const waClient = new WhatsAppCloudClient();

  app.use(cors());
  app.use(express.json({ limit: '4mb' }));

  // Root & Health Check
  const healthHandler: express.RequestHandler = (_req, res) => {
    res.status(200).json({
      success: true,
      service:
        'OmniMind WhatsApp Agent Server — AWS Student Builder Group Layyah & Event Payment Verifier',
      status: 'online',
      agent_url: 'https://omnimind-whatsapp-agent.vercel.app',
      portal_base_url: whatsappConfig.PORTAL_BASE_URL,
      agent_mission:
        'Handle AWS Event Registration JazzCash Payment Verification, QR Pass Issuance, and Humanized AWS Mentoring in any language',
      groq_ai: {
        base_url: whatsappConfig.GROQ_BASE_URL,
        primary_model: whatsappConfig.GROQ_MODEL,
        verified_models: VERIFIED_GROQ_MODELS,
      },
      phone_number_id: whatsappConfig.WHATSAPP_PHONE_NUMBER_ID,
      waba_id: whatsappConfig.WHATSAPP_WABA_ID,
      registered_number: whatsappConfig.WHATSAPP_REGISTERED_NUMBER,
      webhook_endpoint: '/webhook',
      verify_token: whatsappConfig.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
      endpoints: {
        groq_models: 'GET /api/groq/models',
        groq_human_chat: 'POST /api/groq/chat',
        whatsapp_webhook: 'GET & POST /webhook',
        whatsapp_send_text: 'POST /api/whatsapp/send-text',
        whatsapp_send_image: 'POST /api/whatsapp/send-image',
        whatsapp_send_approval: 'POST /api/whatsapp/send-approval-request',
        whatsapp_send_ticket: 'POST /api/whatsapp/send-ticket',
        whatsapp_logs: 'GET /api/whatsapp/logs',
      },
    });
  };

  app.get('/', healthHandler);
  app.get('/health', healthHandler);

  // ---------------------------------------------------------------------------
  //  GROQ AI ENDPOINTS (openai/gpt-oss-20b Humanized Multilingual AWS Chat)
  // ---------------------------------------------------------------------------

  app.get('/api/groq/models', async (_req, res) => {
    const modelsData = await listAvailableGroqModels();
    res.status(200).json({
      success: true,
      ...modelsData,
    });
  });

  const groqChatSchema = z.object({
    message: z.string().min(1),
    sender_id: z.string().default('web_user'),
    sender_name: z.string().optional(),
    model: z.string().optional(),
    send_to_whatsapp: z.string().optional(),
  });

  app.post('/api/groq/chat', async (req, res) => {
    const parsed = groqChatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    try {
      const result = await askGroqHumanAgent({
        senderId: parsed.data.sender_id,
        senderName: parsed.data.sender_name,
        userMessage: parsed.data.message,
        preferredModel: parsed.data.model,
      });

      let whatsappDelivery: unknown = undefined;
      if (parsed.data.send_to_whatsapp) {
        whatsappDelivery = await waClient.sendTextMessage(
          parsed.data.send_to_whatsapp,
          result.reply
        );
      }

      res.status(200).json({
        success: true,
        model_used: result.modelUsed,
        latency_ms: result.latencyMs,
        reply: result.reply,
        whatsapp_delivery: whatsappDelivery,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // ---------------------------------------------------------------------------
  //  WHATSAPP CLOUD API & PORTAL DISPATCH ENDPOINTS
  // ---------------------------------------------------------------------------

  app.get('/api/whatsapp/verify-token', async (_req, res) => {
    try {
      const [phoneCheck, wabaCheck, subscribedCheck] = await Promise.all([
        waClient.verifyPhoneNumberDetails(),
        waClient.getWabaPhoneNumbers(),
        waClient.getSubscribedApps(),
      ]);

      const tokenValid = phoneCheck.ok && wabaCheck.ok;

      res.status(tokenValid ? 200 : 400).json({
        success: tokenValid,
        token_status: tokenValid ? 'VALID_AND_ACTIVE' : 'INVALID_OR_EXPIRED',
        phone_number_check: phoneCheck,
        waba_phone_numbers_check: wabaCheck,
        webhook_subscriptions: subscribedCheck,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  app.post('/api/whatsapp/subscribe-webhook', async (_req, res) => {
    const result = await waClient.subscribeAppToWabaWebhooks();
    res.status(result.ok ? 200 : result.status).json(result);
  });

  app.post('/api/whatsapp/register-phone', async (req, res) => {
    const pin = String(req.body?.pin || '').trim();
    if (!/^\d{6}$/.test(pin)) {
      res.status(400).json({
        success: false,
        error: 'A 6-digit numeric PIN is required to register the phone number.',
      });
      return;
    }
    const result = await waClient.registerPhoneNumber(pin);
    res.status(result.ok ? 200 : result.status).json(result);
  });

  const sendTextSchema = z.object({
    to: z.string().min(7),
    message: z.string().min(1).max(4096),
  });

  app.post('/api/whatsapp/send-text', async (req, res) => {
    const parsed = sendTextSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await waClient.sendTextMessage(parsed.data.to, parsed.data.message);
    recordChatLog({
      id: `out_${Date.now()}`,
      from: parsed.data.to,
      senderName: 'Admin Outbound',
      incomingText: '[OUTBOUND TEXT]',
      replyText: parsed.data.message,
      aiModel: 'outbound-api',
      deliveryStatus: result.ok ? 'sent' : 'failed',
      deliveryError: result.ok ? undefined : JSON.stringify(result.data),
      timestamp: new Date().toISOString(),
    });
    res.status(result.ok ? 200 : result.status).json(result);
  });

  // Send Image Message (e.g. Neon Object Storage Slip or QR Pass)
  app.post('/api/whatsapp/send-image', async (req, res) => {
    const { to, imageUrl, caption } = req.body || {};
    if (!to || !imageUrl) {
      res.status(400).json({ success: false, error: 'to and imageUrl are required' });
      return;
    }
    const result = await waClient.sendImageMessage(String(to), String(imageUrl), caption);
    res.status(result.ok ? 200 : result.status).json(result);
  });

  // Send Interactive Admin Payment Slip Verification Request (called by Next.js Portal)
  app.post('/api/whatsapp/send-approval-request', async (req, res) => {
    try {
      const {
        adminPhones,
        studentPhone,
        regId,
        bodyText,
        studentMessage,
        paymentSlipUrl,
      } = req.body || {};

      const phones = Array.isArray(adminPhones) ? adminPhones : [adminPhones].filter(Boolean);
      const adminResults = [];

      for (const phone of phones) {
        const r = await waClient.sendInteractiveApprovalMessage({
          toPhone: String(phone),
          regId: String(regId),
          bodyText: String(bodyText),
          imageUrl: paymentSlipUrl || null,
        });
        adminResults.push({ phone, ok: r.ok, data: r.data });
        recordChatLog({
          id: `slip_${regId}_${Date.now()}`,
          from: String(phone),
          senderName: `Slip Alert (${regId})`,
          incomingText: `[NEW SLIP] ${regId}`,
          replyText: String(bodyText),
          aiModel: 'portal-slip-verifier',
          deliveryStatus: r.ok ? 'sent' : 'failed',
          deliveryError: r.ok ? undefined : JSON.stringify(r.data),
          timestamp: new Date().toISOString(),
        });
      }

      let studentResult = null;
      if (studentPhone && studentMessage) {
        studentResult = await waClient.sendTextMessage(
          String(studentPhone),
          String(studentMessage)
        );
      }

      res.status(200).json({
        success: true,
        adminResults,
        studentResult,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  // Send Official Digital QR Ticket Pass (called by Next.js Portal on Admin Approval)
  app.post('/api/whatsapp/send-ticket', async (req, res) => {
    try {
      const { toPhone, qrImageUrl, caption } = req.body || {};
      if (!toPhone || !caption) {
        res.status(400).json({ success: false, error: 'toPhone and caption are required' });
        return;
      }

      let result = qrImageUrl
        ? await waClient.sendImageMessage(String(toPhone), String(qrImageUrl), String(caption))
        : await waClient.sendTextMessage(String(toPhone), String(caption), true);

      if (!result.ok && qrImageUrl) {
        result = await waClient.sendTextMessage(String(toPhone), String(caption), true);
      }

      recordChatLog({
        id: `tkt_${Date.now()}`,
        from: String(toPhone),
        senderName: 'QR Ticket Dispatch',
        incomingText: '[APPROVED QR PASS]',
        replyText: String(caption),
        aiModel: 'ticket-dispatcher',
        deliveryStatus: result.ok ? 'sent' : 'failed',
        deliveryError: result.ok ? undefined : JSON.stringify(result.data),
        timestamp: new Date().toISOString(),
      });

      res.status(200).json({
        success: result.ok,
        result,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  const sendTemplateSchema = z.object({
    to: z.string().min(7),
    template_name: z.string().default('hello_world'),
    language_code: z.string().default('en_US'),
  });

  app.post('/api/whatsapp/send-template', async (req, res) => {
    const parsed = sendTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await waClient.sendTemplateMessage(
      parsed.data.to,
      parsed.data.template_name,
      parsed.data.language_code
    );
    res.status(result.ok ? 200 : result.status).json(result);
  });

  // Meta Webhook Verification Challenge (GET /webhook)
  app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === whatsappConfig.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
      console.log('✅ [WhatsApp Webhook] Verified webhook subscription challenge');
      res.status(200).send(challenge);
      return;
    }

    res.status(403).json({
      success: false,
      error: 'Webhook verification token mismatch',
    });
  });

  // Incoming WhatsApp Messages Webhook (POST /webhook)
  app.post('/webhook', async (req, res) => {
    try {
      const body = req.body;

      // 1. Primary: Forward to the main AWS SBG Layyah Portal webhook which has direct Neon DB access
      try {
        const portalWebhookUrl = `${whatsappConfig.PORTAL_BASE_URL}/api/whatsapp/webhook`;
        const portalRes = await fetch(portalWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-forwarded-from-agent': 'omnimind-whatsapp-agent',
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(25000),
        });

        if (portalRes.ok) {
          const portalData = (await portalRes.json().catch(() => ({}))) as {
            processed?: number;
            logs?: Array<{
              fromPhone: string;
              incomingText: string;
              reply: string;
              modelUsed?: string;
            }>;
          };

          if (portalData.logs && Array.isArray(portalData.logs)) {
            for (const l of portalData.logs) {
              recordChatLog({
                id: `portal_${Date.now()}`,
                from: l.fromPhone,
                senderName: l.fromPhone,
                incomingText: l.incomingText,
                replyText: l.reply,
                aiModel: l.modelUsed || whatsappConfig.GROQ_MODEL,
                deliveryStatus: 'sent',
                timestamp: new Date().toISOString(),
              });
            }
          }

          if ((portalData.processed ?? 0) > 0) {
            res.status(200).send('EVENT_RECEIVED');
            return;
          }
        }
      } catch (bridgeErr) {
        console.warn('⚠️ [Portal Bridge Fallback]:', bridgeErr);
      }

      // 2. Fallback: Local Groq AI Mentor & Event Assistant if portal bridge didn't process
      if (body?.object === 'whatsapp_business_account') {
        for (const entry of body.entry || []) {
          for (const change of entry.changes || []) {
            const value = change.value;
            const messages = value?.messages;
            const contacts = value?.contacts;
            if (!Array.isArray(messages) || messages.length === 0) continue;

            const contactName =
              Array.isArray(contacts) && contacts[0]?.profile?.name
                ? String(contacts[0].profile.name)
                : undefined;

            for (const msg of messages) {
              const fromPhone = String(msg.from || '');
              const msgId = String(msg.id || '');
              const msgType = String(msg.type || 'text');
              if (!fromPhone) continue;

              let incomingText = '';
              if (msgType === 'text' && msg.text?.body) {
                incomingText = String(msg.text.body);
              } else if (msgType === 'button' && msg.button?.text) {
                incomingText = String(msg.button.text);
              } else if (msgType === 'interactive') {
                incomingText = String(
                  msg.interactive?.button_reply?.title ||
                    msg.interactive?.list_reply?.title ||
                    ''
                );
              } else if (msg[msgType]?.caption) {
                incomingText = String(msg[msgType].caption);
              }

              if (msgId) {
                await waClient.markMessageAsRead(msgId).catch(() => undefined);
              }

              const replyText = await generateChatbotReply({
                from: fromPhone,
                name: contactName,
                messageId: msgId,
                type: msgType,
                text: incomingText,
                timestamp: new Date().toISOString(),
              });

              const sendResult = await waClient.sendTextMessage(fromPhone, replyText);

              recordChatLog({
                id: msgId || `msg_${Date.now()}`,
                from: fromPhone,
                senderName: contactName || fromPhone,
                incomingText: incomingText || `[${msgType}]`,
                replyText,
                aiModel: whatsappConfig.GROQ_MODEL,
                deliveryStatus: sendResult.ok ? 'sent' : 'failed',
                deliveryError: sendResult.ok
                  ? undefined
                  : JSON.stringify(sendResult.data),
                timestamp: new Date().toISOString(),
              });
            }
          }
        }
      }
    } catch (err) {
      console.error('❌ [WhatsApp Webhook Processing Error]:', err);
    }

    res.status(200).send('EVENT_RECEIVED');
  });

  app.get('/api/whatsapp/logs', (_req, res) => {
    res.status(200).json({
      success: true,
      agent_url: 'https://omnimind-whatsapp-agent.vercel.app',
      registered_number: whatsappConfig.WHATSAPP_REGISTERED_NUMBER,
      groq_model: whatsappConfig.GROQ_MODEL,
      total_logs: getRecentChatLogs().length,
      logs: getRecentChatLogs(),
    });
  });

  return { app, waClient };
}

const { app } = createWhatsAppServer();
export default app;

if (require.main === module) {
  app.listen(whatsappConfig.PORT, whatsappConfig.HOST, () => {
    console.log(
      `🚀 OmniMind WhatsApp Groq Humanized AWS Mentor listening on http://${whatsappConfig.HOST}:${whatsappConfig.PORT}`
    );
  });
}
