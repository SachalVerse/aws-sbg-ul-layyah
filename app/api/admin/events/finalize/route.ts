import { NextRequest, NextResponse } from 'next/server';
import sql from '@/src/lib/db';
import { requireAdminFromCookies } from '@/src/lib/auth-neon';
import { sendEmail, digitalTicketHtml } from '@/src/lib/email';
import crypto from 'crypto';

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://awsbuilderlayyah-kappa.vercel.app')
  .replace(/[\uFEFF\s]+/g, '')
  .replace(/\/+$/, '');

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdminFromCookies();
    if (!auth.allowed) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const { eventId } = await request.json();
    if (!eventId) {
      return NextResponse.json({ error: 'eventId is required' }, { status: 400 });
    }

    // Fetch event details
    const eventRows = await sql`
      SELECT id, title, description, date, location, venue, category
      FROM events WHERE id = ${eventId}
    `;

    if (eventRows.length === 0) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const event = eventRows[0];
    const eventDateFormatted = new Date(event.date).toLocaleDateString();
    const eventVenue = event.venue || event.location || 'University of Layyah';

    // Fetch approved registrations
    const approvedList = await sql`
      SELECT 
        r.id, r.full_name, r.email, r.ticket_issued,
        t.id AS existing_ticket_id,
        t.ticket_token,
        t.email_sent
      FROM event_registrations r
      LEFT JOIN event_tickets t ON t.registration_id = r.id
      WHERE r.event_id = ${eventId} AND r.approval_status = 'Approved'
    `;

    let ticketsCreated = 0;
    let emailsSent = 0;
    let alreadyFinalized = 0;

    for (const reg of approvedList) {
      let token = reg.ticket_token;

      // 1. Generate ticket if none exists
      if (!reg.existing_ticket_id) {
        const randomTokenHex = crypto.randomBytes(8).toString('hex').toUpperCase();
        token = `SBG_TKT_${randomTokenHex}`;
        const ticketId = `TKT-${reg.id}`;

        await sql`
          INSERT INTO event_tickets (
            id, registration_id, event_id, ticket_token, status, email_sent
          )
          VALUES (
            ${ticketId}, ${reg.id}, ${eventId}, ${token}, 'Active', FALSE
          )
          ON CONFLICT (registration_id) DO NOTHING
        `;
        ticketsCreated++;
      }

      // 2. Send email if not already sent (Idempotent!)
      if (!reg.email_sent) {
        const ticketUrl = `${APP_URL}/ticket/${token}`;
        try {
          await sendEmail({
            to: [reg.email],
            subject: `Your AWS SBG Event Ticket Is Ready! - ${event.title}`,
            htmlBody: digitalTicketHtml(
              reg.full_name,
              event.title,
              eventDateFormatted,
              eventVenue,
              reg.id,
              token,
              ticketUrl
            ),
          });

          await sql`
            UPDATE event_tickets
            SET email_sent = TRUE, email_sent_at = NOW()
            WHERE registration_id = ${reg.id}
          `;

          await sql`
            UPDATE event_registrations
            SET ticket_issued = TRUE, updated_at = NOW()
            WHERE id = ${reg.id}
          `;

          emailsSent++;
        } catch (emailErr) {
          console.error(`[Finalize Email Error for ${reg.email}]`, emailErr);
          // Keep ticket record so admin can retry later
        }
      } else {
        alreadyFinalized++;
      }
    }

    // Audit log
    await sql`
      INSERT INTO audit_logs (action, actor_id, target_type, target_id, details)
      VALUES (
        'EVENT_FINALIZATION_COMPLETED',
        ${auth.userId},
        'EVENT',
        ${eventId},
        ${JSON.stringify({
          totalApproved: approvedList.length,
          ticketsCreated,
          emailsSent,
          alreadyFinalized,
        })}
      )
    `;

    return NextResponse.json({
      success: true,
      message: `Finalization complete. Issued ${ticketsCreated} new ticket(s) and dispatched ${emailsSent} confirmation email(s).`,
      summary: {
        totalApproved: approvedList.length,
        ticketsCreated,
        emailsSent,
        alreadyFinalized,
      },
    });
  } catch (error: any) {
    console.error('[Admin Finalize Error]', error);
    return NextResponse.json({ error: error.message || 'Server error finalizing event registrations' }, { status: 500 });
  }
}
