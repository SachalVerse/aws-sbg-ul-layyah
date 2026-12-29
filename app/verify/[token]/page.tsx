'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function VerificationPage() {
  const params = useParams();
  const token = (params?.token as string) || '';

  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!token) return;
    fetch(`/api/tickets/${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.ticket) {
          setTicket(data.ticket);
        } else {
          setError('Ticket credential could not be verified in the AWS SBG Layyah registry.');
        }
      })
      .catch(() => setError('Network error validating ticket credential.'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 40px', position: 'relative', zIndex: 1 }}>
        <div className="sbg-card" style={{ padding: '32px', textAlign: 'center', maxWidth: '400px', width: '100%' }}>
          <p style={{ fontWeight: 700, color: '#fff' }}>Validating Ticket Credential…</p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 40px', position: 'relative', zIndex: 1 }}>
        <div className="sbg-card" style={{ padding: '32px', textAlign: 'center', maxWidth: '440px', width: '100%', borderColor: 'rgba(248,113,113,0.4)' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f87171' }}>Unverified Credential</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '8px', marginBottom: '20px' }}>
            {error}
          </p>
          <Link href="/#home" className="sbg-btn-register">
            ← Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 60px', position: 'relative', zIndex: 1 }}>
      <div className="sbg-card" style={{ maxWidth: '480px', width: '100%', padding: '28px', borderColor: 'rgba(34, 197, 94, 0.35)' }}>
        <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '100px', background: 'rgba(34,197,94,0.14)', color: '#4ade80', fontSize: '0.72rem', fontWeight: 800, marginBottom: '12px' }}>
          ✓ AUTHENTIC ADMISSION CREDENTIAL
        </div>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
          {ticket.attendee.fullName}
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '18px' }}>
          {ticket.event.title} · University of Layyah
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Registration ID</span>
            <strong style={{ color: '#fff' }}>{ticket.attendee.registrationId}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Approval Status</span>
            <strong style={{ color: '#4ade80' }}>{ticket.attendee.approvalStatus}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Gate Check-in</span>
            <strong style={{ color: '#fff' }}>{ticket.isCheckedIn ? 'Checked In ✓' : 'Not Scanned Yet'}</strong>
          </div>
        </div>

        <div style={{ marginTop: '22px', display: 'flex', gap: '10px' }}>
          <Link href={`/ticket/${encodeURIComponent(token)}`} className="sbg-btn-register" style={{ flex: 1 }}>
            Open Full QR Pass →
          </Link>
        </div>
      </div>
    </div>
  );
}
