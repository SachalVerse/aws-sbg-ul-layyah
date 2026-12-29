'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { UOL_PHOTOS } from '@/src/lib/uol-media';

type PersonaKey = 'students' | 'businesses' | 'faculty';

interface PersonaData {
  key: PersonaKey;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  checklist: string[];
  ctaLabel: string;
  ctaMode: 'modal' | 'link';
  ctaHref?: string;
  secondaryLabel: string;
  secondaryHref: string;
  accent: string;
  photo: {
    url: string;
    caption: string;
    objectPosition: string;
  };
}

const PERSONAS: PersonaData[] = [
  {
    key: 'students',
    tabLabel: 'Students & Beginners',
    eyebrow: 'FOR STUDENTS & BEGINNERS',
    title: 'Turn Classroom Theory Into Job-Ready Cloud Skills',
    description:
      'Whether you are in your 1st semester or working on your Final Year Project (FYP) at University of Layyah, we guide you step-by-step from basic web hosting to professional cloud architecture and AWS Certifications.',
    checklist: [
      'Beginner-friendly workshops in Urdu & English',
      'Verified Digital QR Event Passes & Hands-On Smart-Room Labs',
      'AWS Certification study groups & 50% exam voucher support',
    ],
    ctaLabel: 'Reserve Workshop Pass →',
    ctaMode: 'modal',
    secondaryLabel: 'Explore Learning Tracks →',
    secondaryHref: '/learning-hub',
    accent: '#ff9900',
    photo: {
      url: UOL_PHOTOS.cohortBanner.url,
      caption: '40+ UoL Student Builders · Amazon Bedrock Workshop',
      objectPosition: UOL_PHOTOS.cohortBanner.objectPosition,
    },
  },
  {
    key: 'businesses',
    tabLabel: 'Local Businesses',
    eyebrow: 'FOR NEW & LOCAL BUSINESSES',
    title: 'Modernize Your Business Without Expensive Hardware',
    description:
      'No confusing tech jargon. Whether you run an agri-tech enterprise, retail store, clinic, educational institute, or startup in Layyah and South Punjab, discover how AWS lowers IT costs and automates daily operations.',
    checklist: [
      'Pay-as-you-go AWS cloud hosting for POS, web & mobile platforms',
      'Practical AI automation for billing, inventory & WhatsApp support',
      'Recruit and co-build with trained University of Layyah cloud engineers',
    ],
    ctaLabel: 'Partner With UoL Chapter →',
    ctaMode: 'link',
    ctaHref: '/contact?topic=sponsor',
    secondaryLabel: 'Why Cloud & AWS Matters →',
    secondaryHref: '/why-aws',
    accent: '#ff9900',
    photo: {
      url: UOL_PHOTOS.podiumKeynote.url,
      caption: 'Community & Regional Tech Ecosystem · University of Layyah',
      objectPosition: UOL_PHOTOS.podiumKeynote.objectPosition,
    },
  },
  {
    key: 'faculty',
    tabLabel: 'Faculty & Researchers',
    eyebrow: 'FOR FACULTY & RESEARCHERS',
    title: 'Bridge Academic Curricula With Global AWS Cloud Labs',
    description:
      'Collaborating with the Faculty of Computing & Engineering at University of Layyah to bring cloud sandboxes, visiting AWS industry speakers, and globally recognized certifications directly into academic programs.',
    checklist: [
      'Industry-linked cloud & Generative AI Final Year Projects (FYPs)',
      'Visiting AWS guest speaker workshops & HEC Smart Hall sessions',
      'Academic patronage, research compute guidance & curriculum alignment',
    ],
    ctaLabel: 'Collaborate With Chapter Leadership →',
    ctaMode: 'link',
    ctaHref: '/contact?topic=speaker',
    secondaryLabel: 'Read UoL Infrastructure Guide →',
    secondaryHref: '/about',
    accent: '#d97706',
    photo: {
      url: UOL_PHOTOS.facultyPatronage.url,
      caption: 'Faculty of Computing & Engineering Patronage · UoL',
      objectPosition: UOL_PHOTOS.facultyPatronage.objectPosition,
    },
  },
];

export default function AudiencePathwaysTabs({
  onOpenRegister,
  isRegistrationOpen = true,
  closedButtonLabel = 'Registration Closed',
}: {
  onOpenRegister: () => void;
  isRegistrationOpen?: boolean;
  closedButtonLabel?: string;
}) {
  const [selected, setSelected] = useState<PersonaKey>('students');
  const active = PERSONAS.find((p) => p.key === selected) || PERSONAS[0];

  return (
    <div>
      {/* Header + Segmented Pill Switcher */}
      <div style={{ marginBottom: '24px' }}>
        <p className="sbg-section-label">TAILORED COMMUNITY PATHWAYS</p>
        <h2 className="sbg-section-title" style={{ marginBottom: '8px' }}>
          Built for Every Role at{' '}
          <span style={{ color: 'var(--accent)' }}>University of Layyah</span> &amp;{' '}
          <span style={{ color: 'var(--aws-orange)' }}>Beyond</span>
        </h2>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', margin: '0 0 20px', maxWidth: '680px' }}>
          Select your role below to see how the AWS Student Builder Group supports your goals — without scrolling through unrelated tracks.
        </p>

        {/* Horizontal Segmented 3-Tab Pill Control */}
        <div
          className="uol-segmented-tabs"
          role="tablist"
          aria-label="Select your audience pathway"
        >
          {PERSONAS.map((p) => {
            const isActive = p.key === selected;
            return (
              <button
                key={p.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(p.key)}
                className={`uol-segmented-tab ${isActive ? 'active' : ''}`}
              >
                {p.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Persona Card (Smooth Fade + Subtle Slide-Up Transition) */}
      <div
        key={active.key}
        role="tabpanel"
        className="uol-persona-panel"
        style={{
          borderColor: `${active.accent}55`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '18px' }}>
          <div>
            <div
              style={{
                fontSize: '0.73rem',
                fontWeight: 800,
                letterSpacing: '0.11em',
                textTransform: 'uppercase',
                color: active.accent,
                marginBottom: '8px',
              }}
            >
              {active.eyebrow}
            </div>

            <h3
              style={{
                fontSize: 'clamp(1.35rem, 2.8vw, 1.8rem)',
                fontWeight: 900,
                color: '#111115',
                lineHeight: 1.2,
                margin: '0 0 12px',
              }}
            >
              {active.title}
            </h3>

            <p
              style={{
                fontSize: '0.94rem',
                color: 'var(--text-soft)',
                lineHeight: 1.74,
                margin: '0 0 18px',
              }}
            >
              {active.description}
            </p>

            {/* Green-Checkmark Value List */}
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'grid',
                gap: '10px',
              }}
            >
              {active.checklist.map((item) => (
                <li
                  key={item}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    fontSize: '0.88rem',
                    color: '#111115',
                    fontWeight: 500,
                    lineHeight: 1.55,
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: 'rgba(22, 163, 74, 0.14)',
                      border: '1px solid rgba(22, 163, 74, 0.4)',
                      color: '#15803d',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 900,
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', paddingTop: '6px' }}>
            {active.ctaMode === 'modal' ? (
              <button
                type="button"
                className="sbg-btn-register sbg-btn-hero"
                onClick={onOpenRegister}
              >
                {active.ctaLabel}
              </button>
            ) : (
              <Link href={active.ctaHref || '/contact'} className="sbg-btn-register sbg-btn-hero">
                {active.ctaLabel}
              </Link>
            )}
            <Link href={active.secondaryHref} className="sbg-btn-outline">
              {active.secondaryLabel}
            </Link>
          </div>
        </div>

        {/* Matching Authentic Campus Visual */}
        <div
          style={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid rgba(17, 17, 21, 0.12)',
            background: '#f8f9fb',
          }}
        >
          <div style={{ aspectRatio: '4 / 3', width: '100%', overflow: 'hidden' }}>
            <img
              src={active.photo.url}
              alt={active.photo.caption}
              loading="lazy"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: active.photo.objectPosition,
                display: 'block',
              }}
            />
          </div>
          <div
            style={{
              padding: '11px 15px',
              background: '#f8f9fb',
              borderTop: '1px solid rgba(17, 17, 21, 0.08)',
              fontSize: '0.76rem',
              color: '#3f3f46',
              fontWeight: 600,
            }}
          >
            {active.photo.caption}
          </div>
        </div>
      </div>
    </div>
  );
}
