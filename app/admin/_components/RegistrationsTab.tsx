'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';

interface RegEntry {
  id: string;
  event_id: string;
  event_title: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  cnic: string | null;
  university: string | null;
  department: string | null;
  approval_status: 'Pending' | 'Approved' | 'Rejected' | string;
  rejection_reason: string | null;
  ticket_issued: boolean;
  ticket_token: string | null;
  payment_amount: number | null;
  payment_method: string | null;
  payment_slip_url: string | null;
  checked_in_at: string | null;
  created_at: string;
}

export default function RegistrationsTab({ onMsg }: { onMsg: (msg: string) => void }) {
  const [registrations, setRegistrations] = useState<RegEntry[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    checkedIn: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Detail modal & Deletion state
  const [activeEntry, setActiveEntry] = useState<RegEntry | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const url = eventFilter
        ? `/api/admin/registrations?eventId=${encodeURIComponent(eventFilter)}`
        : '/api/admin/registrations';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setRegistrations(data.registrations || []);
        setEvents(data.events || []);
        setMetrics(data.metrics || { total: 0, approved: 0, pending: 0, rejected: 0, checkedIn: 0 });
      }
    } catch {
      onMsg('Error loading registrations.');
    }
    setLoading(false);
  }, [eventFilter, onMsg]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      const matchQ =
        !q ||
        [r.full_name, r.email, r.phone, r.university, r.id, r.cnic].some((v) =>
          String(v || '').toLowerCase().includes(q)
        );
      const matchGender =
        !genderFilter || String(r.gender || '').toLowerCase() === genderFilter.toLowerCase();
      const matchPay =
        !paymentFilter ||
        String(r.payment_method || '').toLowerCase().includes(paymentFilter.toLowerCase());
      const matchStatus =
        !statusFilter ||
        String(r.approval_status || '').toLowerCase() === statusFilter.toLowerCase();
      return matchQ && matchGender && matchPay && matchStatus;
    });
  }, [registrations, search, genderFilter, paymentFilter, statusFilter]);

  const handleApprove = async (entry: RegEntry) => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/events/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: entry.event_id,
          registrationIds: [entry.id],
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message || `Approved ${entry.full_name} & issued QR Ticket!`);
        setActiveEntry(null);
        loadData();
      } else {
        onMsg(data.error || 'Approval failed.');
      }
    } catch {
      onMsg('Network error approving registration.');
    }
    setBusy(false);
  };

  const handleReject = async (entry: RegEntry) => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/events/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: entry.event_id,
          registrationIds: [entry.id],
          reason: rejectReason.trim() || 'Payment receipt could not be verified.',
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(`Rejected ${entry.full_name}.`);
        setShowRejectInput(false);
        setRejectReason('');
        setActiveEntry(null);
        loadData();
      } else {
        onMsg(data.error || 'Rejection failed.');
      }
    } catch {
      onMsg('Network error rejecting registration.');
    }
    setBusy(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((r) => r.id));
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteTargetIds.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/registrations', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationIds: deleteTargetIds }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message || 'Deleted registration(s) successfully.');
        setSelectedIds((prev) => prev.filter((id) => !deleteTargetIds.includes(id)));
        if (activeEntry && deleteTargetIds.includes(activeEntry.id)) {
          setActiveEntry(null);
        }
        setDeleteTargetIds([]);
        loadData();
      } else {
        onMsg(data.error || 'Failed to delete registration(s).');
      }
    } catch {
      onMsg('Network error deleting registration(s).');
    }
    setBusy(false);
  };

  const downloadCSV = () => {
    const headers = [
      '#',
      'Registration ID',
      'Event',
      'Full Name',
      'Email',
      'Phone',
      'Gender',
      'CNIC',
      'University / Org',
      'Department',
      'Payment Method',
      'Fee (PKR)',
      'Receipt URL',
      'Status',
      'Ticket Token',
      'Registered At',
    ];
    const rows = filtered.map((r, i) =>
      [
        i + 1,
        r.id,
        r.event_title || r.event_id,
        r.full_name,
        r.email,
        r.phone || '',
        r.gender || '',
        r.cnic || '',
        r.university || '',
        r.department || '',
        r.payment_method || '',
        r.payment_amount ?? 0,
        r.payment_slip_url || '',
        r.approval_status,
        r.ticket_token || '',
        r.created_at ? new Date(r.created_at).toLocaleString('en-PK') : '',
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`)
    );
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uol-aws-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (status: string) => {
    const s = String(status || '').toLowerCase();
    if (s === 'approved') return 'adm-badge adm-badge-approved';
    if (s === 'rejected') return 'adm-badge adm-badge-rejected';
    return 'adm-badge adm-badge-pending';
  };

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="adm-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
            Total Registrations
          </div>
          <div className="text-3xl font-black text-white mt-1">{metrics.total}</div>
        </div>
        <div className="adm-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
            Confirmed / Approved
          </div>
          <div className="text-3xl font-black text-[#22c55e] mt-1">{metrics.approved}</div>
        </div>
        <div className="adm-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
            Pending Slip Review
          </div>
          <div className="text-3xl font-black text-[#ff9900] mt-1">{metrics.pending}</div>
        </div>
        <div className="adm-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
            Rejected
          </div>
          <div className="text-3xl font-black text-[#f87171] mt-1">{metrics.rejected}</div>
        </div>
        <div className="adm-card col-span-2 lg:col-span-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
            Gate Checked-In
          </div>
          <div className="text-3xl font-black text-[#9b59f5] mt-1">{metrics.checkedIn}</div>
        </div>
      </div>

      {/* Filter & Export Toolbar */}
      <div className="adm-card flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone, CNIC, university..."
          className="adm-input w-full sm:flex-1 sm:min-w-[220px]"
        />

        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="adm-select w-full sm:w-auto"
        >
          <option value="">All Workshops / Events</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>

        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className="adm-select w-full sm:w-auto"
        >
          <option value="">All Genders</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="adm-select w-full sm:w-auto"
        >
          <option value="">All Payments</option>
          <option value="jazzcash">JazzCash</option>
          <option value="easypaisa">Easypaisa</option>
          <option value="bank">Bank / Raast</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="adm-select w-full sm:w-auto"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => setDeleteTargetIds(selectedIds)}
              className="px-3.5 py-2 rounded-lg bg-red-950/80 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 text-xs font-bold cursor-pointer transition-colors"
            >
              🗑 Delete Selected ({selectedIds.length})
            </button>
          )}

          <button type="button" onClick={loadData} className="adm-btn-ghost flex-1 sm:flex-none">
            ↻ Refresh
          </button>

          <button type="button" onClick={downloadCSV} className="adm-btn-primary flex-1 sm:flex-none">
            ⬇ Download CSV
          </button>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th className="w-8">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={toggleSelectAll}
                  className="accent-[#9b59f5]"
                />
              </th>
              <th>#</th>
              <th>ID</th>
              <th>Attendee Name</th>
              <th>Event</th>
              <th>Phone / WhatsApp</th>
              <th>Gender</th>
              <th>University / Org</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Submitted</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={12} className="text-center py-10 text-[#9494b0]">
                  Loading registrations from Neon PostgreSQL...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={12} className="text-center py-10 text-[#9494b0]">
                  No registrations match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((r, idx) => (
                <tr
                  key={r.id}
                  onClick={() => {
                    setActiveEntry(r);
                    setShowRejectInput(false);
                    setRejectReason('');
                  }}
                  className="cursor-pointer"
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r.id)}
                      onChange={() => toggleSelect(r.id)}
                      className="accent-[#9b59f5]"
                    />
                  </td>
                  <td className="text-[#9494b0]">{idx + 1}</td>
                  <td className="text-[#9494b0] font-mono text-xs">{r.id}</td>
                  <td>
                    <div className="font-bold text-white">{r.full_name}</div>
                    <div className="text-xs text-[#9494b0]">{r.email}</div>
                  </td>
                  <td className="text-xs text-[#c9a3ff] font-semibold">
                    {r.event_title || r.event_id}
                  </td>
                  <td className="text-[#c7c7da] text-xs">{r.phone || '—'}</td>
                  <td className="text-xs">{r.gender || '—'}</td>
                  <td>
                    <div className="text-xs text-white">{r.university || '—'}</div>
                    {r.department && (
                      <div className="text-[11px] text-[#9494b0]">{r.department}</div>
                    )}
                  </td>
                  <td>
                    <div className="text-xs font-semibold text-white">
                      {r.payment_method || 'JazzCash'}
                    </div>
                    <div className="text-[11px] text-[#ff9900]">
                      Rs {r.payment_amount ?? 0}
                    </div>
                  </td>
                  <td>
                    <span className={statusBadge(r.approval_status)}>
                      {r.approval_status}
                    </span>
                  </td>
                  <td className="text-xs text-[#9494b0] whitespace-nowrap">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleString('en-PK', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </td>
                  <td className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTargetIds([r.id])}
                      title="Delete user registration"
                      className="px-2.5 py-1 rounded-lg bg-red-950/60 border border-red-500/35 text-xs text-red-300 hover:bg-red-600 hover:text-white font-bold cursor-pointer transition-colors"
                    >
                      🗑 Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 2-Column Detail & Neon S3 Receipt Inspection Modal */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEntry(null);
          }}
        >
          <div className="adm-card adm-card-glow w-full max-w-4xl max-h-[92vh] overflow-y-auto relative p-6 md:p-8">
            <button
              type="button"
              onClick={() => setActiveEntry(null)}
              className="absolute top-4 right-5 text-[#9494b0] hover:text-white text-lg bg-transparent border-0 cursor-pointer"
            >
              ✕
            </button>

            <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pr-8">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  {activeEntry.full_name}
                </h2>
                <p className="text-xs text-[#9494b0] font-mono mt-0.5">
                  {activeEntry.id} · {activeEntry.event_title || activeEntry.event_id}
                </p>
              </div>
              <span className={statusBadge(activeEntry.approval_status)}>
                {activeEntry.approval_status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Column: Details + Approve/Reject Actions */}
              <div className="md:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      Email
                    </div>
                    <div className="text-white mt-0.5 break-all">{activeEntry.email}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      Phone / WhatsApp
                    </div>
                    <div className="text-white mt-0.5">{activeEntry.phone || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      Gender
                    </div>
                    <div className="text-white mt-0.5">{activeEntry.gender || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      CNIC
                    </div>
                    <div className="text-white font-mono mt-0.5">{activeEntry.cnic || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      University / Organization
                    </div>
                    <div className="text-white mt-0.5">{activeEntry.university || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      Department
                    </div>
                    <div className="text-white mt-0.5">{activeEntry.department || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      Payment Method &amp; Amount
                    </div>
                    <div className="text-[#ff9900] font-bold mt-0.5">
                      {activeEntry.payment_method || 'JazzCash'} · Rs{' '}
                      {activeEntry.payment_amount ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
                      QR Ticket Pass
                    </div>
                    <div className="mt-0.5">
                      {activeEntry.ticket_token ? (
                        <a
                          href={`/ticket/${activeEntry.ticket_token}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#c9a3ff] hover:underline"
                        >
                          Open Digital Pass ↗
                        </a>
                      ) : (
                        <span className="text-xs text-[#9494b0]">Issued upon approval</span>
                      )}
                    </div>
                  </div>
                </div>

                {showRejectInput && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 space-y-2.5">
                    <label className="block text-xs font-bold text-red-300">
                      Rejection Reason (sent to attendee):
                    </label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Receipt screenshot unclear or transaction ID mismatch"
                      className="adm-input"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleReject(activeEntry)}
                        className="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-bold cursor-pointer border-0"
                      >
                        {busy ? 'Rejecting...' : 'Confirm Rejection'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRejectInput(false)}
                        className="adm-btn-ghost text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  {activeEntry.approval_status !== 'Approved' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleApprove(activeEntry)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-white font-bold text-sm cursor-pointer border-0 disabled:opacity-50"
                    >
                      {busy ? 'Processing...' : '✓ Approve & Send QR Pass'}
                    </button>
                  )}
                  {activeEntry.approval_status !== 'Rejected' && !showRejectInput && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setShowRejectInput(true)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 font-bold text-sm cursor-pointer"
                    >
                      ✕ Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteTargetIds([activeEntry.id])}
                    className="py-2.5 px-4 rounded-xl bg-red-950/75 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 font-bold text-sm cursor-pointer transition-colors"
                  >
                    🗑 Delete User
                  </button>
                </div>
              </div>

              {/* Right Column: Payment Receipt Preview */}
              <div className="md:col-span-5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0] mb-2">
                  Payment Receipt (Neon S3 `awscheck`)
                </div>
                {activeEntry.payment_slip_url ? (
                  <div className="space-y-2">
                    <a
                      href={activeEntry.payment_slip_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl overflow-hidden border border-white/15 bg-black/40"
                    >
                      <img
                        src={activeEntry.payment_slip_url}
                        alt="Payment Receipt"
                        className="w-full max-h-[380px] object-contain"
                      />
                    </a>
                    <a
                      href={activeEntry.payment_slip_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#c9a3ff] hover:underline inline-block"
                    >
                      Open Full-Size Receipt in New Tab ↗
                    </a>
                  </div>
                ) : (
                  <div className="p-8 rounded-xl border border-dashed border-white/15 text-center text-xs text-[#9494b0]">
                    No payment receipt uploaded for this entry.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTargetIds.length > 0}
        title={
          deleteTargetIds.length === 1
            ? 'Delete User Registration?'
            : `Delete ${deleteTargetIds.length} Selected Registrations?`
        }
        message="This permanently removes the selected registration(s), revokes any issued QR pass, clears attendance logs, and allows the applicant email to register again."
        confirmLabel={busy ? 'Deleting...' : '🗑 Permanently Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTargetIds([])}
      />
    </div>
  );
}
