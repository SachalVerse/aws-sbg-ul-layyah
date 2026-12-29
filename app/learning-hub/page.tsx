import React from 'react';
import Link from 'next/link';
import { getPublicSiteData } from '@/src/lib/public-cms';
import {
  UOL_PHOTOS,
  getUolObjectPosition,
  resolveUolImage,
} from '@/src/lib/uol-media';
import RegisterTriggerButton from '../_components/RegisterTriggerButton';
import { IconTicket } from '../_components/UolVisuals';

export const dynamic = 'force-dynamic';

export default async function LearningHubPage() {
  const { voucherStats, imageOverrides, featuredEvent, cms } = await getPublicSiteData();

  const heroBg = resolveUolImage(
    imageOverrides['Learning Hub|Hero background'],
    UOL_PHOTOS.podiumKeynote.url
  );
  const codingImg = resolveUolImage(
    imageOverrides['Learning Hub|Hands-on Coding Banner'],
    UOL_PHOTOS.liveCodingSmartboard.url
  );

  const tracks = [
    {
      level: 'Track 01 · Beginner',
      title: 'AWS Certified Cloud Practitioner (CLF-C02)',
      badge: 'Foundation',
      accent: '#ff9900',
      modules: [
        'AWS Global Infrastructure & Availability Zones',
        'IAM Zero-Trust Security & Access Policies',
        'Amazon EC2, S3 & CloudFront Fundamentals',
        'Cloud Economics & Billing Guardrails',
      ],
      outcome: 'Ideal for 1st–4th semester UoL students and business founders mastering core cloud concepts.',
    },
    {
      level: 'Track 02 · Associate',
      title: 'AWS Solutions Architect & Serverless Builder',
      badge: 'Architecture',
      accent: '#ff9900',
      modules: [
        'VPC Subnets, Load Balancers & Auto Scaling',
        'AWS Lambda, API Gateway & EventBridge',
        'RDS, Neon Serverless Postgres & DynamoDB',
        'Well-Architected Reliability & Cost Optimization',
      ],
      outcome: 'Design and deploy resilient full-stack cloud backends ready for real users and clients.',
    },
    {
      level: 'Track 03 · AI & Data',
      title: 'Generative AI on AWS & Amazon Bedrock',
      badge: 'GenAI',
      accent: '#d97706',
      modules: [
        'Foundation Models on Amazon Bedrock',
        'Retrieval-Augmented Generation (RAG) Pipelines',
        'WhatsApp & Web AI Copilot Workflows',
        'Responsible AI Guardrails & Prompt Evaluation',
      ],
      outcome: 'Ship domain-specific AI assistants for education, agriculture, healthcare, and customer support.',
    },
    {
      level: 'Track 04 · Operations',
      title: 'Cloud DevOps, Containers & CI/CD Pipelines',
      badge: 'DevOps',
      accent: '#111115',
      modules: [
        'Docker Containers, Amazon ECR & ECS Fargate',
        'GitHub Actions Automated Cloud Deployments',
        'Infrastructure as Code (CloudFormation / CDK)',
        'CloudWatch Telemetry & Incident Response',
      ],
      outcome: 'Automate testing, container builds, and zero-downtime production releases.',
    },
  ];

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Crisp Split Editorial Hero */}
      <section className="uol-subhero">
        <div className="uol-subhero-inner">
          <div>
            <div className="uol-eyebrow uol-eyebrow-orange">Curriculum &amp; Certification Grants</div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.1vw, 3.15rem)',
                fontWeight: 900,
                lineHeight: 1.08,
                margin: '0 0 14px',
                letterSpacing: '-0.028em',
              }}
            >
              AWS Cloud &amp; GenAI <span style={{ color: 'var(--accent)' }}>Learning Tracks</span>
            </h1>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: '0 0 22px' }}>
              Structured study roadmaps curated by the AWS Student Builder Group at University of Layyah — paired with in-person HEC Smart Room labs and official 50% certification exam voucher grants.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href={`/register/${featuredEvent.id}`} className="sbg-btn-register">
                Join Next Campus Lab →
              </Link>
              <a
                href="https://explore.skillbuilder.aws/"
                target="_blank"
                rel="noopener noreferrer"
                className="sbg-btn-outline"
              >
                AWS Skill Builder ↗
              </a>
            </div>
          </div>

          <div className="uol-subhero-frame">
            <img
              src={heroBg}
              alt="AWS Community Session at University of Layyah"
              className="uol-subhero-frame-img"
              style={{ objectPosition: getUolObjectPosition(heroBg) }}
            />
            <div className="uol-subhero-frame-cap">
              <span>HEC Smart Hall · University of Layyah</span>
              <span className="uol-pill uol-pill-teal">4 Guided Tracks</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sbg-section">
        {/* Live AWS Exam Voucher Inventory Banner */}
        <div className="uol-voucher-banner">
          <div>
            <span className="uol-pill uol-pill-teal" style={{ marginBottom: '12px' }}>
              <IconTicket size={14} />
              Live Chapter Grant Pool · University of Layyah
            </span>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#111115', margin: '0 0 8px' }}>
              50% AWS Certification Exam Vouchers for Active Builders
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.7, margin: 0, maxWidth: '680px' }}>
              Students who register, verify attendance via QR pass at our campus workshops, and complete hands-on cloud labs qualify for official 50% AWS certification discount vouchers allocated by Chapter Leadership.
            </p>
          </div>
          <div
            style={{
              padding: '20px 26px',
              borderRadius: '16px',
              background: '#ffffff',
              border: '1px solid rgba(245, 158, 11, 0.38)',
              boxShadow: '0 6px 20px rgba(17, 17, 21, 0.06)',
              textAlign: 'center',
              minWidth: 'min(185px, 100%)',
            }}
          >
            <div style={{ fontSize: '2.1rem', fontWeight: 900, color: '#d97706', lineHeight: 1 }}>
              {voucherStats.available > 0 ? voucherStats.available : Math.max(voucherStats.total, 8)}
            </div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#3f3f46', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '6px' }}>
              Vouchers in Chapter Pool
            </div>
          </div>
        </div>

        {/* 4 Learning Tracks Grid */}
        <div className="uol-tracks-grid" style={{ marginBottom: '52px' }}>
          {tracks.map((t) => (
            <div key={t.title} className="uol-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: t.accent, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {t.level}
                  </span>
                  <span className="uol-pill uol-pill-violet">{t.badge}</span>
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#111115', marginBottom: '12px', lineHeight: 1.3 }}>
                  {t.title}
                </h3>
                <ul style={{ margin: '0 0 14px', paddingLeft: '18px', color: 'var(--text-soft)', fontSize: '0.85rem', lineHeight: 1.8 }}>
                  {t.modules.map((mod) => (
                    <li key={mod}>{mod}</li>
                  ))}
                </ul>
              </div>
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: '#f8f9fb',
                  border: '1px solid var(--border)',
                  fontSize: '0.8rem',
                  color: '#3f3f46',
                  lineHeight: 1.55,
                }}
              >
                <strong style={{ color: '#111115' }}>Outcome:</strong> {t.outcome}
              </div>
            </div>
          ))}
        </div>

        {/* Native 3:4 Portrait Live VS Code Smartboard Lab Showcase */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 360px) 1fr',
            gap: '36px',
            alignItems: 'center',
          }}
          className="max-lg:!grid-cols-1"
        >
          <div className="uol-bento-card" style={{ maxWidth: '380px', width: '100%', margin: '0 auto' }}>
            <div className="uol-bento-media ratio-3-4">
              <span className="uol-pill uol-pill-glass uol-bento-tag">Live Smartboard Lab</span>
              <img
                src={codingImg}
                alt="Live VS Code AI Workshop on University of Layyah Smartboard"
                style={{ objectPosition: getUolObjectPosition(codingImg) }}
              />
            </div>
            <div className="uol-bento-meta">
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#111115' }}>
                Amazon Bedrock Live Coding · UoL
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Speaker Mr. Saif ur Rahman demonstrating AI prompts in VS Code
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
            <p className="sbg-section-label" style={{ marginBottom: 0 }}>Start Building Today</p>
            <h3 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 900, color: '#111115', margin: 0, lineHeight: 1.18 }}>
              Learn Online, Write Production Code Live at University of Layyah
            </h3>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-soft)', lineHeight: 1.75, margin: 0 }}>
              Combine free global courses on <strong>AWS Skill Builder</strong> and <strong>builder.aws.com</strong> with our in-person HEC Smart Room workshops. Register for <strong>{featuredEvent.title}</strong> to build alongside visiting AWS speakers and our Core Guild.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
              <RegisterTriggerButton
                eventId={featuredEvent.id}
                className="sbg-btn-register sbg-btn-hero"
              >
                {cms.registration.openButtonLabel || 'Register Now'} →
              </RegisterTriggerButton>
              <a
                href="https://builder.aws.com"
                target="_blank"
                rel="noopener noreferrer"
                className="sbg-btn-outline"
              >
                AWS Builder Center ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
