import { NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { WHATSAPP_CONFIG, getPaymentWhatsAppSettings } from '@/src/lib/whatsapp';

export async function GET() {
  try {
    const settings = await getPaymentWhatsAppSettings();
    const logs = await sql`
      SELECT * FROM whatsapp_bot_logs
      ORDER BY created_at DESC
      LIMIT 50
    `.catch(() => []);

    return NextResponse.json({
      success: true,
      registered_number: WHATSAPP_CONFIG.REGISTERED_NUMBER,
      phone_number_id: WHATSAPP_CONFIG.PHONE_NUMBER_ID,
      groq_model: WHATSAPP_CONFIG.GROQ_MODEL,
      payment_settings: settings,
      total_logs: logs.length,
      logs,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to fetch WhatsApp logs' },
      { status: 500 }
    );
  }
}
