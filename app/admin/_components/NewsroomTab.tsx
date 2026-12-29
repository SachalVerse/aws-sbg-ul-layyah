'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

export default function NewsroomTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ Title: '', Content: '' });
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/news');
      const data = await res.json();
      if (data.success) setNews(data.news);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.Title || !form.Content) return;
    setSending(true);
    try {
      if (editingId) {
        const res = await fetch('/api/admin/news', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            AdminUserID: adminId,
            NewsID: editingId,
            Title: form.Title,
            Content: form.Content,
          }),
        });
        const data = await res.json();
        if (data.success) {
          onMsg('Announcement updated live!');
          setForm({ Title: '', Content: '' });
          setEditingId(null);
          fetchNews();
        }
      } else {
        const res = await fetch('/api/admin/news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            AdminUserID: adminId,
            Title: form.Title,
            Content: form.Content,
          }),
        });
        const data = await res.json();
        if (data.success) {
          onMsg('Announcement published to Homepage & /events!');
          setForm({ Title: '', Content: '' });
          fetchNews();
        }
      }
    } catch {
      onMsg('Operation failed.');
    }
    setSending(false);
  }

  function startEdit(item: any) {
    setForm({
      Title: item.Title || item.title || '',
      Content: item.Content || item.content || '',
    });
    setEditingId(
      item.NewsID ||
        item.id ||
        (typeof item.PK === 'string' ? item.PK.replace('NEWS#', '') : '')
    );
  }

  async function handleDelete(newsId: string) {
    if (!confirm('Delete this announcement?')) return;
    try {
      const res = await fetch('/api/admin/news', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, NewsID: newsId }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg('Announcement removed.');
        fetchNews();
      }
    } catch {
      onMsg('Delete failed.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="adm-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1">
            Linked Live to `/` &amp; `/events` Campus Newsroom
          </span>
          <h2 className="text-lg font-extrabold text-white">
            Campus Newsroom &amp; Announcements ({news.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Publish registration reminders, workshop highlights, and certification updates directly to the public website.
          </p>
        </div>
        <Link href="/" target="_blank" className="adm-btn-ghost text-xs no-underline">
          View Newsroom on Site ↗
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <div className="adm-card space-y-4">
            <h3 className="text-sm font-bold text-white">
              {editingId ? '✎ Edit Announcement' : '📰 Publish New Announcement'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">Headline *</label>
                <input
                  type="text"
                  value={form.Title}
                  onChange={(e) => setForm((p) => ({ ...p, Title: e.target.value }))}
                  placeholder="e.g. Seat Registrations Closing Soon for Cloud Lab"
                  required
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">Details *</label>
                <textarea
                  rows={5}
                  value={form.Content}
                  onChange={(e) => setForm((p) => ({ ...p, Content: e.target.value }))}
                  placeholder="Write announcement body..."
                  required
                  className="adm-textarea"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="adm-btn-primary flex-1 py-2.5 disabled:opacity-50"
                >
                  {sending ? 'Saving...' : editingId ? 'Update Live' : 'Publish Announcement'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ Title: '', Content: '' });
                    }}
                    className="adm-btn-ghost"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
              Loading announcements...
            </div>
          ) : news.length === 0 ? (
            <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
              No announcements published yet.
            </div>
          ) : (
            news.map((item: any, idx: number) => {
              const newsId =
                item.NewsID ||
                item.id ||
                (typeof item.PK === 'string' ? item.PK.replace('NEWS#', '') : `news-${idx}`);
              return (
                <div key={newsId} className="adm-card space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-white font-bold text-sm">
                      {item.Title || item.title}
                    </h4>
                    <span className="text-xs text-[#9494b0] shrink-0">
                      {item.PublishDate
                        ? new Date(item.PublishDate).toLocaleDateString('en-PK')
                        : ''}
                    </span>
                  </div>
                  <p className="text-xs text-[#c7c7da] leading-relaxed">
                    {item.Content || item.content}
                  </p>
                  <div className="flex gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="adm-btn-ghost text-xs py-1 px-3"
                    >
                      ✎ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(newsId)}
                      className="px-3 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/25 text-xs cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
