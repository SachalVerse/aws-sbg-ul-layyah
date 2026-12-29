import React from 'react';
import Link from 'next/link';
import { getPublicSiteData } from '@/src/lib/public-cms';
import {
  UOL_PHOTOS,
  getUolObjectPosition,
  resolveUolImage,
} from '@/src/lib/uol-media';
import CloudJourneyCarousel from '../_components/CloudJourneyCarousel';
import RegisterTriggerButton from '../_components/RegisterTriggerButton';
import { IconAward, IconMapPin } from '../_components/UolVisuals';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const { imageOverrides, cms, voucherStats, teamMembers, events } = await getPublicSiteData();

  const bannerImg = resolveUolImage(
    imageOverrides['About|Campus Infrastructure Banner'],
    UOL_PHOTOS.cohortBanner.url
  );
  const labImg = resolveUolImage(
    imageOverrides['About|Cloud Lab Showcase Photo'],
    UOL_PHOTOS.podiumKeynote.url
  );
  const smartboardImg = resolveUolImage(
    imageOverrides['About|Workshop Collaboration Photo'],
    UOL_PHOTOS.liveCodingSmartboard.url
  );
  const patronageImg = resolveUolImage(
    cms.sponsors.chiefGuestImage,
    UOL_PHOTOS.facultyPatronage.url
  );

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Crisp Split Editorial Hero */}
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div className="uol-eyebrow">About the Chapter · University of Layyah</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              University of Layyah Infrastructure,{' '}
              <span style={{ color: 'var(--accent)' }}>AWS Cloud Targets</span> &amp;{' '}
              <span style={{ color: 'var(--aws-orange)' }}>Regional Impact</span>
            </h1>
            <p
              style={{
                fontSize: '0.98rem',
                color: 'var(--text-soft)',
                lineHeight: 1.75,
                margin: '0 0 22px',
              }}
            >
              Organized with the <strong>Faculty of Computing &amp; Engineering at the University of Layyah</strong>, our student-led AWS chapter empowers undergraduates, researchers, and South Punjab businesses with production cloud engineering and Amazon Bedrock AI skills.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/events" className="sbg-btn-register">
                Upcoming Workshops →
              </Link>
              <Link href="/learning-hub" className="sbg-btn-outline">
                Study Tracks &amp; Vouchers
              </Link>
            </div>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={bannerImg}
              alt="AWS Student Builder Group Cohort at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: getUolObjectPosition(bannerImg) }}
            />
            <div className="uol-subhero-frame-cap">
              <span>Faculty of Computing &amp; Engineering · UoL</span>
              <span className="uol-pill uol-pill-amber">Official Cohort</span>
            </div>
          </div>
        </div>
      </section>

      {/* Deep-Dive Infrastructure & Live Campus Smart-Room */}
      <section className="sbg-section">
        <div className="sbg-about-split" style={{ marginBottom: '52px', alignItems: 'center' }}>
          <div>
            <p className="sbg-section-label">Campus Foundation</p>
            <h2 className="sbg-section-title">
              University of Layyah <span style={{ color: 'var(--accent)' }}>Computing Ecosystem</span>
            </h2>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-soft)', lineHeight: 1.8, marginBottom: '14px' }}>
              The <strong>University of Layyah</strong> serves as a vital higher-education and technology anchor for the Thal and South Punjab region. Within its Faculty of Computing &amp; Engineering, students train across Computer Science, Information Technology, Software Engineering, and Artificial Intelligence.
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: '22px' }}>
              The <strong>AWS Student Builder Group</strong> transforms HEC Smart Seminar Halls and computing labs into active cloud sandboxes — enabling students to deploy real workloads on Amazon EC2 &amp; S3, build serverless APIs with AWS Lambda, and write live Generative AI applications in VS Code with Amazon Bedrock.
            </p>

            <div className="uol-mini-stats-3">
              <div className="uol-card" style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--accent)' }}>
                  {Math.max(events.length, 3)}+
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Campus Labs &amp; Summits</div>
              </div>
              <div className="uol-card" style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--aws-orange)' }}>
                  {Math.max(teamMembers.length, 10)}+
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Core Guild &amp; Speakers</div>
              </div>
              <div className="uol-card" style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#2dd4bf' }}>
                  {Math.max(voucherStats.total, 10)}+
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Exam Voucher Grants</div>
              </div>
            </div>
          </div>

          {/* Matched Aspect Ratio Showcase: 4:3 Podium + 3:4 Live Smartboard */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '14px', alignItems: 'stretch' }}>
            <div className="uol-bento-card">
              <div className="uol-bento-media ratio-4-3" style={{ flex: 1 }}>
                <img
                  src={labImg}
                  alt="University of Layyah HEC Smart Seminar Podium"
                  style={{ objectPosition: getUolObjectPosition(labImg) }}
                />
              </div>
              <div className="uol-bento-meta" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                  UoL Podium &amp; Smart Hall
                </div>
              </div>
            </div>

            <div className="uol-bento-card">
              <div className="uol-bento-media ratio-3-4">
                <img
                  src={smartboardImg}
                  alt="Live Amazon Bedrock Coding on Smartboard"
                  style={{ objectPosition: getUolObjectPosition(smartboardImg) }}
                />
              </div>
              <div className="uol-bento-meta" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                  Live VS Code AI Lab
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Patronage Spotlight */}
        {cms.sponsors.showChiefGuest && (
          <div
            className="uol-guild-banner"
            style={{
              marginBottom: '52px',
              borderColor: 'rgba(255, 153, 0, 0.34)',
              background:
                'linear-gradient(135deg, rgba(255, 153, 0, 0.08) 0%, rgba(17, 17, 24, 0.97) 65%)',
            }}
          >
            <div
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 153, 0, 0.32)',
                aspectRatio: '4 / 3',
                background: '#0d0d14',
              }}
            >
              <img
                src={patronageImg}
                alt={cms.sponsors.chiefGuestName}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: getUolObjectPosition(patronageImg),
                  display: 'block',
                }}
              />
            </div>
            <div>
              <span className="uol-pill uol-pill-amber" style={{ marginBottom: '12px' }}>
                <IconAward size={14} />
                Academic Leadership &amp; Patronage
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

        {/* Plain-Language Guide for Local Businesses & Startups */}
        <div style={{ marginBottom: '52px' }}>
          <p className="sbg-section-label">Clarity for Regional Enterprises</p>
          <h2 className="sbg-section-title">
            What Happens Here — <span style={{ color: 'var(--aws-orange)' }}>For New &amp; Local Businesses</span>
          </h2>
          <p className="sbg-section-sub" style={{ maxWidth: '780px' }}>
            No confusing cloud jargon. Here is how our University of Layyah chapter benefits local businesses, agricultural enterprises, clinics, educational institutes, and emerging startups:
          </p>

          <div className="sbg-infra-grid">
            <div className="uol-card">
              <span className="uol-pill uol-pill-violet" style={{ marginBottom: '12px' }}>01 · Talent Pipeline</span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                Hire Job-Ready Local Engineers
              </h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-soft)', lineHeight: 1.72, margin: 0 }}>
                Meet and recruit top University of Layyah developers trained in secure cloud deployment, databases, automation, and web/mobile platforms — right in your own city.
              </p>
            </div>

            <div className="uol-card">
              <span className="uol-pill uol-pill-amber" style={{ marginBottom: '12px' }}>02 · Cost-Smart Cloud</span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                Modernize Without Expensive Hardware
              </h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-soft)', lineHeight: 1.72, margin: 0 }}>
                Learn how AWS pay-as-you-go cloud hosting replaces costly office servers for POS billing, inventory tracking, e-commerce stores, and customer WhatsApp automation.
              </p>
            </div>

            <div className="uol-card">
              <span className="uol-pill uol-pill-teal" style={{ marginBottom: '12px' }}>03 · Co-Build Projects</span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                Sponsor Real Final-Year Solutions
              </h3>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-soft)', lineHeight: 1.72, margin: 0 }}>
                Partner with our chapter to propose real business challenges for campus buildathons and final-year student engineering teams mentored by AWS practitioners.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive 4-Stage Depth Carousel Roadmap */}
        <CloudJourneyCarousel />

        <div style={{ marginTop: '44px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          <RegisterTriggerButton className="sbg-btn-register sbg-btn-hero">
            {cms.registration.openButtonLabel || 'Register Now'} →
          </RegisterTriggerButton>
          <Link href="/why-aws" className="sbg-btn-outline">
            Why Cloud &amp; AWS Matters →
          </Link>
          <Link href="/contact" className="sbg-btn-outline">
            Partner With UoL Chapter
          </Link>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <IconMapPin size={15} />
            {cms.contact.venue}
          </span>
        </div>
      </section>
    </div>
  );
}
