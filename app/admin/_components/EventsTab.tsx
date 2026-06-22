'use client';

import { useEffect, useState, useCallback } from 'react';

export default function EventsTab({ adminId, onMsg }: { adminId: string; onMsg: (msg: string) => void }) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ Title: '', Description: '', Date: '', Tag: 'WORKSHOP', Icon: '📅', EventID: '' });
  const [sending, setSending] = useState(false);
  const [expandedRsvps, setExpandedRsvps] = useState<string | null>(null);
  const [rsvpData, setRsvpData] = useState<any[]>([]);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/events/list');
      const data = await res.json();
      if (data.success) setEvents(data.events);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  async function fetchRsvps(eventId: string) {
    if (expandedRsvps === eventId) { setExpandedRsvps(null); return; }
    setExpandedRsvps(eventId);
    setRsvpLoading(true);
    try {
      const res = await fetch(`/api/admin/events/rsvps?eventId=${eventId}`);
      const data = await res.json();
      if (data.success) setRsvpData(data.rsvps);
    } catch {}
    setRsvpLoading(false);
  }

  async function handleCheckIn(eventId: string, userId: string) {
    setCheckingIn(`${eventId}-${userId}`);
    try {
      const res = await fetch('/api/admin/events/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ EventID: eventId, UserID: userId }),
      });
      const data = await res.json();
      if (data.success) {
        setRsvpData((prev) => prev.map((r) => r.UserID === userId ? { ...r, CheckedIn: true, CheckedInAt: new Date().toISOString() } : r));
      }
    } catch {}
    setCheckingIn(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.Title) return;
    setSending(true);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, ...form }),
      });
      const data = await res.json();
      if (data.success) { onMsg('Event saved.'); setForm({ Title: '', Description: '', Date: '', Tag: 'WORKSHOP', Icon: '📅', EventID: '' }); fetchEvents(); }
    } catch { onMsg('Save failed.'); }
    setSending(false);
  }

  async function handleDelete(eventId: string) {
    try {
      const res = await fetch('/api/admin/events', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, EventID: eventId }),
      });
      const data = await res.json();
      if (data.success) { onMsg('Event deleted.'); fetchEvents(); }
    } catch { onMsg('Delete failed.'); }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Events</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 bg-[#1a1a24] border border-white/10">
          <h3 className="text-white font-bold mb-4">{form.EventID ? 'Edit Event' : 'Create Event'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Event ID (leave empty for new)</label>
              <input type="text" value={form.EventID} onChange={(e) => setForm(p => ({ ...p, EventID: e.target.value }))} placeholder="Auto-generated"
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title *</label>
              <input type="text" value={form.Title} onChange={(e) => setForm(p => ({ ...p, Title: e.target.value }))} required
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white text-sm" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea rows={3} value={form.Description} onChange={(e) => setForm(p => ({ ...p, Description: e.target.value }))}
                className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Date</label>
                <input type="text" value={form.Date} onChange={(e) => setForm(p => ({ ...p, Date: e.target.value }))} placeholder="e.g. Weekly"
                  className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white placeholder-gray-500 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tag</label>
                <select value={form.Tag} onChange={(e) => setForm(p => ({ ...p, Tag: e.target.value }))}
                  className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white text-sm">
                  <option>WORKSHOP</option>
                  <option>BUILDATHON</option>
                  <option>TALK</option>
                  <option>CERT</option>
                  <option>SOCIAL</option>
                  <option>SHOWCASE</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={sending} className="px-6 py-3 bg-orange text-white font-bold text-sm disabled:opacity-50">{sending ? 'Saving...' : 'Save Event'}</button>
              {form.EventID && <button type="button" onClick={() => setForm({ Title: '', Description: '', Date: '', Tag: 'WORKSHOP', Icon: '📅', EventID: '' })} className="px-6 py-3 bg-white/5 text-white text-sm">Cancel</button>}
            </div>
          </form>
        </div>
        <div>
          <h3 className="text-white font-bold mb-4">Events ({events.length})</h3>
          {loading ? (
            <div className="animate-pulse space-y-3">{[1, 2].map((i) => <div key={i} className="h-20 bg-white/5 border border-white/10" />)}</div>
          ) : events.length === 0 ? (
            <p className="text-gray-500 text-sm">No events.</p>
          ) : (
            <div className="space-y-3">
              {events.map((evt: any) => {
                const eid = evt.PK.replace('EVENT#', '');
                const isExpanded = expandedRsvps === eid;
                return (
                  <div key={evt.PK}>
                    <div className="p-4 bg-[#1a1a24] border border-white/10 hover:border-white/20 transition-colors">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 mr-4">
                          <span className="text-lg flex-shrink-0">{evt.Icon || '📅'}</span>
                          <span className="text-white font-semibold text-sm truncate">{evt.Title}</span>
                          <span className="text-gray-500 text-xs px-2 py-0.5 bg-white/5 rounded shrink-0">{evt.Tag}</span>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button onClick={() => fetchRsvps(eid)} className="text-xs text-blue-400 hover:underline">{isExpanded ? 'Hide' : 'RSVPs'}</button>
                          <button onClick={() => setForm({ Title: evt.Title, Description: evt.Description || '', Date: evt.Date || '', Tag: evt.Tag || 'WORKSHOP', Icon: evt.Icon || '📅', EventID: eid })} className="text-xs text-orange hover:underline">Edit</button>
                          <button onClick={() => handleDelete(eid)} className="text-xs text-red-400 hover:underline">Delete</button>
                        </div>
                      </div>
                      <p className="text-gray-500 text-xs mt-1.5">{evt.Date}</p>
                    </div>
                    {isExpanded && (
                      <div className="p-4 bg-[#0d0d14] border border-white/5 border-t-0">
                        {rsvpLoading ? (
                          <p className="text-gray-500 text-xs">Loading RSVPs...</p>
                        ) : rsvpData.length === 0 ? (
                          <p className="text-gray-500 text-xs">No RSVPs yet.</p>
                        ) : (
                          <div className="space-y-2">
                            {rsvpData.map((r) => (
                              <div key={r.UserID} className="flex items-center justify-between text-sm py-2 border-b border-white/5 last:border-0">
                                <div className="flex items-center gap-3">
                                  <span className="text-white">{r.FullName || r.UserID}</span>
                                  {r.CheckedIn ? (
                                    <span className="text-green text-xs font-bold bg-green/10 px-2 py-0.5 rounded">✓ CHECKED IN</span>
                                  ) : (
                                    <span className="text-gray-500 text-xs">{r.Status || 'Registered'}</span>
                                  )}
                                </div>
                                {!r.CheckedIn && (
                                  <button onClick={() => handleCheckIn(eid, r.UserID)} disabled={checkingIn === `${eid}-${r.UserID}`}
                                    className="text-xs bg-green text-white font-bold px-3 py-1 rounded disabled:opacity-50 hover:bg-green/80">
                                    {checkingIn === `${eid}-${r.UserID}` ? '...' : 'Check In'}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
