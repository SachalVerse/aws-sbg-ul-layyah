import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getPublicSiteData } from '@/src/lib/public-cms';
import { UOL_PHOTOS } from '@/src/lib/uol-media';
import { AwsSmileLogo } from '../_components/BrandIcons';
import RegisterTriggerButton from '../_components/RegisterTriggerButton';
import { IconCampus, IconCloudCpu, IconSparkles } from '../_components/UolVisuals';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Why Amazon Web Services (AWS) Matters Today — AWS SCD University of Layyah',
  description:
    'Discover how Amazon Web Services (AWS) powers modern banking, AI, agriculture, and healthcare — and how University of Layyah students build practical cloud solutions for South Punjab.',
};

export default async function WhyAwsPage() {
  const { featuredEvent, cms } = await getPublicSiteData();

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Link
                href="/"
                className="sbg-btn-outline"
                style={{ padding: '7px 15px', fontSize: '0.8rem', borderRadius: '999px' }}
              >
                ← Back to Home
              </Link>
            </div>

            <div className="uol-eyebrow uol-eyebrow-orange">WHY CLOUD &amp; AWS</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              Why <span style={{ color: 'var(--aws-orange)' }}>Amazon Web Services (AWS)</span>{' '}
              Matters Today
            </h1>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-soft)', lineHeight: 1.76, margin: 0 }}>
              Understanding the world&apos;s leading cloud platform in clear, plain language — and how the University of Layyah chapter turns global cloud technology into local career and business growth.
            </p>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={UOL_PHOTOS.cohortBanner.url}
              alt="AWS Student Builder Group Cohort at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: UOL_PHOTOS.cohortBanner.objectPosition }}
            />
            <div className="uol-subhero-frame-cap">
              <span>AWS Student Builder Group — UoL</span>
              <span className="uol-pill uol-pill-amber">South Punjab Hub</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sbg-section">
        {/* Core Narrative Card with Signature AWS Orange Top & Right Accent */}
        <article
          className="uol-why-aws-full-card"
          style={{
            padding: 'clamp(24px, 4vw, 38px)',
            borderRadius: '20px',
            background: 'linear-gradient(160deg, rgba(22, 22, 34, 0.96) 0%, rgba(14, 14, 22, 0.98) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderTop: '3px solid var(--aws-orange)',
            borderRight: '3px solid var(--aws-orange)',
            boxShadow: '0 24px 56px rgba(0, 0, 0, 0.5)',
            marginBottom: '44px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <AwsSmileLogo height={36} />
            <span className="uol-pill uol-pill-amber">Global Cloud Standard · Plain-Language Guide</span>
          </div>

          <p
            style={{
              fontSize: '1.04rem',
              color: '#f2f2f8',
              lineHeight: 1.85,
              margin: '0 0 20px',
            }}
          >
            <strong>Amazon Web Services (AWS)</strong>{' '}is the world&apos;s leading cloud platform, trusted by millions of organizations — from modern digital banks, healthcare networks, and agricultural supply chains to the fastest-growing Artificial Intelligence startups. Instead of buying and maintaining expensive physical servers in an office, teams use AWS to launch secure websites, mobile app backends, databases, and Generative AI systems in minutes, paying only for the exact resources they use.
          </p>

          <p
            style={{
              fontSize: '1.01rem',
              color: 'var(--text-soft)',
              lineHeight: 1.85,
              margin: 0,
            }}
          >
            At the <strong>University of Layyah</strong>, our official <strong>AWS Student Builder Group</strong> brings this exact global infrastructure directly into the Faculty of Computing &amp; Engineering. Through guided workshops in Urdu and English, live Amazon Bedrock AI coding sessions in HEC Smart Rooms, and 50% certification exam voucher support, we empower South Punjab students to compete for global engineering careers while helping local businesses modernize securely and affordably.
          </p>
        </article>

        {/* 3 Real-World Impact Pillars + Builder Terminal */}
        <div className="sbg-about-split" style={{ marginBottom: '44px', alignItems: 'center' }}>
          <div style={{ display: 'grid', gap: '14px' }}>
            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box orange">
                <IconCloudCpu size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
                  Global Career Demand for UoL Graduates
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.68, margin: 0 }}>
                  Cloud Architecture, DevOps, and Generative AI on Amazon Bedrock rank among the highest-demand engineering skills across Pakistan and remote global teams.
                </p>
              </div>
            </div>

            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box teal">
                <IconSparkles size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
                  Zero Upfront Hardware for Local Businesses
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.68, margin: 0 }}>
                  Layyah retailers, clinics, schools, and agri-businesses can run reliable billing, inventory, and WhatsApp AI assistants without purchasing costly server hardware.
                </p>
              </div>
            </div>

            <div className="uol-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div className="uol-icon-box">
                <IconCampus size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
                  Hands-On Practice Inside University of Layyah
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.68, margin: 0 }}>
                  Every concept is taught through practical terminal &amp; VS Code labs inside UoL smart halls — never passive slide decks alone.
                </p>
              </div>
            </div>
          </div>

          {/* Live Smartboard Coding Photo + Terminal */}
          <div style={{ display: 'grid', gap: '16px' }}>
            <div className="uol-terminal">
              <div className="uol-terminal-bar">
                <div className="uol-terminal-dots">
                  <span style={{ background: '#f87171' }} />
                  <span style={{ background: '#fbbf24' }} />
                  <span style={{ background: '#22c55e' }} />
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  aws-sbg@uol-layyah:~/why-aws
                </span>
              </div>
              <div className="uol-terminal-body">
                <div style={{ color: '#c49bff', fontWeight: 700 }}>
                  $ aws sbg list-impact --region &quot;south-punjab-layyah&quot;
                </div>
                <div style={{ marginTop: '8px', color: '#e2e8f0' }}>
                  • <strong style={{ color: '#ff9900' }}>Compute &amp; Storage:</strong> Amazon EC2, S3, Lambda &amp; CloudFront
                </div>
                <div style={{ marginTop: '6px', color: '#e2e8f0' }}>
                  • <strong style={{ color: '#2dd4bf' }}>Generative AI:</strong> Amazon Bedrock Foundation Models &amp; RAG
                </div>
                <div style={{ marginTop: '6px', color: '#e2e8f0' }}>
                  • <strong style={{ color: '#c9a3ff' }}>Certifications:</strong> 50% Exam Voucher Pool for Active Builders
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation & Registration CTA */}
        <div className="uol-cta-banner">
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff', margin: '0 0 4px' }}>
              Ready to Start Your Cloud Journey at University of Layyah?
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-soft)', margin: 0 }}>
              Reserve your seat for <strong>{featuredEvent.title}</strong> or return to explore the chapter homepage.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <RegisterTriggerButton
              eventId={featuredEvent.id}
              className="sbg-btn-register sbg-btn-hero"
            >
              {cms.registration.openButtonLabel || 'Register Now'} →
            </RegisterTriggerButton>
            <Link href="/" className="sbg-btn-outline">
              ← Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
