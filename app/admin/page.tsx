'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar, { AdminNavItem } from './_components/Sidebar';
import DashboardTab from './_components/DashboardTab';
import RegistrationsTab from './_components/RegistrationsTab';
import EventsTab from './_components/EventsTab';
import SiteContentTab from './_components/SiteContentTab';
import InquiriesTab from './_components/InquiriesTab';
import WhatsAppAgentTab from './_components/WhatsAppAgentTab';
import TeamTab from './_components/TeamTab';
import HeroTab from './_components/HeroTab';
import NewsroomTab from './_components/NewsroomTab';
import ImagesTab from './_components/ImagesTab';
import ImagesMapTab from './_components/ImagesMapTab';
import VouchersTab from './_components/VouchersTab';
import ScannerTab from './_components/ScannerTab';
import ScannerTeamTab from './_components/ScannerTeamTab';
import AuditorTab from './_components/AuditorTab';

export type AdminTabKey =
  | 'dashboard'
  | 'registrations'
  | 'events'
  | 'whatsapp-agent'
  | 'inquiries'
  | 'site-content'
  | 'team'
  | 'hero'
  | 'news'
  | 'images'
  | 'images-map'
  | 'vouchers'
  | 'scanner'
  | 'scanner-team'
  | 'auditor';

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState<AdminTabKey>('dashboard');
  const [toast, setToast] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Live sidebar counters
  const [pendingRegs, setPendingRegs] = useState(0);
  const [unreadInquiries, setUnreadInquiries] = useState(0);

  const refreshBadges = useCallback(async () => {
    try {
      const [regRes, inqRes] = await Promise.all([
        fetch('/api/admin/registrations').then((r) => r.json()).catch(() => null),
        fetch('/api/admin/inquiries').then((r) => r.json()).catch(() => null),
      ]);
      if (regRes?.metrics) setPendingRegs(Number(regRes.metrics.pending || 0));
      if (inqRes?.unreadCount !== undefined) setUnreadInquiries(Number(inqRes.unreadCount || 0));
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setAdmin(data.user);
          refreshBadges();
        } else {
          router.push('/admin/login');
        }
      })
      .catch(() => router.push('/admin/login'))
      .finally(() => setAuthLoading(false));
  }, [router, refreshBadges]);

  const showToast = useCallback(
    (msg: string) => {
      setToast(msg);
      refreshBadges();
      setTimeout(() => setToast(''), 3800);
    },
    [refreshBadges]
  );

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  if (authLoading) {
    return (
      <div className="adm-shell min-h-screen flex items-center justify-center">
        <div className="adm-card adm-card-glow flex items-center gap-3 text-sm font-semibold text-[#c9a3ff]">
          <span className="w-3 h-3 rounded-full bg-[#9b59f5] animate-ping" />
          Authenticating Chapter Admin Console...
        </div>
      </div>
    );
  }

  const adminId = admin?.UserID || 'admin-1';

  const navItems: AdminNavItem[] = [
    { key: 'dashboard', label: 'Overview & Telemetry', icon: '📊', group: 'Operations' },
    {
      key: 'registrations',
      label: 'All Registrations & Slips',
      icon: '🧾',
      group: 'Operations',
      badge: pendingRegs,
    },
    { key: 'events', label: 'Events & Payment Setup', icon: '📅', group: 'Operations' },
    { key: 'whatsapp-agent', label: 'WhatsApp AI Agent', icon: '💬', group: 'Operations' },
    {
      key: 'inquiries',
      label: 'Inquiries & Proposals',
      icon: '📨',
      group: 'Operations',
      badge: unreadInquiries,
    },

    { key: 'site-content', label: 'Agenda, Sponsors & Info', icon: '🎛️', group: 'Website CMS' },
    { key: 'team', label: 'Speakers & Core Guild', icon: '👑', group: 'Website CMS' },
    { key: 'hero', label: 'Homepage Hero Background', icon: '🖼️', group: 'Website CMS' },
    { key: 'news', label: 'Campus Newsroom', icon: '📰', group: 'Website CMS' },
    { key: 'images', label: 'Neon S3 Media Vault', icon: '🖼️', group: 'Website CMS' },
    { key: 'images-map', label: 'Page Images Mapper', icon: '🗺️', group: 'Website CMS' },

    { key: 'vouchers', label: 'AWS Exam Vouchers', icon: '🎟️', group: 'Field & Governance' },
    { key: 'scanner', label: 'Gate QR Check-In', icon: '📷', group: 'Field & Governance' },
    { key: 'scanner-team', label: 'Scanner Volunteers', icon: '🛡️', group: 'Field & Governance' },
    { key: 'auditor', label: 'System Audit Logs', icon: '📋', group: 'Field & Governance' },
  ];

  const currentTabLabel = navItems.find((t) => t.key === tab)?.label || 'Overview';

  return (
    <div className="adm-shell min-h-screen flex">
      <Sidebar
        tabs={navItems}
        activeTab={tab}
        onTabChange={(k) => setTab(k as AdminTabKey)}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
      />

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Sticky Top Header */}
        <header className="h-16 border-b border-white/10 bg-[#0a0a0f]/95 backdrop-blur-md flex items-center justify-between px-4 md:px-7 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden adm-btn-ghost px-2.5 py-1.5 text-sm"
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <div className="min-w-0">
              <h1 className="text-sm md:text-base font-extrabold text-white truncate">
                {currentTabLabel}
              </h1>
              <p className="text-[11px] text-[#9494b0] truncate hidden sm:block">
                Signed in as {admin?.FullName || admin?.Email} ·{' '}
                <span className="text-[#9b59f5] font-semibold">
                  {admin?.Role?.toUpperCase() || 'SUPERADMIN'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {toast && (
              <span className="adm-badge adm-badge-purple px-3 py-1.5 text-xs normal-case tracking-normal hidden md:inline-flex">
                ✨ {toast}
              </span>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn-ghost text-xs no-underline hidden sm:inline-flex"
            >
              View Live Website ↗
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20 cursor-pointer whitespace-nowrap"
            >
              Sign Out
            </button>
          </div>
        </header>

        {toast && (
          <div className="md:hidden px-4 pt-3">
            <div className="adm-badge adm-badge-purple px-3 py-2 text-xs normal-case tracking-normal w-full justify-center">
              ✨ {toast}
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-7 max-w-[1440px] w-full min-w-0 mx-auto">
          {tab === 'dashboard' && (
            <DashboardTab onNavigate={(k) => setTab(k as AdminTabKey)} />
          )}
          {tab === 'registrations' && <RegistrationsTab onMsg={showToast} />}
          {tab === 'events' && <EventsTab adminId={adminId} onMsg={showToast} />}
          {tab === 'site-content' && (
            <SiteContentTab adminId={adminId} onMsg={showToast} />
          )}
          {tab === 'inquiries' && <InquiriesTab onMsg={showToast} />}
          {tab === 'whatsapp-agent' && <WhatsAppAgentTab onMsg={showToast} />}
          {tab === 'team' && <TeamTab adminId={adminId} onMsg={showToast} />}
          {tab === 'hero' && <HeroTab adminId={adminId} onMsg={showToast} />}
          {tab === 'news' && <NewsroomTab adminId={adminId} onMsg={showToast} />}
          {tab === 'images' && <ImagesTab onMsg={showToast} />}
          {tab === 'images-map' && <ImagesMapTab onMsg={showToast} />}
          {tab === 'vouchers' && <VouchersTab adminId={adminId} onMsg={showToast} />}
          {tab === 'scanner' && <ScannerTab />}
          {tab === 'scanner-team' && <ScannerTeamTab />}
          {tab === 'auditor' && <AuditorTab />}
        </main>
      </div>
    </div>
  );
}
