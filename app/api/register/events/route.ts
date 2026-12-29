import { NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { getPaymentWhatsAppSettings } from '@/src/lib/whatsapp';
import { getSiteCms } from '@/src/lib/public-cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [globalSettings, cms] = await Promise.all([
      getPaymentWhatsAppSettings(),
      getSiteCms(),
    ]);

    const events = await sql`
      SELECT 
        e.id, 
        e.title, 
        e.description, 
        e.date, 
        e.location, 
        e.type, 
        e.category,
        e.venue,
        e.max_attendees,
        e.status,
        e.registration_start,
        e.registration_end,
        e.instructions,
        e.registration_fee,
        e.jazzcash_number,
        e.jazzcash_account_name,
        e.easypaisa_number,
        e.easypaisa_account_name,
        e.bank_name,
        e.bank_account_number,
        e.bank_account_title,
        e.admin_whatsapp_number,
        COUNT(r.id) FILTER (WHERE r.approval_status = 'Approved') AS approved_count,
        COUNT(r.id) AS total_registrations
      FROM events e
      LEFT JOIN event_registrations r ON e.id = r.event_id
      WHERE e.status IN ('Published', 'Registration Open', 'Registration Closed') OR e.status IS NULL
      GROUP BY e.id
      ORDER BY
        CASE WHEN e.status IN ('Published', 'Registration Open') OR e.status IS NULL THEN 0 ELSE 1 END,
        e.date ASC,
        e.created_at DESC
    `;

    const allMapped = events.map((ev: any) => {
      const maxAtt = ev.max_attendees || 100;
      const approved = parseInt(ev.approved_count || '0', 10);
      const available = Math.max(0, maxAtt - approved);
      const isFull = maxAtt > 0 && approved >= maxAtt;

      const fee =
        ev.registration_fee !== null && ev.registration_fee !== undefined
          ? Number(ev.registration_fee)
          : globalSettings.defaultRegistrationFee;

      return {
        id: String(ev.id),
        title: ev.title,
        description: ev.description,
        date: ev.date,
        location: ev.location || ev.venue || 'University of Layyah',
        venue: ev.venue || ev.location || 'University of Layyah',
        category: ev.category || ev.type || 'WORKSHOP',
        maxAttendees: maxAtt,
        approvedCount: approved,
        availableSeats: available,
        isFull,
        status: ev.status || 'Registration Open',
        instructions: ev.instructions,
        registrationFee: fee,
        jazzcashNumber: ev.jazzcash_number || globalSettings.jazzcashNumber || '03440442160',
        jazzcashAccountName:
          ev.jazzcash_account_name ||
          globalSettings.jazzcashAccountName ||
          'Sachal (AWS Student Builder Group)',
        easypaisaNumber:
          ev.easypaisa_number ||
          globalSettings.easypaisaNumber ||
          ev.jazzcash_number ||
          globalSettings.jazzcashNumber ||
          '03440442160',
        easypaisaAccountName:
          ev.easypaisa_account_name ||
          globalSettings.easypaisaAccountName ||
          ev.jazzcash_account_name ||
          globalSettings.jazzcashAccountName ||
          'Sachal (AWS Student Builder Group)',
        bankName: ev.bank_name || globalSettings.bankName || 'Raast / JazzCash IBFT',
        bankAccountNumber:
          ev.bank_account_number ||
          globalSettings.bankAccountNumber ||
          ev.jazzcash_number ||
          globalSettings.jazzcashNumber ||
          '03440442160',
        bankAccountTitle:
          ev.bank_account_title ||
          globalSettings.bankAccountTitle ||
          ev.jazzcash_account_name ||
          globalSettings.jazzcashAccountName ||
          'Sachal (AWS Student Builder Group)',
        adminWhatsappNumber:
          ev.admin_whatsapp_number || globalSettings.adminWhatsappNumber || '+923440442160',
        paymentInstructions: globalSettings.paymentInstructions,
      };
    });

    const openEvents = cms.registration.isOpen
      ? allMapped.filter((ev) => ev.status !== 'Registration Closed')
      : [];

    return NextResponse.json({
      success: true,
      events: openEvents,
      allEvents: allMapped,
      registrationConfig: cms.registration,
      contactWhatsapp: cms.contact.whatsapp,
      paymentSettings: globalSettings,
    });
  } catch (error: any) {
    console.error('[Register Events API Error]', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch open events' },
      { status: 500 }
    );
  }
}
