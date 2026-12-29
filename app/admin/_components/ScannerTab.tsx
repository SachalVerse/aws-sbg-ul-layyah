'use client';

import { useState, useEffect } from 'react';
import ConfirmDialog from './ConfirmDialog';

interface EventItem {
  id: string;
  Title?: string;
  title?: string;
  Date?: string;
  date?: string;
  Location?: string;
  location?: string;
  total_registered?: number;
  checked_in_count?: number;
}

interface RsvpItem {
  id?: string;
  RegistrationID?: string;
  UserID: string;
  FullName: string;
  Email: string;
  Department: string;
  YearOfStudy: string;
  University: string;
  Status: string;
  CheckedIn: boolean;
  CheckedInAt: string | null;
}

export default function ScannerTab() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [rsvps, setRsvps] = useState<RsvpItem[]>([]);
  const [, setLoading] = useState<boolean>(true);
  const [loadingRsvps, setLoadingRsvps] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'checked_in' | 'not_checked_in'>('all');
  const [manualId, setManualId] = useState<string>('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [undoUserId, setUndoUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      fetchRsvps(selectedEventId);
    }
  }, [selectedEventId]);

  async function fetchEvents() {
    setLoading(true);
    try {
      const res = await fetch('/api/scanner/events', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.events && data.events.length > 0) {
        setEvents(data.events);
        setSelectedEventId(data.events[0].id);
      }
    } catch {}
    setLoading(false);
  }

  async function fetchRsvps(eventId: string) {
    setLoadingRsvps(true);
    try {
      const res = await fetch(`/api/admin/events/rsvps?eventId=${eventId}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.success && data.rsvps) {
        setRsvps(data.rsvps);
      }
    } catch {}
    setLoadingRsvps(false);
  }

  const notify = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3500);
  };

  async function handleCheckIn(userId: string) {
    if (!selectedEventId) return;
    try {
      const res = await fetch('/api/admin/events/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ EventID: selectedEventId, UserID: userId }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`✓ Marked ${userId} as Checked In`);
        fetchRsvps(selectedEventId);
      } else {
        notify(data.error || 'Check-in failed');
      }
    } catch {
      notify('Network error during check-in');
    }
  }

  async function confirmUndoCheckIn() {
    if (!undoUserId) return;
    try {
      const res = await fetch('/api/admin/events/rsvps', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ EventID: selectedEventId, UserID: undoUserId }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`✓ Reverted check-in for ${undoUserId}`);
        fetchRsvps(selectedEventId);
      }
    } catch {
      notify('Failed to undo check-in');
    }
    setUndoUserId(null);
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualId.trim()) return;
    handleCheckIn(manualId.trim());
    setManualId('');
  }

  function exportCSV() {
    if (rsvps.length === 0) return;
    const headers = [
      'User ID',
      'Full Name',
      'Email',
      'Department',
      'Year',
      'University',
      'Status',
      'Checked In',
      'Checked In At',
    ];
    const rows = rsvps.map((r) => [
      r.UserID,
      `"${r.FullName}"`,
      r.Email,
      r.Department,
      r.YearOfStudy,
      r.University,
      r.Status,
      r.CheckedIn ? 'YES' : 'NO',
      r.CheckedInAt || '',
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_${selectedEventId}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const total = rsvps.length;
  const checkedIn = rsvps.filter((r) => r.CheckedIn).length;
  const remaining = total - checkedIn;
  const percentage = total > 0 ? ((checkedIn / total) * 100).toFixed(1) : '0';

  const filteredRsvps = rsvps.filter((r) => {
    if (filter === 'checked_in' && !r.CheckedIn) return false;
    if (filter === 'not_checked_in' && r.CheckedIn) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.FullName.toLowerCase().includes(q) ||
        r.UserID.toLowerCase().includes(q) ||
        (r.Department || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="adm-card adm-card-glow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Real-Time Gate Attendance &amp; Mobile QR Scanner
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            Event Attendance &amp; Gate Check-In Console
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Synchronized live with the AWS SBG Volunteer Scanner app. Verify and override student gate check-ins in real time.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
            Active Event
          </label>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="adm-select w-full text-xs"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.Title || e.title || e.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && (
        <div className="adm-card py-3 px-4 border-[#9b59f5]/45 bg-[#9b59f5]/10 text-xs font-bold text-[#c9a3ff]">
          {actionMessage}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            Approved Roster
          </span>
          <div className="text-2xl font-extrabold text-white mt-1">{total}</div>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
            Checked In
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">{checkedIn}</div>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
            Remaining Expected
          </span>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">{remaining}</div>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#c9a3ff] block">
            Attendance Rate
          </span>
          <div className="text-2xl font-extrabold text-[#c9a3ff] mt-1">{percentage}%</div>
        </div>
      </div>

      {/* Controls */}
      <div className="adm-card flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="w-full lg:w-72">
          <input
            type="text"
            placeholder="Search student name, ID, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="adm-input text-xs"
          />
        </div>

        <div className="uol-filter-bar">
          {(['all', 'checked_in', 'not_checked_in'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`uol-filter-pill ${filter === f ? 'active' : ''}`}
            >
              {f === 'all'
                ? 'All Approved'
                : f === 'checked_in'
                ? 'Checked In'
                : 'Pending Arrival'}
            </button>
          ))}
        </div>

        <form onSubmit={handleManualSubmit} className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Student Reg / User ID"
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            className="adm-input text-xs w-44"
          />
          <button type="submit" className="adm-btn-primary text-xs">
            Quick Check-In
          </button>
          <button type="button" onClick={exportCSV} className="adm-btn-ghost text-xs">
            📥 Export CSV
          </button>
        </form>
      </div>

      {/* Attendees Table */}
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Registration / User ID</th>
              <th>Academic Details</th>
              <th>Check-In Status</th>
              <th>Timestamp</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loadingRsvps ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#9494b0]">
                  Loading attendance records...
                </td>
              </tr>
            ) : filteredRsvps.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#9494b0]">
                  No attendee records found matching the current filter.
                </td>
              </tr>
            ) : (
              filteredRsvps.map((rsvp, idx) => {
                const rsvpKey =
                  rsvp.UserID ||
                  rsvp.id ||
                  rsvp.RegistrationID ||
                  rsvp.Email ||
                  `rsvp-${idx}`;
                return (
                  <tr key={rsvpKey}>
                    <td>
                      <div className="font-bold text-white">{rsvp.FullName}</div>
                      <div className="text-xs text-[#9494b0]">{rsvp.Email}</div>
                    </td>
                    <td className="font-mono text-xs font-bold text-[#c9a3ff]">
                      {rsvp.UserID}
                    </td>
                    <td className="text-xs text-[#c7c7da]">
                      {rsvp.Department || 'CS & IT'} · {rsvp.YearOfStudy || 'Undergraduate'}
                    </td>
                    <td>
                      {rsvp.CheckedIn ? (
                        <span className="adm-badge adm-badge-approved">✓ Checked In</span>
                      ) : (
                        <span className="adm-badge adm-badge-pending">Pending</span>
                      )}
                    </td>
                    <td className="text-xs font-mono text-[#9494b0]">
                      {rsvp.CheckedInAt
                        ? new Date(rsvp.CheckedInAt).toLocaleTimeString()
                        : '—'}
                    </td>
                    <td className="text-right">
                      {rsvp.CheckedIn ? (
                        <button
                          type="button"
                          onClick={() => setUndoUserId(rsvp.UserID)}
                          className="px-3 py-1 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer"
                        >
                          Undo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCheckIn(rsvp.UserID)}
                          className="adm-btn-primary text-xs py-1.5 px-3"
                        >
                          Check In
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={undoUserId !== null}
        title="Revert Student Check-In"
        message={`Are you sure you want to undo gate check-in for ${undoUserId}?`}
        confirmLabel="Revert Check-In"
        onConfirm={confirmUndoCheckIn}
        onCancel={() => setUndoUserId(null)}
      />
    </div>
  );
}
