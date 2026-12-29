'use client';

import { useEffect, useState, useCallback } from 'react';
import ConfirmDialog from './ConfirmDialog';

export default function ScannerTeamTab() {
  const [scanners, setScanners] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'scanner',
    assignedEventIds: [] as string[],
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/scanners', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setScanners(data.scanners || []);
        setEvents(data.events || []);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateScanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/scanners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Scanner volunteer created!');
        setModalOpen(false);
        setForm({
          name: '',
          email: '',
          password: '',
          role: 'scanner',
          assignedEventIds: [],
        });
        loadData();
      } else {
        showToast(data.error || 'Failed to create account');
      }
    } catch {
      showToast('Network error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteScanner = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/scanners', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: deleteTarget }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Volunteer account removed.');
        loadData();
      }
    } catch {
      showToast('Error deleting account');
    }
    setDeleteTarget(null);
  };

  const toggleEventAssignment = (eventId: string) => {
    setForm((p) => ({
      ...p,
      assignedEventIds: p.assignedEventIds.includes(eventId)
        ? p.assignedEventIds.filter((id) => id !== eventId)
        : [...p.assignedEventIds, eventId],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="adm-card adm-card-glow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Gate Operations &amp; Device Permissions
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            Scanner Volunteers &amp; Gate Access Team ({scanners.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Create authorized volunteer accounts, scope event scanning permissions, and monitor active gate scanner devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {toast && <span className="adm-badge adm-badge-purple">{toast}</span>}
          <a
            href="/downloads/aws-sbg-scanner.apk"
            download="aws-sbg-scanner.apk"
            className="adm-btn-ghost text-xs px-3.5 py-2.5 inline-flex items-center gap-1.5"
          >
            📲 Download Scanner APK
          </a>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="adm-btn-primary text-xs px-4 py-2.5"
          >
            + Add Scanner Volunteer
          </button>
        </div>
      </div>

      {/* Scanners Table */}
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Team Member</th>
              <th>Role</th>
              <th>Assigned Events</th>
              <th>Total Scans</th>
              <th>Devices</th>
              <th>Last Active</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#9494b0]">
                  Loading scanner team accounts...
                </td>
              </tr>
            ) : scanners.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#9494b0]">
                  No volunteer accounts created yet.
                </td>
              </tr>
            ) : (
              scanners.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="font-bold text-white">{s.name}</div>
                    <div className="text-xs text-[#9494b0]">{s.email}</div>
                    <div className="text-[10px] text-[#9494b0] font-mono">{s.id}</div>
                  </td>
                  <td>
                    <span
                      className={`adm-badge ${
                        s.role === 'admin' || s.role === 'superadmin'
                          ? 'adm-badge-purple'
                          : s.role === 'event_admin'
                          ? 'adm-badge-pending'
                          : 'adm-badge-approved'
                      }`}
                    >
                      {s.role}
                    </span>
                  </td>
                  <td className="text-xs text-[#c7c7da]">
                    {s.assignedEvents && s.assignedEvents.length > 0 ? (
                      <div className="space-y-0.5">
                        {s.assignedEvents.map((eid: string) => {
                          const ev = events.find((e) => e.id === eid);
                          return (
                            <div key={eid} className="truncate max-w-[220px]">
                              • {ev ? ev.title : eid}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-[#9494b0]">All Events (Unrestricted)</span>
                    )}
                  </td>
                  <td className="text-white font-bold">{s.totalScans}</td>
                  <td className="text-[#9494b0]">{s.deviceCount}</td>
                  <td className="text-xs text-[#9494b0]">
                    {s.lastActiveAt ? new Date(s.lastActiveAt).toLocaleString() : 'Never'}
                  </td>
                  <td className="text-right">
                    {s.role !== 'admin' && s.role !== 'superadmin' && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(s.id)}
                        className="px-3 py-1 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Scroll-Safe Create Volunteer Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreateScanner}
            onClick={(e) => e.stopPropagation()}
            className="adm-card adm-card-glow p-0 max-w-lg w-full max-h-[86vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 bg-[#11111a] flex items-center justify-between shrink-0">
              <div>
                <span className="adm-badge adm-badge-purple mb-1">Volunteer Access</span>
                <h3 className="text-base font-extrabold text-white">
                  Create Scanner Volunteer Account
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="adm-btn-ghost px-2.5 py-1 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">
              <p className="text-xs text-[#9494b0]">
                Authorized volunteers can sign in to the QR Gate Scanner mobile app using these credentials.
              </p>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gate Volunteer Lead"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="adm-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="volunteer@uol.edu.pk"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="adm-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Login Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="adm-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Role &amp; Permissions
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  className="adm-select w-full"
                >
                  <option value="scanner">
                    Scanner Volunteer (Scan Assigned Events Only)
                  </option>
                  <option value="event_admin">
                    Event Admin (Scan &amp; Manage Assigned Events)
                  </option>
                  <option value="admin">Super Admin (Unrestricted System Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Assign To Specific Events (Leave empty for all events)
                </label>
                <div className="max-h-36 overflow-y-auto p-2.5 rounded-xl bg-white/[0.025] border border-white/10 space-y-1.5">
                  {events.map((e) => {
                    const checked = form.assignedEventIds.includes(e.id);
                    return (
                      <label
                        key={e.id}
                        className="flex items-center gap-2.5 cursor-pointer hover:bg-white/5 p-1.5 rounded-lg"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEventAssignment(e.id)}
                          className="accent-[#9b59f5]"
                        />
                        <span className="text-white text-xs truncate">{e.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-white/10 bg-[#11111a] flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="adm-btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="adm-btn-primary text-xs px-5 py-2 disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Scanner Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Remove Volunteer Account"
        message="Are you sure you want to revoke access and remove this scanner volunteer account?"
        confirmLabel="Remove Account"
        onConfirm={confirmDeleteScanner}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
