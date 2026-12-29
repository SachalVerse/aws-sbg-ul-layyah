'use client';

import React, { useCallback, useEffect, useState } from 'react';

interface Inquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
}

export default function InquiriesTab({ onMsg }: { onMsg: (msg: string) => void }) {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'speaker' | 'sponsor'>('all');

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inquiries');
      const data = await res.json();
      if (data.success) {
        setItems(data.inquiries || []);
      }
    } catch {
      onMsg('Failed to load inquiries.');
    }
    setLoading(false);
  }, [onMsg]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const toggleRead = async (item: Inquiry) => {
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, read: !item.read }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) =>
          prev.map((x) => (x.id === item.id ? { ...x, read: !x.read } : x))
        );
        onMsg(item.read ? 'Marked as unread.' : 'Marked as read.');
      }
    } catch {}
  };

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.map((x) => ({ ...x, read: true })));
        onMsg('All inquiries marked as read.');
      }
    } catch {}
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this inquiry permanently?')) return;
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.filter((x) => x.id !== id));
        onMsg('Inquiry deleted.');
      }
    } catch {}
  };

  const filtered = items.filter((i) => {
    if (filter === 'unread') return !i.read;
    if (filter === 'speaker') return i.subject?.toUpperCase().includes('SPEAKER');
    if (filter === 'sponsor') return i.subject?.toUpperCase().includes('SPONSOR');
    return true;
  });

  const getTypeBadge = (subj: string) => {
    const s = String(subj || '').toUpperCase();
    if (s.includes('SPEAKER')) return { label: '🎙️ Speaker Proposal', cls: 'adm-badge adm-badge-purple' };
    if (s.includes('SPONSOR')) return { label: '🤝 Sponsorship', cls: 'adm-badge adm-badge-pending' };
    return { label: '💬 General Inquiry', cls: 'adm-badge adm-badge-approved' };
  };

  return (
    <div className="space-y-6">
      <div className="adm-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Synced With Public /contact &amp; Proposal Forms
          </span>
          <h2 className="text-lg font-extrabold text-white">
            Chapter Inquiries, Speaker Proposals &amp; Sponsorships ({items.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Every submission from the Contact, Sponsor, and Propose-a-Talk forms appears here in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={markAllRead} className="adm-btn-ghost text-xs">
            ✓ Mark All Read
          </button>
          <button type="button" onClick={loadInquiries} className="adm-btn-primary text-xs">
            ↻ Refresh Inbox
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="uol-filter-bar">
        {[
          { key: 'all', label: `All (${items.length})` },
          { key: 'unread', label: `Unread (${items.filter((x) => !x.read).length})` },
          {
            key: 'speaker',
            label: `Speaker Proposals (${items.filter((x) => x.subject?.toUpperCase().includes('SPEAKER')).length})`,
          },
          {
            key: 'sponsor',
            label: `Sponsorships (${items.filter((x) => x.subject?.toUpperCase().includes('SPONSOR')).length})`,
          },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key as any)}
            className={`uol-filter-pill ${filter === f.key ? 'active' : ''}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
          Loading inbox from Neon PostgreSQL...
        </div>
      ) : filtered.length === 0 ? (
        <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
          No inquiries in this category.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const badge = getTypeBadge(item.subject);
            return (
              <div
                key={item.id}
                className={`adm-card transition-all ${
                  !item.read ? 'border-[#9b59f5]/50 bg-[#151324]' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.read && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff9900]" title="Unread" />
                    )}
                    <span className={badge.cls}>{badge.label}</span>
                    <strong className="text-white text-sm">{item.name}</strong>
                    <span className="text-xs text-[#9494b0]">&lt;{item.email}&gt;</span>
                  </div>
                  <span className="text-xs text-[#9494b0]">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString('en-PK', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : ''}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#c9a3ff] mb-1.5">{item.subject}</h3>
                <p className="text-sm text-[#e2e2f0] whitespace-pre-wrap leading-relaxed mb-4">
                  {item.message}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
                    className="adm-btn-primary text-xs py-1.5 px-3 no-underline"
                  >
                    ✉ Reply via Email
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleRead(item)}
                    className="adm-btn-ghost text-xs py-1.5 px-3"
                  >
                    {item.read ? 'Mark Unread' : '✓ Mark Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
