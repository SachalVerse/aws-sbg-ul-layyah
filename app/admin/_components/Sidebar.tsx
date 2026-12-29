import React from 'react';
import Link from 'next/link';
import { PurpleChipLogo } from '../../_components/BrandIcons';

export interface AdminNavItem {
  key: string;
  label: string;
  icon: string;
  group: 'Operations' | 'Website CMS' | 'Field & Governance';
  badge?: number;
}

export default function Sidebar({
  tabs,
  activeTab,
  onTabChange,
  open,
  onToggle,
}: {
  tabs: AdminNavItem[];
  activeTab: string;
  onTabChange: (key: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  const groups: Array<'Operations' | 'Website CMS' | 'Field & Governance'> = [
    'Operations',
    'Website CMS',
    'Field & Governance',
  ];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-68 max-w-[84vw] shrink-0 bg-[#0e0e16] border-r border-white/10 flex flex-col h-screen transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <PurpleChipLogo size={38} />
            <div className="min-w-0">
              <p className="text-white font-extrabold text-sm leading-tight truncate">
                AWS SCD Admin
              </p>
              <p className="text-[#9b59f5] font-semibold text-[11px] truncate">
                University of Layyah
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="lg:hidden adm-btn-ghost px-2.5 py-1 text-xs shrink-0"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 py-3 px-2.5 overflow-y-auto space-y-5">
          {groups.map((group) => {
            const items = tabs.filter((t) => t.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <div className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#7b7b96]">
                  {group}
                </div>
                <div className="space-y-1">
                  {items.map((t) => {
                    const active = activeTab === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          onTabChange(t.key);
                          if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                            onToggle();
                          }
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                          active
                            ? 'bg-[#9b59f5]/20 text-white border border-[#9b59f5]/40 shadow-[0_0_18px_rgba(155,89,245,0.18)]'
                            : 'text-[#9494b0] hover:text-white hover:bg-white/[0.04] border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span className="text-sm w-5 text-center shrink-0">{t.icon}</span>
                          <span className="truncate">{t.label}</span>
                        </span>
                        {t.badge && t.badge > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ff9900]/20 text-[#ff9900] border border-[#ff9900]/30">
                            {t.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Quick Public Page Links */}
        <div className="p-3.5 border-t border-white/10 space-y-2">
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <Link href="/" target="_blank" className="adm-btn-ghost flex-1 py-1.5 text-[11px] no-underline">
              Home ↗
            </Link>
            <Link href="/register" target="_blank" className="adm-btn-ghost flex-1 py-1.5 text-[11px] no-underline">
              Register ↗
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
