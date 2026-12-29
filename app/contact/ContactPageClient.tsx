'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { ContactCms } from '@/src/lib/public-cms';
import { getUolObjectPosition } from '@/src/lib/uol-media';
import { IconMail, IconMapPin, IconMessage } from '../_components/UolVisuals';

type Mode = 'inquiry' | 'sponsor' | 'speaker';

export default function ContactPageClient({
  contact,
  heroBg,
}: {
  contact: ContactCms;
  heroBg: string;
}) {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>('inquiry');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const t = searchParams?.get('topic');
    if (t === 'speaker' || t === 'sponsor' || t === 'inquiry') {
      setMode(t);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in your Name, Email, and Message.');
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const prefix =
      mode === 'sponsor'
        ? '[SPONSORSHIP]'
        : mode === 'speaker'
        ? '[SPEAKER PROPOSAL]'
        : '[GENERAL INQUIRY]';

    const finalSubject = `${prefix} ${subject.trim() || 'University of Layyah Chapter Submission'}`;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: finalSubject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Submission failed');
      }
      setStatus('sent');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to send message right now.');
      setStatus('error');
    }
  };

  const waDigits = contact.whatsapp.replace(/[^0-9]/g, '');

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Crisp Split Editorial Hero */}
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div className="uol-eyebrow">Collaborate · Speak · Sponsor</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              Connect With <span style={{ color: 'var(--accent)' }}>Chapter Leadership</span>
            </h1>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: 0 }}>
              Every submission goes directly to our Admin Inquiries Inbox and official chapter email — whether you have a registration question, want to sponsor a workshop at University of Layyah, or want to propose a technical talk.
            </p>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={heroBg}
              alt="AWS Student Builder Group at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: getUolObjectPosition(heroBg) }}
            />
            <div className="uol-subhero-frame-cap">
              <span>University of Layyah · Punjab</span>
              <span className="uol-pill uol-pill-teal">Direct Helpdesk</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sbg-section">
        <div className="sbg-about-split" style={{ alignItems: 'start' }}>
          {/* Left: Direct Channels with Clean SVG Icons */}
          <div style={{ display: 'grid', gap: '14px' }}>
            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box">
                <IconMail size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="uol-pill uol-pill-violet" style={{ marginBottom: '6px' }}>Official Email</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111115', margin: '0 0 4px' }}>
                  Chapter Correspondence
                </h3>
                <a href={`mailto:${contact.email}`} style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 700, textDecoration: 'none', overflowWrap: 'anywhere' }}>
                  {contact.email}
                </a>
              </div>
            </div>

            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box teal">
                <IconMessage size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="uol-pill uol-pill-teal" style={{ marginBottom: '6px' }}>24/7 WhatsApp Helpdesk</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111115', margin: '0 0 4px' }}>
                  WhatsApp QR &amp; Ticket Support
                </h3>
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#d97706', fontSize: '0.9rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  {contact.whatsapp} ↗
                </a>
              </div>
            </div>

            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box orange">
                <IconMapPin size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <span className="uol-pill uol-pill-amber" style={{ marginBottom: '6px' }}>Campus Location</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#111115', margin: '0 0 4px' }}>
                  {contact.venue}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  {contact.city}
                </p>
              </div>
            </div>
          </div>

          {/* Right: 3-Mode Interactive Form */}
          <div className="uol-card uol-contact-form-card">
            <div className="uol-filter-bar" style={{ marginBottom: '20px' }}>
              {[
                { key: 'inquiry', label: 'General Inquiry' },
                { key: 'sponsor', label: 'Sponsor Chapter' },
                { key: 'speaker', label: 'Propose a Talk' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setMode(tab.key as Mode);
                    setStatus('idle');
                  }}
                  className={`uol-filter-pill ${mode === tab.key ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#111115', margin: '0 0 6px' }}>
              {mode === 'sponsor'
                ? 'Sponsorship & Business Partnership Inquiry'
                : mode === 'speaker'
                ? 'Speaker / Hands-On Workshop Proposal'
                : 'Send a Direct Message'}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0 0 20px' }}>
              {mode === 'sponsor'
                ? 'Partner your company or local business with University of Layyah builders.'
                : mode === 'speaker'
                ? 'Share your talk title, AWS/AI topic, and brief speaker bio.'
                : 'Questions about payment receipts, QR tickets, or upcoming workshops? Ask below.'}
            </p>

            {status === 'sent' && (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  background: 'rgba(34, 197, 94, 0.12)',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  color: '#4ade80',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  marginBottom: '16px',
                }}
              >
                ✓ Received! Your submission has been logged in our Chapter Admin Inbox. We will respond shortly.
              </div>
            )}

            {status === 'error' && errorMsg && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(248, 113, 113, 0.12)',
                  border: '1px solid rgba(248, 113, 113, 0.35)',
                  color: '#fca5a5',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: '16px',
                }}
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="sbg-form-row">
                <div className="sbg-form-group">
                  <label>Your Name <span className="req">*</span></label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Muhammad Ali"
                    required
                  />
                </div>
                <div className="sbg-form-group">
                  <label>Email Address <span className="req">*</span></label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="sbg-form-group">
                <label>
                  {mode === 'sponsor'
                    ? 'Company / Business Name'
                    : mode === 'speaker'
                    ? 'Proposed Talk / Lab Title'
                    : 'Subject'}
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    mode === 'sponsor'
                      ? 'e.g. Thal Tech Solutions — Gold Sponsor'
                      : mode === 'speaker'
                      ? 'e.g. Deploying Serverless RAG Apps on Amazon Bedrock'
                      : 'e.g. Workshop Seat & Certificate Query'
                  }
                />
              </div>

              <div className="sbg-form-group">
                <label>Details / Message <span className="req">*</span></label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    mode === 'sponsor'
                      ? 'Tell us about your organization and how you would like to collaborate...'
                      : mode === 'speaker'
                      ? 'Include your current role, session outline, and preferred track...'
                      : 'Write your message here...'
                  }
                  required
                />
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="sbg-btn-register"
                style={{ width: '100%', padding: '12px 20px', fontSize: '0.92rem', fontWeight: 700 }}
              >
                {status === 'sending' ? 'Submitting to Chapter Admin...' : 'Submit to Chapter Leadership →'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
