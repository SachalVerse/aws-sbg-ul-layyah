import React from 'react';
import type { AgendaItem } from '@/src/lib/public-cms';
import { hasValidMemberPhoto } from '@/src/lib/uol-media';

export function IconCalendar({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function IconMapPin({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function IconClock({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

export function IconUsers({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function IconAward({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

export function IconTicket({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </svg>
  );
}

export function IconCloudCpu({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

export function IconCampus({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
    </svg>
  );
}

export function IconSparkles({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
    </svg>
  );
}

export function IconMail({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function IconMessage({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

function computeInitials(name: string): string {
  const cleaned = name
    .replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Prof\.)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Renders a real uploaded headshot if available, or a sleek dark-glass
 * AWS Builder Monogram Crest (eliminating blank/stick-figure placeholder PNGs).
 */
export function MemberAvatar({
  name,
  imageUrl,
  accent = '#9b59f5',
  size = 76,
  rounded = '20px',
}: {
  name: string;
  imageUrl?: string | null;
  accent?: string;
  size?: number;
  rounded?: string;
}) {
  const initials = computeInitials(name);
  const validPhoto = hasValidMemberPhoto(imageUrl);

  if (validPhoto && imageUrl) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: rounded,
          overflow: 'hidden',
          flexShrink: 0,
          border: `2px solid ${accent}66`,
          background: '#14141f',
          boxShadow: `0 10px 28px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255,255,255,0.05)`,
        }}
      >
        <img
          src={imageUrl}
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: rounded,
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: `1.5px solid ${accent}55`,
        background: `radial-gradient(circle at 30% 22%, ${accent}38 0%, rgba(20, 20, 32, 0.96) 68%)`,
        boxShadow: `0 10px 26px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.12)`,
      }}
    >
      {/* Subtle architectural grid lines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          position: 'relative',
          zIndex: 1,
          fontSize: `${Math.round(size * 0.34)}px`,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#ffffff',
          textShadow: `0 2px 14px ${accent}`,
        }}
      >
        {initials}
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: '6px',
          right: '6px',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: accent,
          boxShadow: `0 0 8px ${accent}`,
        }}
      />
    </div>
  );
}

const BADGE_STYLE: Record<string, { bg: string; border: string; text: string }> = {
  Keynote: {
    bg: 'rgba(255, 153, 0, 0.12)',
    border: 'rgba(255, 153, 0, 0.32)',
    text: '#ffb340',
  },
  'Hands-On Lab': {
    bg: 'rgba(155, 89, 245, 0.14)',
    border: 'rgba(155, 89, 245, 0.36)',
    text: '#d4b3ff',
  },
  Workshop: {
    bg: 'rgba(20, 184, 166, 0.13)',
    border: 'rgba(20, 184, 166, 0.34)',
    text: '#5eead4',
  },
  Panel: {
    bg: 'rgba(56, 189, 248, 0.13)',
    border: 'rgba(56, 189, 248, 0.34)',
    text: '#7dd3fc',
  },
  Networking: {
    bg: 'rgba(255, 255, 255, 0.06)',
    border: 'rgba(255, 255, 255, 0.15)',
    text: '#d8d8e8',
  },
  Break: {
    bg: 'rgba(255, 255, 255, 0.05)',
    border: 'rgba(255, 255, 255, 0.12)',
    text: '#b4b4cc',
  },
};

/**
 * Modern Developer Conference Session Timeline — replaces spreadsheet-style tables.
 */
export function AgendaTimeline({ items }: { items: AgendaItem[] }) {
  return (
    <div className="uol-timeline-list">
      {items.map((item, idx) => {
        const tone = BADGE_STYLE[item.badge] || BADGE_STYLE.Workshop;
        return (
          <div key={item.id || idx} className="uol-timeline-row">
            <div className="uol-timeline-time">
              <span className="uol-timeline-index">0{idx + 1}</span>
              <span>{item.time}</span>
            </div>

            <div className="uol-timeline-main">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    background: tone.bg,
                    border: `1px solid ${tone.border}`,
                    color: tone.text,
                  }}
                >
                  {item.badge}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <IconMapPin size={13} />
                  {item.track}
                </span>
              </div>
              <h4 style={{ fontSize: '1.02rem', fontWeight: 750, color: '#fff', margin: '0 0 4px', lineHeight: 1.35 }}>
                {item.title}
              </h4>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                {item.speaker}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
