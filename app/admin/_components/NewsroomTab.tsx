'use client';

import { useEffect, useState, useCallback } from 'react';

export default function NewsroomTab({ adminId, onMsg }: { adminId: string; onMsg: (msg: string) => void }) {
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

  useEffect(() => { fetchNews(); }, [fetchNews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.Title || !form.Content) return;
    setSending(true);
    try {
      if (editingId) {
        const res = await fetch('/api/admin/news', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ AdminUserID: adminId, NewsID: editingId, Title: form.Title, Content: form.Content }),
        });
        const data = await res.json();
        if (data.success) { onMsg('News updated.'); setForm({ Title: '', Content: '' }); setEditingId(null); fetchNews(); }
      } else {
        const res = await fetch('/api/admin/news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ AdminUserID: adminId, Title: form.Title, Content: form.Content }),
        });
        const data = await res.json();
        if (data.success) { onMsg('News published.'); setForm({ Title: '', Content: '' }); fetchNews(); }
      }
    } catch { onMsg('Operation failed.'); }
    setSending(false);
  }

  function startEdit(item: any) {
    setForm({ Title: item.Title, Content: item.Content });
    setEditingId(item.PK.replace('NEWS#', ''));
  }

  async function handleDelete(newsId: string) {
    try {
      const res = await fetch('/api/admin/news', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, NewsID: newsId }),
      });
      const data = await res.json();
      if (data.success) { onMsg('News deleted.'); fetchNews(); }
    } catch { onMsg('Delete failed.'); }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Newsroom</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 bg-[#1a1a24] border border-white/10">
          <h3 className="text-white font-bold mb-4">{editingId ? 'Edit Article' : 'Publish Announcement'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title</label>
              <input type="text" value={form.Title} onChange={(e) => setForm(p => ({ ...p, Title: e.target.value }))} placeholder="Article title" required
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Content</label>
              <textarea rows={6} value={form.Content} onChange={(e) => setForm(p => ({ ...p, Content: e.target.value }))} placeholder="Write announcement..." required
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={sending}
                className="px-6 py-3 bg-orange text-white font-bold text-sm disabled:opacity-50">
                {sending ? 'Saving...' : editingId ? 'Update' : 'Publish'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setForm({ Title: '', Content: '' }); }} className="px-6 py-3 bg-white/5 text-white text-sm">Cancel</button>
              )}
            </div>
          </form>
        </div>
        <div>
          <h3 className="text-white font-bold mb-4">Published ({news.length})</h3>
          {loading ? (
            <div className="animate-pulse space-y-3">{[1, 2].map((i) => <div key={i} className="h-24 bg-white/5 border border-white/10" />)}</div>
          ) : news.length === 0 ? (
            <p className="text-gray-500 text-sm">No articles published yet.</p>
          ) : (
            <div className="space-y-3">
              {news.map((item: any) => (
                <div key={item.PK} className="p-4 bg-[#1a1a24] border border-white/10 hover:border-white/20 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0 mr-4">
                      <p className="text-white font-semibold text-sm truncate">{item.Title}</p>
                      <p className="text-gray-500 text-xs mt-1 line-clamp-2">{item.Content}</p>
                      <p className="text-gray-600 text-xs mt-2">{item.PublishDate ? new Date(item.PublishDate).toLocaleDateString() : ''}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => startEdit(item)} className="text-xs text-blue-400 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(item.PK.replace('NEWS#', ''))} className="text-xs text-red-400 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
