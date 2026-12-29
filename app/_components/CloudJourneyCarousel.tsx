'use client';

import React, { useCallback, useRef, useState } from 'react';
import { IconAward, IconCampus, IconCloudCpu, IconSparkles } from './UolVisuals';

interface JourneyStep {
  num: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  tags: string[];
  icon: React.ReactNode;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: '01',
    eyebrow: 'STEP 01 · START FROM ZERO',
    title: 'Campus Onboarding',
    description:
      'No prior cloud experience required. Join an introductory University of Layyah session, set up your AWS Builder ID, and understand how the cloud works in plain language.',
    accent: '#9b59f5',
    tags: ['AWS Builder ID', 'Zero Prerequisites', 'Urdu & English Guidance'],
    icon: <IconCampus size={22} />,
  },
  {
    num: '02',
    eyebrow: 'STEP 02 · LEARN BY DOING',
    title: 'Guided Campus Labs',
    description:
      'Deploy real Linux servers on Amazon EC2, store assets on Amazon S3, build serverless APIs with AWS Lambda, and write live AI prompts with Amazon Bedrock inside UoL smart halls.',
    accent: '#ff9900',
    tags: ['EC2 · S3 · Lambda', 'Amazon Bedrock AI', 'Live VS Code Smartboard'],
    icon: <IconCloudCpu size={22} />,
  },
  {
    num: '03',
    eyebrow: 'STEP 03 · BUILD REAL PROJECTS',
    title: 'Campus Buildathons & FYPs',
    description:
      'Collaborate with fellow computing students and Core Guild mentors to ship scalable Final Year Projects (FYPs) and solve real software challenges for Layyah & South Punjab businesses.',
    accent: '#2dd4bf',
    tags: ['Cloud-Backed FYPs', '24h Buildathons', 'Local Business Solutions'],
    icon: <IconSparkles size={22} />,
  },
  {
    num: '04',
    eyebrow: 'STEP 04 · CERTIFY & LAUNCH',
    title: 'AWS Vouchers & Career Readiness',
    description:
      'Prepare with chapter study cohorts, claim official 50% AWS Certification exam voucher grants, showcase your cloud portfolio at Community Day, and connect with industry engineers.',
    accent: '#c084fc',
    tags: ['50% Exam Vouchers', 'CLF-C02 & SAA-C03', 'Community Day Showcase'],
    icon: <IconAward size={22} />,
  },
];

export default function CloudJourneyCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const total = JOURNEY_STEPS.length;

  const navigateTo = useCallback(
    (targetIdx: number, dir?: 'next' | 'prev') => {
      const normalized = ((targetIdx % total) + total) % total;
      if (normalized === activeIdx) return;
      const computedDir =
        dir || (normalized > activeIdx ? 'next' : 'prev');
      setDirection(computedDir);
      setActiveIdx(normalized);
    },
    [activeIdx, total]
  );

  const goNext = useCallback(() => {
    navigateTo(activeIdx + 1, 'next');
  }, [activeIdx, navigateTo]);

  const goPrev = useCallback(() => {
    navigateTo(activeIdx - 1, 'prev');
  }, [activeIdx, navigateTo]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    // Dampened elastic drag preview
    setDragOffset(Math.max(-90, Math.min(90, dx * 0.45)));
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    const finalOffset = dragOffset;
    touchStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);
    if (finalOffset < -20) {
      goNext();
    } else if (finalOffset > 20) {
      goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const nextDeckIdx = (activeIdx + 1) % total;
  const activeStep = JOURNEY_STEPS[activeIdx];
  const nextStep = JOURNEY_STEPS[nextDeckIdx];

  const getSlideStateClass = (idx: number) => {
    if (idx === activeIdx) return 'is-active';
    const prevIdx = (activeIdx - 1 + total) % total;
    const nextIdx = (activeIdx + 1) % total;
    if (idx === prevIdx) return 'is-prev';
    if (idx === nextIdx) return 'is-next';
    return direction === 'next' ? 'is-hidden-right' : 'is-hidden-left';
  };

  return (
    <div
      className="uol-journey-wrap"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="How Your Cloud Journey Works"
    >
      {/* Header + Controls Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '16px',
          marginBottom: '26px',
        }}
      >
        <div style={{ maxWidth: '660px' }}>
          <p className="sbg-section-label">STEP-BY-STEP PROGRESSION</p>
          <h2 className="sbg-section-title" style={{ marginBottom: '8px' }}>
            How Your <span style={{ color: 'var(--accent)' }}>Cloud Journey</span> Works
          </h2>
          <p style={{ fontSize: '0.93rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.68 }}>
            A clear four-stage roadmap taking you from your first day in the chapter to building production software and earning certifications.
          </p>
        </div>

        {/* Clickable Step Indicators + Prev / Next Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div className="uol-journey-pills" role="tablist" aria-label="Journey steps">
            {JOURNEY_STEPS.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                aria-label={`Go to Step ${s.num}: ${s.title}`}
                onClick={() => navigateTo(idx, idx > activeIdx ? 'next' : 'prev')}
                className={`uol-journey-step-btn ${idx === activeIdx ? 'active' : ''}`}
              >
                {s.num}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous journey step"
              className="uol-deck-nav-btn"
            >
              ←
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next journey step"
              className="uol-deck-nav-btn primary"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Persistent Single-Grid-Cell Fluid Carousel Stage (Zero Height Jump / 60fps Easing) */}
      <div
        className="uol-deck-stage"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Ambient Stack Depth Preview Behind Active Slide */}
        <div className="uol-deck-card depth-2" aria-hidden="true" />
        <div
          className="uol-deck-card depth-1"
          aria-hidden="true"
          onClick={goNext}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                color: nextStep.accent,
                letterSpacing: '0.1em',
                transition: 'color 0.45s ease-in-out',
              }}
            >
              {nextStep.eyebrow}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Up Next: {nextStep.title} →
            </span>
          </div>
        </div>

        {/* All 4 Slides Mounted Persistently for Butter-Smooth Crossfade + Glide */}
        <div className="uol-deck-track">
          {JOURNEY_STEPS.map((step, idx) => {
            const stateClass = getSlideStateClass(idx);
            const isActive = idx === activeIdx;
            const nextForThis = JOURNEY_STEPS[(idx + 1) % total];

            return (
              <article
                key={step.num}
                aria-hidden={!isActive}
                className={`uol-deck-card uol-deck-slide ${stateClass}`}
                style={{
                  borderColor: `${step.accent}66`,
                  ...(isActive && isDragging
                    ? {
                        transform: `translate3d(${dragOffset}px, 0, 0) scale(0.995)`,
                        transition: 'none',
                      }
                    : undefined),
                }}
              >
                {/* Smooth Animated Top Progress Hairline */}
                <div className="uol-deck-progress-bar" aria-hidden="true">
                  <div
                    className="uol-deck-progress-fill"
                    style={{
                      width: `${((activeIdx + 1) / total) * 100}%`,
                      background: activeStep.accent,
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '18px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '13px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: `${step.accent}1f`,
                        border: `1px solid ${step.accent}55`,
                        color: step.accent,
                        flexShrink: 0,
                      }}
                    >
                      {step.icon}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 800,
                          letterSpacing: '0.1em',
                          color: step.accent,
                          textTransform: 'uppercase',
                        }}
                      >
                        {step.eyebrow}
                      </div>
                      <h3
                        style={{
                          fontSize: 'clamp(1.3rem, 2.6vw, 1.65rem)',
                          fontWeight: 900,
                          color: '#fff',
                          margin: '2px 0 0',
                          lineHeight: 1.2,
                        }}
                      >
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      padding: '5px 12px',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                    }}
                  >
                    {step.num} / 0{total}
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '0.96rem',
                    color: 'var(--text-soft)',
                    lineHeight: 1.76,
                    margin: '0 0 20px',
                    maxWidth: '760px',
                  }}
                >
                  {step.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingTop: '16px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          padding: '5px 12px',
                          borderRadius: '999px',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          color: 'var(--text-soft)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    tabIndex={isActive ? 0 : -1}
                    className="uol-deck-next-inline"
                    style={{ color: step.accent }}
                  >
                    <span>Next Stage ({nextForThis.num})</span>
                    <span className="uol-deck-next-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
