'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type {
  AgendaItem,
  PublicEventItem,
  PublicNewsItem,
  RegistrationControlCms,
} from '@/src/lib/public-cms';
import { getUolObjectPosition } from '@/src/lib/uol-media';
import { useRegisterModal } from '../_components/RegisterModalContext';
import {
  AgendaTimeline,
  IconClock,
  IconMapPin,
  IconTicket,
} from '../_components/UolVisuals';

export default function EventsPageClient({
  events,
  agenda,
  news,
  heroBg,
  registration,
}: {
  events: PublicEventItem[];
  agenda: AgendaItem[];
  news: PublicNewsItem[];
  heroBg: string;
  registration: RegistrationControlCms;
}) {
  const { openModal } = useRegisterModal();
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(['ALL']);
    events.forEach((e) => set.add(e.category || 'WORKSHOP'));
    return Array.from(set);
  }, [events]);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      const matchCat = category === 'ALL' || ev.category === category;
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [events, category, search]);

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Crisp Split Editorial Hero */}
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div className="uol-eyebrow">Workshops, GenAI Labs &amp; Community Day</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              Chapter <span style={{ color: 'var(--accent)' }}>Events</span> &amp;{' '}
              <span style={{ color: 'var(--aws-orange)' }}>Session Schedule</span>
            </h1>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: '0 0 22px' }}>
              Browse active workshops, live Amazon Bedrock labs, and community sessions hosted at the University of Layyah. Reserve your seat via JazzCash, Easypaisa, or Raast and receive your QR pass on WhatsApp.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {events[0] && (
                <button
                  type="button"
                  className="sbg-btn-register"
                  onClick={() => openModal(events[0].id)}
                >
                  {registration.openButtonLabel || 'Register Now'}
                </button>
              )}
              <Link href="/contact?topic=speaker" className="sbg-btn-outline">
                Propose a Technical Talk
              </Link>
            </div>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={heroBg}
              alt="AWS Workshop Guest Speaker Ceremony at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: getUolObjectPosition(heroBg) }}
            />
            <div className="uol-subhero-frame-cap">
              <span>Amazon Bedrock Workshop · UoL</span>
              <span className="uol-pill uol-pill-violet">{events.length} Active Sessions</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sbg-section">
        {/* Filter + Search Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '28px',
          }}
        >
          <div className="uol-filter-bar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`uol-filter-pill ${category === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workshops by title or venue..."
            className="adm-input w-full sm:max-w-[300px]"
          />
        </div>

        {/* Events Catalog Cards */}
        {filtered.length === 0 ? (
          <div className="uol-card" style={{ textAlign: 'center', padding: '44px 20px' }}>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              No workshops match your current filter.
            </p>
          </div>
        ) : (
          <div className="uol-events-grid" style={{ marginBottom: '56px' }}>
            {filtered.map((ev) => {
              const isPast = ev.status.toLowerCase() === 'past' || ev.status.toLowerCase() === 'completed';
              const isEvClosed = !registration.isOpen || ev.status === 'Registration Closed';
              const capPct = Math.min(
                100,
                Math.max(18, Math.round((ev.registeredCount / Math.max(1, ev.maxAttendees)) * 100))
              );
              return (
                <article key={ev.id} className="uol-event-card">
                  <div>
                    <div className="uol-event-media">
                      <div className="uol-event-badges">
                        <span className="uol-pill uol-pill-glass">{ev.category}</span>
                        <span className={isPast ? 'uol-pill uol-pill-glass' : 'uol-pill uol-pill-amber'}>
                          {isPast
                            ? 'Completed'
                            : ev.registrationFee > 0
                            ? `Fee: Rs ${ev.registrationFee}`
                            : 'Free Entry'}
                        </span>
                      </div>
                      <img
                        src={ev.imageUrl}
                        alt={ev.title}
                        style={{ objectPosition: getUolObjectPosition(ev.imageUrl) }}
                      />
                    </div>

                    <div style={{ padding: '20px 22px 14px' }}>
                      <h2 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#111115', margin: '0 0 8px', lineHeight: 1.32 }}>
                        {ev.title}
                      </h2>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)', lineHeight: 1.65, margin: '0 0 16px' }}>
                        {ev.description}
                      </p>

                      <div style={{ display: 'grid', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <span style={{ color: 'var(--accent)', marginTop: '2px', flexShrink: 0 }}>
                            <IconMapPin size={15} />
                          </span>
                          <span>
                            <strong style={{ color: '#111115' }}>Venue:</strong> {ev.venue}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: 'var(--aws-orange)', flexShrink: 0 }}>
                            <IconClock size={15} />
                          </span>
                          <span>
                            <strong style={{ color: '#111115' }}>Timing:</strong> {ev.startTime} – {ev.endTime}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <span style={{ color: '#d97706', marginTop: '2px', flexShrink: 0 }}>
                            <IconTicket size={15} />
                          </span>
                          <span>
                            <strong style={{ color: '#111115' }}>Check-In:</strong> {ev.instructions}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        <span>Campus Capacity</span>
                        <span style={{ color: '#111115', fontWeight: 700 }}>{ev.maxAttendees} Seats</span>
                      </div>
                      <div className="uol-capacity-bar">
                        <div className="uol-capacity-fill" style={{ width: `${capPct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '14px 22px 22px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {!isPast ? (
                      <>
                        <button
                          type="button"
                          className="sbg-btn-register"
                          style={{ flex: 1 }}
                          onClick={() => openModal(ev.id)}
                        >
                          {registration.openButtonLabel || 'Register Now'} →
                        </button>
                        {!isEvClosed && (
                          <Link href={`/register/${ev.id}`} className="sbg-btn-outline" style={{ padding: '9px 15px', fontSize: '0.82rem' }}>
                            Direct Link ↗
                          </Link>
                        )}
                      </>
                    ) : (
                      <span className="uol-pill uol-pill-glass">Session Concluded</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Full Day Modern Session Timeline */}
        <div style={{ marginBottom: '52px' }}>
          <p className="sbg-section-label">Session Run-of-Show</p>
          <h2 className="sbg-section-title">
            Flagship <span style={{ color: 'var(--accent)' }}>Agenda</span>
          </h2>
          <AgendaTimeline items={agenda} />
        </div>

        {/* Recent Newsroom Flash + Speaker CTA */}
        {news.length > 0 && (
          <div style={{ marginBottom: '44px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#111115', margin: 0 }}>
                Chapter Announcements &amp; Updates
              </h3>
              <span className="uol-pill uol-pill-teal">Newsroom</span>
            </div>
            <div className="uol-news-grid">
              {news.slice(0, 2).map((n) => (
                <div key={n.id} className="uol-card">
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#111115', margin: '0 0 6px' }}>
                    {n.title}
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                    {n.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="uol-cta-banner">
          <div>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#111115', margin: '0 0 4px' }}>
              Want to Deliver a Technical Talk or Hands-On AWS Lab?
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)', margin: 0 }}>
              Submit your session proposal directly to our Chapter Leadership inbox at University of Layyah.
            </p>
          </div>
          <Link href="/contact?topic=speaker" className="sbg-btn-register">
            Propose a Session →
          </Link>
        </div>
      </section>
    </div>
  );
}
