'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function DigitalTicketPage() {
  const params = useParams();
  const token = (params?.token as string) || '';

  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    fetch(`/api/tickets/${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.ticket) {
          setTicket(data.ticket);
        } else {
          setError(data.error || 'Ticket not found.');
        }
      })
      .catch(() => setError('Network error fetching ticket.'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 40px', position: 'relative', zIndex: 1 }}>
        <div className="sbg-card" style={{ padding: '32px', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
          <p style={{ fontWeight: 700, color: '#fff' }}>Verifying Digital Admission Ticket…</p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 40px', position: 'relative', zIndex: 1 }}>
        <div className="sbg-card" style={{ padding: '32px', textAlign: 'center', maxWidth: '440px', width: '100%', borderColor: 'rgba(248,113,113,0.4)' }}>
          <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>✕</div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f87171' }}>Ticket Not Available</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '8px', marginBottom: '20px' }}>
            {error || 'This ticket token is invalid or has expired.'}
          </p>
          <Link href="/#home" className="sbg-btn-register">
            ← Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(ticket.token)}`;
  const isCheckedIn = ticket.isCheckedIn;
  const isCancelled = ticket.status === 'Cancelled';

  return (
    <div style={{ padding: '96px 16px 64px', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: '500px', margin: '0 auto' }}>
        {/* Action Bar */}
        <div className="print:hidden" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <Link href="/#home" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none' }}>
            ← AWS SBG Layyah
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="sbg-btn-register"
            style={{ padding: '7px 16px', fontSize: '0.8rem' }}
          >
            🖨️ Save / Print PDF
          </button>
        </div>

        {/* Ticket Card */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid rgba(155, 89, 245, 0.35)',
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.6), 0 0 36px rgba(155,89,245,0.12)',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(155,89,245,0.22) 0%, rgba(17,17,24,0.98) 100%)',
              borderBottom: '1px solid var(--border)',
              padding: '24px 26px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.66rem',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  padding: '4px 10px',
                  borderRadius: '100px',
                  background: 'rgba(255, 153, 0, 0.14)',
                  border: '1px solid rgba(255, 153, 0, 0.35)',
                  color: 'var(--aws-orange)',
                }}
              >
                Official Admission Pass
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {ticket.event.category}
              </span>
            </div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#fff', marginTop: '12px', lineHeight: 1.2 }}>
              {ticket.event.title}
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600, marginTop: '4px' }}>
              AWS Student Builder Group · University of Layyah
            </p>
          </div>

          {/* Body */}
          <div style={{ padding: '26px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              {isCancelled ? (
                <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: '100px', fontSize: '0.74rem', fontWeight: 700, background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.35)' }}>
                  CANCELLED PASS
                </span>
              ) : isCheckedIn ? (
                <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: '100px', fontSize: '0.74rem', fontWeight: 700, background: 'rgba(34,197,94,0.14)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.35)' }}>
                  ✓ CHECKED IN · {new Date(ticket.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              ) : (
                <span style={{ display: 'inline-block', padding: '5px 14px', borderRadius: '100px', fontSize: '0.74rem', fontWeight: 700, background: 'rgba(34,197,94,0.12)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)' }}>
                  ● VALID · PAYMENT VERIFIED
                </span>
              )}
            </div>

            {/* Crisp White QR Pad for Gate Scanners */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  padding: '14px',
                  background: '#ffffff',
                  borderRadius: '14px',
                  border: '2px solid rgba(155, 89, 245, 0.5)',
                  boxShadow: '0 0 28px rgba(155, 89, 245, 0.22)',
                }}
              >
                <img
                  src={qrUrl}
                  alt={`QR Ticket ${ticket.token}`}
                  width={210}
                  height={210}
                  style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
                />
              </div>
              <code style={{ fontSize: '0.76rem', color: 'var(--aws-orange)', fontWeight: 700, marginTop: '12px', letterSpacing: '0.06em', wordBreak: 'break-all', textAlign: 'center' }}>
                {ticket.token}
              </code>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'center' }}>
                Present this QR code at the University of Layyah venue entrance.
              </p>
            </div>

            {/* Attendee Details */}
            <div
              style={{
                borderTop: '1px dashed rgba(255,255,255,0.15)',
                marginTop: '22px',
                paddingTop: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '0.84rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Attendee</span>
                <strong style={{ color: '#fff', textAlign: 'right' }}>{ticket.attendee.fullName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Registration ID</span>
                <strong style={{ color: 'var(--accent)', textAlign: 'right' }}>{ticket.attendee.registrationId}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>University / Org</span>
                <strong style={{ color: '#fff', textAlign: 'right' }}>{ticket.attendee.university || 'University of Layyah'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Venue</span>
                <strong style={{ color: '#fff', textAlign: 'right' }}>{ticket.event.venue}</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#080810',
              borderTop: '1px solid var(--border)',
              padding: '12px 20px',
              textAlign: 'center',
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
            }}
          >
            VERIFIED QR ADMISSION · TICKET ID: {ticket.ticketId}
          </div>
        </div>
      </div>
    </div>
  );
}
