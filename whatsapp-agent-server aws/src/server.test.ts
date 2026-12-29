import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createWhatsAppServer } from './server';

test('WhatsApp Agent Server: Health, Webhook Verification, Meta Token & Groq (openai/gpt-oss-20b) Humanized Chat', async () => {
  const { app } = createWhatsAppServer();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as { port: number }).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health endpoint
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthData = (await healthRes.json()) as {
      success: boolean;
      phone_number_id: string;
      waba_id: string;
      groq_ai: { primary_model: string };
    };
    assert.equal(healthData.success, true);
    assert.equal(healthData.phone_number_id, '1355032347704139');
    assert.equal(healthData.waba_id, '1805138040688402');
    assert.equal(healthData.groq_ai.primary_model, 'openai/gpt-oss-20b');

    // 2. Meta Webhook Challenge Verification (GET /webhook)
    const challengeRes = await fetch(
      `${baseUrl}/webhook?hub.mode=subscribe&hub.verify_token=omnimind_whatsapp_verify_2026&hub.challenge=987654321`
    );
    assert.equal(challengeRes.status, 200);
    const challengeText = await challengeRes.text();
    assert.equal(challengeText, '987654321');

    // 3. Live Token Verification (GET /api/whatsapp/verify-token)
    const verifyRes = await fetch(`${baseUrl}/api/whatsapp/verify-token`);
    assert.equal(verifyRes.status, 200);
    const verifyData = (await verifyRes.json()) as {
      success: boolean;
      token_status: string;
      phone_number_check: {
        ok: boolean;
        data: {
          id: string;
          display_phone_number: string;
          verified_name: string;
          code_verification_status: string;
        };
      };
    };

    assert.equal(verifyData.success, true);
    assert.equal(verifyData.token_status, 'VALID_AND_ACTIVE');
    assert.equal(verifyData.phone_number_check.data.id, '1355032347704139');
    assert.equal(verifyData.phone_number_check.data.display_phone_number, '+92 344 0442160');
    assert.equal(verifyData.phone_number_check.data.verified_name, 'Sachal');
    assert.equal(verifyData.phone_number_check.data.code_verification_status, 'VERIFIED');

    // 4. Groq Models Endpoint (GET /api/groq/models)
    const modelsRes = await fetch(`${baseUrl}/api/groq/models`);
    assert.equal(modelsRes.status, 200);
    const modelsData = (await modelsRes.json()) as {
      success: boolean;
      primary_model: string;
      total_catalog_models: number;
    };
    assert.equal(modelsData.success, true);
    assert.equal(modelsData.primary_model, 'openai/gpt-oss-20b');
    assert.ok(modelsData.total_catalog_models > 0);

    // 5. Groq Humanized AWS & AWS Community Builder Chat (POST /api/groq/chat)
    const chatRes = await fetch(`${baseUrl}/api/groq/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'salam bhai aws community builder mein kaise apply karun?',
        sender_name: 'Maher Sachal',
      }),
    });
    assert.equal(chatRes.status, 200);
    const chatData = (await chatRes.json()) as {
      success: boolean;
      model_used: string;
      reply: string;
    };
    assert.equal(chatData.success, true);
    assert.equal(chatData.model_used, 'openai/gpt-oss-20b');
    assert.ok(chatData.reply.length > 30);
  } finally {
    server.close();
  }
});
