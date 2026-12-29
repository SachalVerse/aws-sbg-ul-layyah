'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PurpleChipLogo } from './BrandIcons';
import { useRegisterModal } from './RegisterModalContext';

const NAV_PAGES = [
  { href: '/', label: 'Home', hint: 'Chapter overview & hero' },
  { href: '/about', label: 'About', hint: 'UoL infrastructure & mission' },
  { href: '/events', label: 'Events', hint: 'Workshops & run-of-show' },
  { href: '/team', label: 'Team & Speakers', hint: 'Core guild & mentors' },
  { href: '/learning-hub', label: 'Cloud Tracks', hint: 'Labs & 50% AWS vouchers' },
  { href: '/contact', label: 'Contact', hint: 'Partner, speak & helpdesk' },
];

export default function Nav() {
  const pathname = usePathname();
  const { openModal, registrationConfig } = useRegisterModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll & listen for Escape when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const ctaLabel = registrationConfig.openButtonLabel || 'Register Now';

  return (
    <>
      <header className={`uol-nav-header ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'menu-open' : ''}`}>
        <div className="uol-nav-inner">
          {/* Left: Brand Identity */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="uol-nav-brand"
          >
            <span className="uol-nav-logo-frame">
              <PurpleChipLogo size={36} />
            </span>
            <span className="uol-nav-brand-copy">
              <span className="uol-nav-brand-title">AWS SCD · Builder Group</span>
              <span className="uol-nav-brand-sub">
                <span className="uol-nav-live-dot" aria-hidden="true" />
                University of Layyah
              </span>
            </span>
          </Link>

          {/* Center: Desktop Segmented Glass Pill Dock */}
          <nav className="uol-nav-dock" aria-label="Primary navigation">
            {NAV_PAGES.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`uol-nav-pill ${active ? 'active' : ''}`}
                >
                  {active && <span className="uol-nav-pill-dot" aria-hidden="true" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Purple Register CTA + Custom Morphing Toggle */}
          <div className="uol-nav-actions">
            <button
              type="button"
              className="sbg-btn-register uol-nav-cta"
              onClick={() => {
                setMobileOpen(false);
                openModal();
              }}
            >
              <span>{ctaLabel}</span>
              <span className="uol-nav-cta-arrow" aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              className={`uol-nav-toggle-btn ${mobileOpen ? 'open' : ''}`}
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="uol-mobile-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <span className="uol-nav-toggle-label">
                {mobileOpen ? 'Close' : 'Menu'}
              </span>
              <span className="uol-nav-toggle-bars" aria-hidden="true">
                <span className="bar bar-top" />
                <span className="bar bar-mid" />
                <span className="bar bar-bot" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Blurred Backdrop Scrim for Mobile / Tablet Drawer */}
      <div
        className={`uol-nav-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Spring-Animated Floating Glass Mobile Drawer */}
      <aside
        id="uol-mobile-drawer"
        className={`uol-nav-drawer ${mobileOpen ? 'open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="uol-nav-drawer-top">
          <span className="uol-nav-drawer-eyebrow">CHAPTER NAVIGATION</span>
          <span className="uol-nav-drawer-tag">UoL · 2026</span>
        </div>

        <ul className="uol-nav-drawer-list">
          {NAV_PAGES.map((item, idx) => {
            const active = isActive(item.href);
            return (
              <li
                key={item.href}
                style={{ transitionDelay: mobileOpen ? `${idx * 35}ms` : '0ms' }}
              >
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`uol-nav-drawer-item ${active ? 'active' : ''}`}
                >
                  <span className="uol-nav-drawer-idx">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="uol-nav-drawer-text">
                    <span className="uol-nav-drawer-title">{item.label}</span>
                    <span className="uol-nav-drawer-hint">{item.hint}</span>
                  </span>
                  <span className="uol-nav-drawer-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="uol-nav-drawer-footer">
          <button
            type="button"
            className="sbg-btn-register uol-nav-drawer-cta"
            onClick={() => {
              setMobileOpen(false);
              openModal();
            }}
          >
            <span>{ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
          <p className="uol-nav-drawer-sub">
            AWS Student Builder Group · University of Layyah
          </p>
        </div>
      </aside>
    </>
  );
}
