'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { PublicTeamMember } from '@/src/lib/public-cms';
import { UOL_PHOTOS, getUolObjectPosition } from '@/src/lib/uol-media';
import { MemberAvatar } from '../_components/UolVisuals';

export default function TeamPageClient({
  members,
  heroBg,
}: {
  members: PublicTeamMember[];
  heroBg: string;
}) {
  const [track, setTrack] = useState('All');

  const leader = members.find((m) => m.isLeader) || members[0];

  const tracks = useMemo(() => {
    const s = new Set<string>(['All']);
    members.forEach((m) => s.add(m.category || 'Cloud'));
    return Array.from(s);
  }, [members]);

  const filtered = useMemo(() => {
    if (track === 'All') return members;
    return members.filter((m) => m.category === track);
  }, [members, track]);

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Crisp Split Editorial Hero with Real Core Guild Photo */}
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div className="uol-eyebrow">Chapter Roster · University of Layyah</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              Speakers, Mentors &amp; <span style={{ color: 'var(--accent)' }}>Core Guild</span>
            </h1>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: '0 0 22px' }}>
              Meet the student builders, cloud track leads, operations coordinators, and visiting AWS speakers powering technical workshops at the University of Layyah.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/contact?topic=speaker" className="sbg-btn-register">
                Apply to Speak / Volunteer →
              </Link>
              <Link href="/events" className="sbg-btn-outline">
                View Chapter Events
              </Link>
            </div>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={heroBg}
              alt="AWS Student Builder Group Core Guild at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: getUolObjectPosition(heroBg) }}
            />
            <div className="uol-subhero-frame-cap">
              <span>Core Organizing Guild · UoL</span>
              <span className="uol-pill uol-pill-violet">{members.length} Active Builders</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sbg-section">
        {/* Featured Chapter Lead Card + Campus Podium Action Photo */}
        {leader && (
          <div className="uol-guild-banner" style={{ marginBottom: '36px' }}>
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
                src={UOL_PHOTOS.podiumKeynote.url}
                alt="Chapter Lead Keynote at University of Layyah Podium"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: UOL_PHOTOS.podiumKeynote.objectPosition,
                  display: 'block',
                }}
              />
            </div>

            <div>
              <span className="uol-pill uol-pill-amber" style={{ marginBottom: '12px' }}>
                Official Chapter Leadership
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                <MemberAvatar
                  name={leader.name}
                  imageUrl={leader.imageUrl}
                  accent={leader.bgColor || '#ff9900'}
                  size={68}
                  rounded="18px"
                />
                <div>
                  <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#111115', margin: 0 }}>
                    {leader.name}
                  </h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--accent)', fontWeight: 700, margin: '2px 0 0' }}>
                    {leader.role}
                  </p>
                </div>
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: '0 0 16px' }}>
                {leader.bio}
              </p>
              <div className="flex gap-2.5 flex-wrap">
                {leader.linkedin && (
                  <a href={leader.linkedin} target="_blank" rel="noopener noreferrer" className="adm-btn-ghost">
                    LinkedIn Profile ↗
                  </a>
                )}
                {leader.github && (
                  <a href={leader.github} target="_blank" rel="noopener noreferrer" className="adm-btn-ghost">
                    GitHub Portfolio ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Track Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '26px' }}>
          <div className="uol-filter-bar">
            {tracks.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrack(t)}
                className={`uol-filter-pill ${track === t ? 'active' : ''}`}
              >
                {t}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Showing {filtered.length} member{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Full Guild Grid */}
        <div className="uol-guild-grid" style={{ marginBottom: '48px' }}>
          {filtered.map((m) => (
            <div key={m.id} className="uol-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  <MemberAvatar
                    name={m.name}
                    imageUrl={m.imageUrl}
                    accent={m.bgColor || '#ff9900'}
                    size={64}
                    rounded="16px"
                  />
                  <div style={{ minWidth: 0 }}>
                    <span
                      className={m.isLeader ? 'uol-pill uol-pill-amber' : 'uol-pill uol-pill-violet'}
                      style={{ marginBottom: '5px' }}
                    >
                      {m.isLeader ? 'Chapter Lead' : m.category}
                    </span>
                    <h3 style={{ fontSize: '1.04rem', fontWeight: 800, color: '#111115', margin: 0 }}>
                      {m.name}
                    </h3>
                    <p style={{ fontSize: '0.79rem', color: 'var(--aws-orange)', fontWeight: 600, margin: '2px 0 0' }}>
                      {m.role}
                    </p>
                  </div>
                </div>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-soft)', lineHeight: 1.65, margin: 0 }}>
                  {m.bio}
                </p>
              </div>

              {(m.linkedin || m.github) && (
                <div style={{ display: 'flex', gap: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                  {m.linkedin && (
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'none', fontWeight: 700 }}>
                      LinkedIn ↗
                    </a>
                  )}
                  {m.github && (
                    <a href={m.github} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600 }}>
                      GitHub ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="uol-cta-banner">
          <div>
            <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#111115', margin: '0 0 4px' }}>
              Interested in Speaking or Volunteering With the Core Guild?
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)', margin: 0 }}>
              Industry cloud engineers, alumni, and UoL students are welcome to submit a speaker or volunteer application.
            </p>
          </div>
          <Link href="/contact?topic=speaker" className="sbg-btn-register">
            Apply to Speak / Volunteer →
          </Link>
        </div>
      </section>
    </div>
  );
}
