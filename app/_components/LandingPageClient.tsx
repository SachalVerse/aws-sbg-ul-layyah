'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { PublicSiteBundle } from '@/src/lib/public-cms';
import {
  UOL_PHOTOS,
  getUolObjectPosition,
  resolveUolImage,
} from '@/src/lib/uol-media';
import { AwsSmileLogo } from './BrandIcons';
import AudiencePathwaysTabs from './AudiencePathwaysTabs';
import CloudJourneyCarousel from './CloudJourneyCarousel';
import { useRegisterModal } from './RegisterModalContext';
import {
  AgendaTimeline,
  IconAward,
  IconCalendar,
  IconCampus,
  IconClock,
  IconMapPin,
  IconTicket,
  IconUsers,
  MemberAvatar,
} from './UolVisuals';

function computeTargetTimestamp(isoDate: string): number {
  const parsed = new Date(isoDate).getTime();
  const now = Date.now();
  if (!Number.isNaN(parsed) && parsed > now + 3600_000) {
    return parsed;
  }
  const fallback = new Date('2026-12-12T09:30:00+05:00').getTime();
  return fallback > now ? fallback : now + 14 * 86400_000;
}

export default function LandingPageClient({ bundle }: { bundle: PublicSiteBundle }) {
  const { openModal } = useRegisterModal();
  const {
    cms,
    events,
    featuredEvent,
    heroSlides,
    teamMembers,
    news,
    voucherStats,
    totalRegistrations,
    imageOverrides,
  } = bundle;

  const heroBackgroundUrl = resolveUolImage(
    cms.registration.heroBackgroundUrl ||
      imageOverrides['Homepage|Hero Background'] ||
      heroSlides[0]?.imageUrl,
    UOL_PHOTOS.cohortBanner.url
  );

  const isGlobalRegOpen = Boolean(cms.registration.isOpen);
  const isFeaturedRegOpen =
    isGlobalRegOpen && featuredEvent.status !== 'Registration Closed';
  const primaryHeroCtaLabel = cms.registration.openButtonLabel || 'Register Now';

  const [countdown, setCountdown] = useState({ days: '14', hours: '00', mins: '00', secs: '00' });
  useEffect(() => {
    const target = computeTargetTimestamp(featuredEvent.date);
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400_000);
      const h = Math.floor((diff % 86400_000) / 3600_000);
      const m = Math.floor((diff % 3600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1000);
      setCountdown({
        days: String(d).padStart(2, '0'),
        hours: String(h).padStart(2, '0'),
        mins: String(m).padStart(2, '0'),
        secs: String(s).padStart(2, '0'),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [featuredEvent.date]);

  const leader = teamMembers.find((m) => m.isLeader) || teamMembers[0];
  const guildPreview = teamMembers.filter((m) => m.id !== leader?.id).slice(0, 4);

  const chiefGuestImg = resolveUolImage(
    imageOverrides['Homepage|Chief Guest / Guest of Honour Portrait'] ||
      cms.sponsors.chiefGuestImage,
    UOL_PHOTOS.facultyPatronage.url
  );

  const timerUnits = isFeaturedRegOpen
    ? [
        { num: countdown.days, lbl: 'DAYS' },
        { num: countdown.hours, lbl: 'HOURS' },
        { num: countdown.mins, lbl: 'MINUTES' },
        { num: countdown.secs, lbl: 'SECONDS' },
      ]
    : [
        { num: '00', lbl: 'DAYS' },
        { num: '00', lbl: 'HOURS' },
        { num: '00', lbl: 'MINUTES' },
        { num: '00', lbl: 'SECONDS' },
      ];

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* ====================================================
          1. SIMPLE, BOLD AWS COMMUNITY HERO (SINGLE STATIC PHOTO — NO ROTATION)
          ==================================================== */}
      <section className="uol-hero-stage">
        {/* Single Selected Static Campus Background Image */}
        <div className="uol-hero-bg-media" aria-hidden="true">
          <img
            src={heroBackgroundUrl}
            alt="AWS Student Builder Community at University of Layyah"
            style={{
              objectPosition: getUolObjectPosition(heroBackgroundUrl),
            }}
          />
        </div>
        <div className="uol-hero-bg-overlay" aria-hidden="true" />

        <div className="uol-hero-stage-inner">
          <div className="uol-hero-spotlight">
            {/* Official Theme-Colored AWS Logo */}
            <div>
              <AwsSmileLogo height={38} />
            </div>

            <p className="uol-hero-overline">AWS Student Builder</p>

            <h1 className="uol-hero-display">
              Community
              <br />
              <span>Layyah </span>
              <span style={{ color: '#ff9900' }}>2026</span>
            </h1>

            <p className="uol-hero-location">University of Layyah · South Punjab</p>

            <p className="uol-hero-summary">
              {cms.contact.heroTagline ||
                'Official student-led AWS & Generative AI hub — hands-on cloud labs, certifications, and global careers.'}
            </p>

            {/* Clean 4-Column Inline AWS Community Pillars */}
            <div className="uol-hero-pillars">
              <div className="uol-hero-pillar">
                <div className="uol-hero-pillar-top">
                  {Math.max(teamMembers.length, 10)}+ Mentors
                </div>
                <div className="uol-hero-pillar-sub">Cloud &amp; AI Speakers</div>
              </div>
              <div className="uol-hero-pillar">
                <div className="uol-hero-pillar-top">Hands-On Labs</div>
                <div className="uol-hero-pillar-sub">AWS &amp; Bedrock AI</div>
              </div>
              <div className="uol-hero-pillar">
                <div className="uol-hero-pillar-top">Certifications</div>
                <div className="uol-hero-pillar-sub">Study &amp; Voucher Grants</div>
              </div>
              <div className="uol-hero-pillar">
                <div className="uol-hero-pillar-top">Open Guild</div>
                <div className="uol-hero-pillar-sub">Peer Networking</div>
              </div>
            </div>

            {/* Clean Minimal Countdown */}
            <p className="uol-hero-status-label">
              {isFeaturedRegOpen ? 'Next Community Day In' : 'Registration Closed'}
            </p>

            <div className="uol-hero-timer-row">
              {timerUnits.map((u, idx) => (
                <React.Fragment key={u.lbl}>
                  <div className="uol-hero-timer-box">
                    <span className="uol-hero-timer-num">{u.num}</span>
                    <span className="uol-hero-timer-lbl">{u.lbl}</span>
                  </div>
                  {idx < timerUnits.length - 1 && (
                    <span className="uol-hero-timer-sep" aria-hidden="true">
                      :
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Clean Action Row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <button
                type="button"
                className="sbg-btn-register"
                style={{ padding: '12px 26px', fontSize: '0.92rem' }}
                onClick={() => openModal(featuredEvent.id)}
              >
                {primaryHeroCtaLabel}
              </button>
              <Link
                href="/about"
                className="sbg-btn-outline"
                style={{
                  padding: '11px 22px',
                  fontSize: '0.88rem',
                  background: 'rgba(14, 14, 24, 0.65)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                About Community →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================
          2. CLEAN TELEMETRY PROOF BAND (SVG ICONS — ZERO EMOJI CLUTTER)
          ==================================================== */}
      <div className="uol-telemetry-band">
        <div className="uol-telemetry-grid">
          <div className="uol-telemetry-item">
            <div className="uol-icon-box">
              <IconCalendar size={20} />
            </div>
            <div>
              <div className="uol-telemetry-val" style={{ color: 'var(--accent)' }}>
                {Math.max(events.length, 3)}+
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                Campus Workshops &amp; AI Labs
              </div>
            </div>
          </div>

          <div className="uol-telemetry-item">
            <div className="uol-icon-box orange">
              <IconUsers size={20} />
            </div>
            <div>
              <div className="uol-telemetry-val" style={{ color: 'var(--aws-orange)' }}>
                {Math.max(teamMembers.length, 10)}+
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                Core Guild Leads &amp; Speakers
              </div>
            </div>
          </div>

          <div className="uol-telemetry-item">
            <div className="uol-icon-box teal">
              <IconTicket size={20} />
            </div>
            <div>
              <div className="uol-telemetry-val" style={{ color: '#2dd4bf' }}>
                {Math.max(voucherStats.total, 10)}+
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                50% AWS Exam Voucher Grants
              </div>
            </div>
          </div>

          <div className="uol-telemetry-item">
            <div className="uol-icon-box">
              <IconCampus size={20} />
            </div>
            <div>
              <div className="uol-telemetry-val" style={{ color: '#fff' }}>
                {totalRegistrations > 0 ? `${totalRegistrations}+` : '40+'}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                Active UoL Student Builders
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================
          3. AUTHENTIC CAMPUS MOMENTS BENTO GALLERY (4:3 & 3:4 NATIVE RESOLUTION)
          ==================================================== */}
      <section className="sbg-section">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          <div>
            <p className="sbg-section-label">Inside University of Layyah</p>
            <h2 className="sbg-section-title" style={{ marginBottom: '6px' }}>
              Real <span style={{ color: 'var(--accent)' }}>Campus Workshops</span> &amp;{' '}
              <span style={{ color: 'var(--aws-orange)' }}>AI Labs</span>
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0, maxWidth: '680px' }}>
              Highlights from our Amazon Bedrock Generative AI workshops, HEC Smart Room live coding sessions, and Faculty of Computing &amp; Engineering leadership at University of Layyah.
            </p>
          </div>
          <Link href="/about" className="sbg-btn-outline">
            Explore Campus Infrastructure →
          </Link>
        </div>

        <div className="uol-bento-grid">
          {/* Primary 7-col 4:3 Flagship Campus Cohort Photo (1280x960) */}
          <article className="uol-bento-card bento-col-7">
            <div className="uol-bento-media ratio-4-3">
              <span className="uol-pill uol-pill-glass uol-bento-tag">
                {UOL_PHOTOS.cohortBanner.tag}
              </span>
              <img
                src={UOL_PHOTOS.cohortBanner.url}
                alt={UOL_PHOTOS.cohortBanner.title}
                loading="lazy"
                style={{ objectPosition: UOL_PHOTOS.cohortBanner.objectPosition }}
              />
            </div>
            <div className="uol-bento-meta">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>
                {UOL_PHOTOS.cohortBanner.title}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                {UOL_PHOTOS.cohortBanner.caption}
              </p>
            </div>
          </article>

          {/* Tall 5-col 3:4 Portrait Smartboard Live Coding Photo (800x1067) */}
          <article className="uol-bento-card bento-col-5">
            <div className="uol-bento-media">
              <span className="uol-pill uol-pill-glass uol-bento-tag">
                {UOL_PHOTOS.liveCodingSmartboard.tag}
              </span>
              <img
                src={UOL_PHOTOS.liveCodingSmartboard.url}
                alt={UOL_PHOTOS.liveCodingSmartboard.title}
                loading="lazy"
                style={{ objectPosition: UOL_PHOTOS.liveCodingSmartboard.objectPosition }}
              />
            </div>
            <div className="uol-bento-meta">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>
                {UOL_PHOTOS.liveCodingSmartboard.title}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                {UOL_PHOTOS.liveCodingSmartboard.caption}
              </p>
            </div>
          </article>

          {/* Row 2: Three 4:3 High-Res Cards (1280x960 each) */}
          {[
            UOL_PHOTOS.podiumKeynote,
            UOL_PHOTOS.coreGuildTeam,
            UOL_PHOTOS.speakerAward,
          ].map((photo) => (
            <article key={photo.id} className="uol-bento-card bento-col-4">
              <div className="uol-bento-media ratio-4-3">
                <span className="uol-pill uol-pill-glass uol-bento-tag">{photo.tag}</span>
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  style={{ objectPosition: photo.objectPosition }}
                />
              </div>
              <div className="uol-bento-meta">
                <h3 style={{ fontSize: '0.96rem', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>
                  {photo.title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.55 }}>
                  {photo.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ====================================================
          4A. PROGRESSIVE DISCLOSURE HOOK ("WHY AWS MATTERS TODAY")
              + SEGMENTED AUDIENCE ROLE SWITCHER
          ==================================================== */}
      <section className="sbg-section sbg-section-divider">
        <div style={{ marginBottom: '44px' }}>
          <Link href="/why-aws" prefetch className="uol-why-hook-card">
            <div style={{ maxWidth: '720px' }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--aws-orange)',
                  marginBottom: '6px',
                }}
              >
                WHY CLOUD &amp; AWS
              </div>
              <h2
                style={{
                  fontSize: 'clamp(1.35rem, 2.8vw, 1.85rem)',
                  fontWeight: 900,
                  color: '#fff',
                  lineHeight: 1.2,
                  margin: '0 0 8px',
                }}
              >
                Why Amazon Web Services (AWS) Matters Today
              </h2>
              <p
                style={{
                  fontSize: '0.92rem',
                  color: 'var(--text-soft)',
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                Discover how Amazon Web Services (AWS) powers modern banking, AI, agriculture, and healthcare — and how University of Layyah students are building real cloud solutions for local businesses.
              </p>
            </div>

            <span className="uol-why-hook-cta">
              Read Full Overview <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>

        <AudiencePathwaysTabs
          onOpenRegister={() => openModal(featuredEvent.id)}
          isRegistrationOpen={isFeaturedRegOpen}
          closedButtonLabel={cms.registration.closedButtonLabel || 'Registration Closed'}
        />
      </section>

      {/* ====================================================
          4B. INTERACTIVE 4-STAGE DEPTH CAROUSEL ("HOW YOUR CLOUD JOURNEY WORKS")
          ==================================================== */}
      <section className="sbg-section sbg-section-divider">
        <CloudJourneyCarousel />
      </section>

      {/* ====================================================
          5. WORKSHOPS & EVENTS CATALOG + MODERN SESSION TIMELINE
          ==================================================== */}
      <section className="sbg-section sbg-section-divider">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          <div>
            <p className="sbg-section-label">Workshops &amp; Community Day</p>
            <h2 className="sbg-section-title" style={{ marginBottom: '6px' }}>
              Upcoming <span style={{ color: 'var(--accent)' }}>Sessions</span> &amp; Schedule
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0 }}>
              Select any campus session below to register and receive your scannable QR pass on WhatsApp.
            </p>
          </div>
          <Link href="/events" className="sbg-btn-outline">
            Full Events Directory →
          </Link>
        </div>

        {/* Dynamic Event Cards with Crisp 4:3 Real UoL Photography */}
        <div className="uol-events-grid" style={{ marginBottom: '48px' }}>
          {events.slice(0, 3).map((ev) => {
            const isEvClosed = !isGlobalRegOpen || ev.status === 'Registration Closed';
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
                      <span className="uol-pill uol-pill-amber">
                        {ev.registrationFee > 0 ? `Rs ${ev.registrationFee}` : 'Free Entry'}
                      </span>
                    </div>
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      loading="lazy"
                      style={{ objectPosition: getUolObjectPosition(ev.imageUrl) }}
                    />
                  </div>

                  <div style={{ padding: '20px 22px 14px' }}>
                    <h3 style={{ fontSize: '1.14rem', fontWeight: 800, color: '#fff', margin: '0 0 8px', lineHeight: 1.32 }}>
                      {ev.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)',
                        lineHeight: 1.64,
                        margin: '0 0 16px',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {ev.description}
                    </p>

                    <div style={{ display: 'grid', gap: '7px', fontSize: '0.8rem', color: 'var(--text-soft)', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: 'var(--accent)', display: 'inline-flex', flexShrink: 0 }}>
                          <IconMapPin size={15} />
                        </span>
                        <span>{ev.venue}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: 'var(--aws-orange)', display: 'inline-flex', flexShrink: 0 }}>
                          <IconClock size={15} />
                        </span>
                        <span>{ev.startTime} – {ev.endTime}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      <span>QR Seat Allocation</span>
                      <span style={{ color: '#fff', fontWeight: 700 }}>{ev.maxAttendees} Campus Seats</span>
                    </div>
                    <div className="uol-capacity-bar">
                      <div className="uol-capacity-fill" style={{ width: `${capPct}%` }} />
                    </div>
                  </div>
                </div>

                <div style={{ padding: '14px 22px 22px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="sbg-btn-register"
                    style={{ flex: 1 }}
                    onClick={() => openModal(ev.id)}
                  >
                    {cms.registration.openButtonLabel || 'Register Now'} →
                  </button>
                  {!isEvClosed && (
                    <Link href={`/register/${ev.id}`} className="sbg-btn-outline" style={{ padding: '9px 14px', fontSize: '0.82rem' }}>
                      Direct Form ↗
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Modern Conference Session Timeline */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: '0 0 2px' }}>
                Structured Workshop Run-of-Show
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                Keynotes, live VS Code smartboard labs, and certification panels at University of Layyah.
              </p>
            </div>
            <span className="uol-pill uol-pill-amber">
              {cms.agenda.length} Confirmed Sessions
            </span>
          </div>

          <AgendaTimeline items={cms.agenda} />
        </div>
      </section>

      {/* ====================================================
          6. CAMPUS NEWSROOM & ANNOUNCEMENTS
          ==================================================== */}
      {news.length > 0 && (
        <section className="sbg-section sbg-section-divider">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
            <div>
              <p className="sbg-section-label">Campus Newsroom</p>
              <h2 className="sbg-section-title" style={{ marginBottom: '4px' }}>
                Latest <span style={{ color: 'var(--aws-orange)' }}>Announcements</span> &amp; Updates
              </h2>
            </div>
            <span className="uol-pill uol-pill-violet">Live Chapter Feed</span>
          </div>

          <div className="uol-news-grid">
            {news.slice(0, 4).map((item) => (
              <article key={item.id} className="uol-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                  <span className="uol-pill uol-pill-teal">Chapter Update</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(item.publishDate).toLocaleDateString('en-PK', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 800, color: '#fff', marginBottom: '8px', lineHeight: 1.35 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)', lineHeight: 1.68, margin: 0 }}>
                  {item.content}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ====================================================
          7. CORE GUILD PHOTO SHOWCASE + SPEAKERS & TRACK LEADS
          ==================================================== */}
      <section className="sbg-section sbg-section-divider">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
          <div>
            <p className="sbg-section-label">Leadership &amp; Speakers</p>
            <h2 className="sbg-section-title" style={{ marginBottom: '6px' }}>
              Meet the <span style={{ color: 'var(--accent)' }}>Core Guild</span> &amp; Mentors
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: 0 }}>
              Student track leads, cloud builders, and visiting AWS speakers powering University of Layyah.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/team" className="sbg-btn-register">
              Full Guild Roster ({teamMembers.length}) →
            </Link>
            <Link href="/contact?topic=speaker" className="sbg-btn-outline">
              Propose a Talk
            </Link>
          </div>
        </div>

        {/* Authentic Core Guild Photo + Chapter Lead Spotlight */}
        <div className="uol-guild-banner">
          <div
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.1)',
              aspectRatio: '4 / 3',
              background: '#0d0d14',
            }}
          >
            <img
              src={UOL_PHOTOS.coreGuildTeam.url}
              alt={UOL_PHOTOS.coreGuildTeam.title}
              loading="lazy"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: UOL_PHOTOS.coreGuildTeam.objectPosition,
                display: 'block',
              }}
            />
          </div>

          <div>
            <span className="uol-pill uol-pill-amber" style={{ marginBottom: '12px' }}>
              Official Organizing Guild · University of Layyah
            </span>
            {leader ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  <MemberAvatar
                    name={leader.name}
                    imageUrl={leader.imageUrl}
                    accent={leader.bgColor || '#9b59f5'}
                    size={64}
                    rounded="16px"
                  />
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#fff', margin: 0 }}>
                      {leader.name}
                    </h3>
                    <div style={{ fontSize: '0.86rem', color: 'var(--accent)', fontWeight: 700 }}>
                      {leader.role}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.72, margin: '0 0 18px' }}>
                  {leader.bio}
                </p>
              </>
            ) : null}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/team" className="sbg-btn-outline" style={{ padding: '9px 18px', fontSize: '0.84rem' }}>
                Meet All {teamMembers.length} Guild Members →
              </Link>
              {leader?.linkedin && (
                <a href={leader.linkedin} target="_blank" rel="noopener noreferrer" className="adm-btn-ghost">
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Core Guild Member Cards with Sleek Builder Monogram Crests */}
        <div className="uol-guild-grid">
          {guildPreview.map((member) => (
            <div key={member.id} className="uol-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <MemberAvatar
                  name={member.name}
                  imageUrl={member.imageUrl}
                  accent={member.bgColor || '#9b59f5'}
                  size={58}
                  rounded="15px"
                />
                <div style={{ minWidth: 0 }}>
                  <span className="uol-pill uol-pill-violet" style={{ marginBottom: '5px' }}>
                    {member.category}
                  </span>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    {member.name}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--aws-orange)', fontWeight: 600, margin: '2px 0 0' }}>
                    {member.role}
                  </p>
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================
          8. ACADEMIC PATRONAGE + AWS ECOSYSTEM & COLLABORATORS
          ==================================================== */}
      <section className="sbg-section sbg-section-divider">
        {cms.sponsors.showChiefGuest && (
          <div
            className="uol-guild-banner"
            style={{
              marginBottom: '48px',
              borderColor: 'rgba(255, 153, 0, 0.34)',
              background:
                'linear-gradient(135deg, rgba(255, 153, 0, 0.09) 0%, rgba(17, 17, 24, 0.97) 65%)',
            }}
          >
            <div
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 153, 0, 0.35)',
                aspectRatio: '4 / 3',
                background: '#0d0d14',
              }}
            >
              <img
                src={chiefGuestImg}
                alt={cms.sponsors.chiefGuestName}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: getUolObjectPosition(chiefGuestImg),
                  display: 'block',
                }}
              />
            </div>

            <div>
              <span className="uol-pill uol-pill-amber" style={{ marginBottom: '12px' }}>
                <IconAward size={14} />
                Academic Patronage &amp; Guest of Honour
              </span>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#fff', margin: '0 0 4px' }}>
                {cms.sponsors.chiefGuestName}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--aws-orange)', fontWeight: 700, margin: '0 0 12px' }}>
                {cms.sponsors.chiefGuestRole} · {cms.sponsors.chiefGuestOrg}
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.72, margin: 0 }}>
                {cms.sponsors.chiefGuestBio}
              </p>
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <p className="sbg-section-label">Ecosystem &amp; Collaborators</p>
          <h2 className="sbg-section-title">
            Official Cloud Partner &amp; <span style={{ color: 'var(--accent)' }}>Campus Network</span>
          </h2>
        </div>

        <div
          style={{
            maxWidth: '680px',
            margin: '0 auto 32px',
            padding: '28px',
            borderRadius: '20px',
            background: 'linear-gradient(180deg, rgba(255, 153, 0, 0.08) 0%, rgba(17, 17, 24, 0.96) 100%)',
            border: '1px solid rgba(255, 153, 0, 0.32)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <AwsSmileLogo height={44} />
          </div>
          <span className="uol-pill uol-pill-amber" style={{ marginBottom: '8px' }}>
            {cms.sponsors.titleSponsorTier}
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: '6px 0 8px' }}>
            {cms.sponsors.titleSponsorName}
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)', lineHeight: 1.65, margin: '0 0 16px' }}>
            {cms.sponsors.titleSponsorDescription}
          </p>
          <a
            href={cms.sponsors.titleSponsorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sbg-btn-outline"
            style={{ padding: '9px 18px', fontSize: '0.83rem' }}
          >
            Visit builder.aws.com ↗
          </a>
        </div>

        {/* Clean Collaborator Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px',
            marginBottom: '40px',
          }}
        >
          {cms.sponsors.partners.map((p) => (
            <span
              key={p}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '999px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--text-soft)',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                }}
              />
              {p}
            </span>
          ))}
        </div>

        {/* Final Call to Action Banner */}
        <div className="uol-cta-banner">
          <div style={{ maxWidth: '620px' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>
              Ready to Build on AWS at University of Layyah?
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-soft)', margin: 0, lineHeight: 1.65 }}>
              Reserve your workshop seat in under 60 seconds, or partner with South Punjab&apos;s official university cloud builder community.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="sbg-btn-register sbg-btn-hero"
              onClick={() => openModal(featuredEvent.id)}
            >
              {cms.registration.openButtonLabel || 'Register Now'} →
            </button>
            <Link href="/contact?topic=sponsor" className="sbg-btn-outline">
              Partner / Sponsor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
