'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  accent: string;
  subtitle: string;
  tabKey: string;
}

export default function DashboardTab({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [regRes, eventsRes, inqRes, teamRes, vouchersRes, newsRes] = await Promise.all([
          fetch('/api/admin/registrations').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/events').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/inquiries').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/team').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/vouchers').then((r) => r.json()).catch(() => ({})),
          fetch('/api/admin/news').then((r) => r.json()).catch(() => ({})),
        ]);

        const allEvents = eventsRes.events || [];
        const metrics = regRes.metrics || { total: 0, approved: 0, pending: 0, checkedIn: 0 };

        setStats([
          {
            label: 'Total Event Registrations',
            value: metrics.total,
            icon: '🧾',
            accent: '#9b59f5',
            subtitle: `${metrics.approved} approved · ${metrics.pending} pending review`,
            tabKey: 'registrations',
          },
          {
            label: 'Pending Payment Receipts',
            value: metrics.pending,
            icon: '💳',
            accent: '#ff9900',
            subtitle: 'Inspect Neon S3 slips & issue QR passes',
            tabKey: 'registrations',
          },
          {
            label: 'Workshops & Events',
            value: allEvents.length,
            icon: '📅',
            accent: '#38bdf8',
            subtitle: `${allEvents.filter((e: any) => e.status !== 'Past').length} active on /events`,
            tabKey: 'events',
          },
          {
            label: 'Inquiries & Proposals',
            value: inqRes.inquiries?.length || 0,
            icon: '📨',
            accent: '#22c55e',
            subtitle: `${inqRes.unreadCount || 0} unread messages in inbox`,
            tabKey: 'inquiries',
          },
          {
            label: 'Speakers & Core Guild',
            value: teamRes.members?.length || 0,
            icon: '👑',
            accent: '#f472b6',
            subtitle: `Synced live to / and /team`,
            tabKey: 'team',
          },
          {
            label: 'AWS Exam Vouchers',
            value: vouchersRes.stats?.total || 0,
            icon: '🎟️',
            accent: '#14b8a6',
            subtitle: `${vouchersRes.stats?.available || 0} available · ${newsRes.news?.length || 0} news items`,
            tabKey: 'vouchers',
          },
        ]);
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="adm-card h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Command Banner */}
      <div className="adm-card adm-card-glow flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 p-6 md:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="adm-badge adm-badge-purple">Unified Chapter Admin</span>
            <span className="adm-badge adm-badge-approved">● Neon DB &amp; S3 `awscheck` Online</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
            AWS Student Builder Group — University of Layyah
          </h2>
          <p className="text-xs md:text-sm text-[#9494b0] mt-1 max-w-2xl leading-relaxed">
            Every public website page (`Home`, `About`, `Events`, `Team`, `Cloud Tracks`, `Contact`, and `Register`) is connected live to the modules below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate?.('registrations')}
            className="adm-btn-primary"
          >
            🧾 Review Registrations
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('site-content')}
            className="adm-btn-orange"
          >
            🎛️ Edit Agenda &amp; Sponsors
          </button>
        </div>
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            onClick={() => onNavigate?.(s.tabKey)}
            className="adm-card hover:border-[#9b59f5]/50 hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{s.icon}</span>
              <span
                className="text-3xl font-black"
                style={{ color: s.accent }}
              >
                {s.value}
              </span>
            </div>
            <h3 className="text-white font-bold text-sm">{s.label}</h3>
            <p className="text-[#9494b0] text-xs mt-1">{s.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Website Feature-to-Admin Mapping Matrix */}
      <div className="adm-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-base font-extrabold text-white">
              🔗 Live Public Website ↔ Admin Control Map
            </h3>
            <p className="text-xs text-[#9494b0] mt-0.5">
              Click any module on the left to manage its data, or open the linked public page on the right.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          {[
            {
              icon: '🧾',
              title: 'Registrations & Payment Slips',
              desc: 'Verify JazzCash/Easypaisa/Raast receipts, export CSV, and issue QR passes.',
              tab: 'registrations',
              publicHref: '/register',
              publicLabel: '/register',
            },
            {
              icon: '📅',
              title: 'Workshops & Fee Gateway',
              desc: 'Create events, set PKR registration fees, and configure payment accounts.',
              tab: 'events',
              publicHref: '/events',
              publicLabel: '/events',
            },
            {
              icon: '🎛️',
              title: 'Agenda, Sponsors & Contact CMS',
              desc: 'Edit session schedule, partners, Chief Guest, and chapter contact links.',
              tab: 'site-content',
              publicHref: '/',
              publicLabel: '/ (Home)',
            },
            {
              icon: '👑',
              title: 'Speakers & Core Guild',
              desc: 'Set the Chapter Group Leader, track categories, bios, and portraits.',
              tab: 'team',
              publicHref: '/team',
              publicLabel: '/team',
            },
            {
              icon: '🎠',
              title: 'Hero Slides & Campus Newsroom',
              desc: 'Update the interactive Hero Showcase slides and publish announcements.',
              tab: 'hero',
              publicHref: '/',
              publicLabel: '/ (Hero)',
            },
            {
              icon: '🎟️',
              title: 'AWS 50% Exam Vouchers',
              desc: 'Generate voucher batches and sync live inventory with Cloud Tracks.',
              tab: 'vouchers',
              publicHref: '/learning-hub',
              publicLabel: '/learning-hub',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-white/[0.025] border border-white/10 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-lg">{item.icon}</span>
                  <Link
                    href={item.publicHref}
                    target="_blank"
                    className="text-[11px] font-semibold text-[#ff9900] hover:underline no-underline"
                  >
                    Live: {item.publicLabel} ↗
                  </Link>
                </div>
                <h4 className="font-bold text-white text-sm">{item.title}</h4>
                <p className="text-[#9494b0] text-xs mt-1 leading-relaxed">{item.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate?.(item.tab)}
                className="adm-btn-ghost w-full text-xs py-2"
              >
                Open {item.title.split(' ')[0]} Module →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
