'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PurpleChipLogo } from './BrandIcons';
import { useRegisterModal } from './RegisterModalContext';
import { IconMail, IconMapPin, IconMessage } from './UolVisuals';

const EXPLORE_LINKS = [
  { href: '/', label: 'Chapter Home' },
  { href: '/about', label: 'About & UoL Infrastructure' },
  { href: '/why-aws', label: 'Why Cloud & AWS Matters' },
  { href: '/events', label: 'Events & Session Schedule' },
];

const COMMUNITY_LINKS = [
  { href: '/team', label: 'Speakers & Core Guild' },
  { href: '/learning-hub', label: 'Cloud Tracks & Vouchers' },
  { href: '/contact', label: 'Contact, Speak & Sponsor' },
  { href: '/register', label: 'Direct Event Registration' },
];

export default function Footer() {
  const pathname = usePathname();
  const { openModal, registrationConfig } = useRegisterModal();
  const [contact, setContact] = useState({
    email: 'infosachalsultan@gmail.com',
    whatsapp: '+92 344 0442160',
    venue: 'Dept. of CS & IT · University of Layyah',
    linkedinUrl: 'https://www.linkedin.com',
    meetupUrl: 'https://aws.amazon.com/developer/community/students/',
  });

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;
    fetch('/api/admin/site-content')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.cms?.contact) {
          setContact((prev) => ({ ...prev, ...d.cms.contact }));
        }
      })
      .catch(() => undefined);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const waDigits = contact.whatsapp.replace(/[^0-9]/g, '');

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  return (
    <footer className="sbg-footer uol-footer">
      <div className="uol-footer-inner">
        {/* Symmetrical 4-Column Architectural Grid */}
        <div className="uol-footer-grid">
          {/* Column 1: Brand Identity & Primary Action */}
          <div className="uol-footer-col uol-footer-brand-col">
            <Link href="/" className="uol-footer-brand-link">
              <span className="uol-footer-logo-wrap">
                <PurpleChipLogo size={40} />
              </span>
              <span className="uol-footer-brand-meta">
                <span className="uol-footer-brand-title">AWS SCD · Builder Group</span>
                <span className="uol-footer-brand-sub">University of Layyah</span>
              </span>
            </Link>

            <p className="uol-footer-desc">
              South Punjab&apos;s official student-led Amazon Web Services &amp; Generative AI community — bridging campus labs, certifications, and regional tech innovation.
            </p>

            <button
              type="button"
              className="sbg-footer-ticket-btn"
              onClick={() => openModal()}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
              </svg>
              <span>{registrationConfig.openButtonLabel || 'Register Now'}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* Column 2: Explore Chapter Pages (Interactive Tactile Buttons) */}
          <div className="uol-footer-col">
            <h5 className="uol-footer-heading">Explore Chapter</h5>
            <nav className="uol-footer-nav-list" aria-label="Explore chapter pages">
              {EXPLORE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`uol-footer-nav-btn ${isActive(item.href) ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                  <span className="uol-footer-nav-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 3: Programs & Community (Interactive Tactile Buttons) */}
          <div className="uol-footer-col">
            <h5 className="uol-footer-heading">Community &amp; Tracks</h5>
            <nav className="uol-footer-nav-list" aria-label="Community and programs">
              {COMMUNITY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`uol-footer-nav-btn ${isActive(item.href) ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                  <span className="uol-footer-nav-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 4: Structured, Symmetrical Contact & Helpdesk Cards */}
          <div className="uol-footer-col">
            <h5 className="uol-footer-heading">Contact &amp; Helpdesk</h5>
            <div className="uol-footer-contact-list">
              <a
                href={`mailto:${contact.email}`}
                className="uol-footer-contact-card is-interactive"
              >
                <span className="uol-footer-contact-icon is-violet" aria-hidden="true">
                  <IconMail size={15} />
                </span>
                <span className="uol-footer-contact-body">
                  <span className="uol-footer-contact-label">Official Email</span>
                  <span className="uol-footer-contact-val">{contact.email}</span>
                </span>
              </a>

              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="uol-footer-contact-card is-interactive"
              >
                <span className="uol-footer-contact-icon is-teal" aria-hidden="true">
                  <IconMessage size={15} />
                </span>
                <span className="uol-footer-contact-body">
                  <span className="uol-footer-contact-label">WhatsApp Helpdesk</span>
                  <span className="uol-footer-contact-val">{contact.whatsapp}</span>
                </span>
              </a>

              <div className="uol-footer-contact-card">
                <span className="uol-footer-contact-icon is-orange" aria-hidden="true">
                  <IconMapPin size={15} />
                </span>
                <span className="uol-footer-contact-body">
                  <span className="uol-footer-contact-label">Campus Venue</span>
                  <span className="uol-footer-contact-val">{contact.venue}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Symmetrical Bottom Bar */}
        <div className="uol-footer-divider" />
        <div className="uol-footer-bottom">
          <div className="uol-footer-copy">
            <span>© 2026 AWS Student Builder Group — University of Layyah</span>
            <span className="uol-footer-dot" aria-hidden="true">·</span>
            <span className="uol-footer-region">Cloud Computing · Generative AI · South Punjab</span>
          </div>

          <div className="uol-footer-meta-actions">
            <a
              href="https://www.linkedin.com/company/aws-student-builder-group-university-of-layyah/"
              target="_blank"
              rel="noopener noreferrer"
              className="uol-footer-meta-btn"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://www.facebook.com/share/19KguyQ8At/"
              target="_blank"
              rel="noopener noreferrer"
              className="uol-footer-meta-btn"
            >
              Facebook ↗
            </a>
            <a
              href="https://www.instagram.com/aws_sbg_ul_?fqnt=MXNiMnpmcTQycDdwag=="
              target="_blank"
              rel="noopener noreferrer"
              className="uol-footer-meta-btn"
            >
              Instagram ↗
            </a>
            <a
              href="https://chat.whatsapp.com/Fxe2Se2ZaBU4luAAbrIM27"
              target="_blank"
              rel="noopener noreferrer"
              className="uol-footer-meta-btn"
            >
              WhatsApp ↗
            </a>
            <Link href="/admin" className="uol-footer-meta-btn is-accent">
              Admin Console →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
