'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { PurpleChipLogo } from '@/app/_components/BrandIcons';

interface Registration {
  id: string;
  event_id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  gender?: string | null;
  cnic?: string | null;
  university: string;
  department: string | null;
  degree_program: string | null;
  semester: string | null;
  student_id: string | null;
  approval_status: 'Pending' | 'Approved' | 'Rejected' | 'Waitlisted';
  approved_at: string | null;
  rejection_reason: string | null;
  ticket_issued: boolean;
  ticket_token: string | null;
  email_sent: boolean;
  payment_amount: number | null;
  payment_method: string | null;
  payment_slip_url: string | null;
  payment_tx_id: string | null;
  payment_status: string | null;
  whatsapp_notified: boolean | null;
  checked_in_at: string | null;
  scanner_device_id: string | null;
  is_conflict: boolean;
  created_at: string;
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);

  const [event, setEvent] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    checkedIn: 0,
    ticketsIssued: 0,
    capacity: 100,
  });
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<
    'overview' | 'registrations' | 'approved' | 'rejected' | 'attendance'
  >('registrations');

  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actionBusy, setActionBusy] = useState(false);
  const [toast, setToast] = useState('');

  const [inspectReg, setInspectReg] = useState<Registration | null>(null);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [targetRejectIds, setTargetRejectIds] = useState<string[]>([]);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [targetDeleteIds, setTargetDeleteIds] = useState<string[]>([]);

  const [finalizeModalOpen, setFinalizeModalOpen] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4500);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/events/${eventId}/registrations`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.success) {
        setEvent(data.event);
        setMetrics(data.metrics);
        setRegistrations(data.registrations);
      } else {
        showToast(data.error || 'Failed to load event data');
      }
    } catch {
      showToast('Network error loading event data');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApprove = async (ids: string[]) => {
    if (ids.length === 0) return;
    setActionBusy(true);
    try {
      const res = await fetch('/api/admin/events/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, registrationIds: ids }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setSelectedIds([]);
        setInspectReg(null);
        loadData();
      } else {
        showToast(data.error || 'Approval failed');
      }
    } catch {
      showToast('Network error');
    } finally {
      setActionBusy(false);
    }
  };

  const openRejectDialog = (ids: string[]) => {
    setTargetRejectIds(ids);
    setRejectReason('');
    setInspectReg(null);
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (targetRejectIds.length === 0) return;
    setActionBusy(true);
    try {
      const res = await fetch('/api/admin/events/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          registrationIds: targetRejectIds,
          reason: rejectReason,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setRejectModalOpen(false);
        setSelectedIds([]);
        loadData();
      } else {
        showToast(data.error || 'Rejection failed');
      }
    } catch {
      showToast('Network error');
    } finally {
      setActionBusy(false);
    }
  };

  const openDeleteDialog = (ids: string[]) => {
    if (ids.length === 0) return;
    setTargetDeleteIds(ids);
    setInspectReg(null);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (targetDeleteIds.length === 0) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/admin/events/${eventId}/registrations`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationIds: targetDeleteIds }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Deleted registration(s) successfully.');
        setDeleteModalOpen(false);
        setSelectedIds((prev) => prev.filter((id) => !targetDeleteIds.includes(id)));
        setTargetDeleteIds([]);
        loadData();
      } else {
        showToast(data.error || 'Deletion failed');
      }
    } catch {
      showToast('Network error deleting registration(s)');
    } finally {
      setActionBusy(false);
    }
  };

  const handleFinalize = async () => {
    setFinalizing(true);
    try {
      const res = await fetch('/api/admin/events/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setFinalizeModalOpen(false);
        loadData();
      } else {
        showToast(data.error || 'Finalization failed');
      }
    } catch {
      showToast('Network error during finalization');
    } finally {
      setFinalizing(false);
    }
  };

  const handleManualCheckIn = async (regId: string) => {
    try {
      const res = await fetch('/api/admin/events/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ EventID: eventId, UserID: regId, IsManual: true }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Manual check-in recorded successfully.');
        loadData();
      } else {
        showToast(data.error || 'Check-in failed');
      }
    } catch {
      showToast('Error recording manual check-in');
    }
  };

  const exportCsv = () => {
    const headers = [
      'Registration ID',
      'Name',
      'Email',
      'Phone',
      'Department',
      'Degree',
      'Semester',
      'Roll No',
      'Fee Paid (PKR)',
      'Payment Status',
      'Transaction ID',
      'Approval Status',
      'Ticket Token',
      'Email Sent',
      'Checked In',
      'Check-in Time',
    ];

    const rows = registrations.map((r) => [
      `"${r.id}"`,
      `"${r.full_name}"`,
      `"${r.email}"`,
      `"${r.phone || ''}"`,
      `"${r.department || ''}"`,
      `"${r.degree_program || ''}"`,
      `"${r.semester || ''}"`,
      `"${r.student_id || ''}"`,
      `"${r.payment_amount ?? 0}"`,
      `"${r.payment_status || 'Pending'}"`,
      `"${r.payment_tx_id || ''}"`,
      `"${r.approval_status}"`,
      `"${r.ticket_token || ''}"`,
      `"${r.email_sent ? 'YES' : 'NO'}"`,
      `"${r.checked_in_at ? 'YES' : 'NO'}"`,
      `"${r.checked_in_at ? new Date(r.checked_in_at).toLocaleString() : ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AWS_SBG_${eventId}_Registrations_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (filteredList: Registration[]) => {
    if (selectedIds.length === filteredList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredList.map((r) => r.id));
    }
  };

  const filteredList = registrations
    .filter((r) => {
      if (tab === 'approved') return r.approval_status === 'Approved';
      if (tab === 'rejected') return r.approval_status === 'Rejected';
      if (tab === 'attendance') return Boolean(r.checked_in_at);
      return true;
    })
    .filter((r) => {
      if (!search) return true;
      const term = search.toLowerCase();
      return (
        r.full_name?.toLowerCase().includes(term) ||
        r.email?.toLowerCase().includes(term) ||
        r.id?.toLowerCase().includes(term) ||
        r.department?.toLowerCase().includes(term) ||
        r.payment_tx_id?.toLowerCase().includes(term)
      );
    });

  if (loading) {
    return (
      <div className="adm-shell min-h-screen flex items-center justify-center p-6">
        <div className="adm-card adm-card-glow flex items-center gap-3 text-sm font-semibold text-[#c9a3ff]">
          <span className="w-3 h-3 rounded-full bg-[#9b59f5] animate-ping" />
          Loading Event Operations Console...
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="adm-shell min-h-screen flex items-center justify-center p-6">
        <div className="adm-card space-y-4 text-center max-w-md">
          <p className="text-white font-bold">Event not found.</p>
          <Link href="/admin" className="adm-btn-primary text-xs no-underline inline-flex">
            ← Back to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const attendancePct =
    metrics.approved > 0 ? Math.round((metrics.checkedIn / metrics.approved) * 100) : 0;

  return (
    <div className="adm-shell min-h-screen w-full overflow-x-hidden">
      {/* Sticky Header */}
      <header className="border-b border-white/10 bg-[#0a0a0f]/95 backdrop-blur-md px-4 sm:px-7 py-4 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <PurpleChipLogo size={42} />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <Link
                  href="/admin"
                  className="text-[#c9a3ff] font-semibold hover:underline no-underline"
                >
                  ← Admin Console
                </Link>
                <span className="text-[#9494b0]">/</span>
                <span className="font-mono text-[#9494b0]">{event.id}</span>
              </div>
              <h1 className="text-lg md:text-2xl font-extrabold text-white truncate mt-0.5">
                {event.title}
              </h1>
              <p className="text-xs text-[#9494b0] mt-0.5">
                {event.category} · {new Date(event.date).toLocaleDateString()} ·{' '}
                {event.venue || event.location} ·{' '}
                <span className="text-[#c9a3ff] font-bold">
                  Fee: PKR {event.registration_fee ?? 500}
                </span>{' '}
                (JazzCash: {event.jazzcash_number || '03440442160'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            {toast && <span className="adm-badge adm-badge-purple">✨ {toast}</span>}
            <button
              type="button"
              onClick={() => setFinalizeModalOpen(true)}
              className="adm-btn-primary text-xs px-4 py-2.5"
            >
              ⚡ Finalize &amp; Dispatch QR Passes
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="adm-btn-ghost text-xs px-4 py-2.5"
            >
              📥 Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto p-4 sm:p-7 space-y-6">
        {/* Metrics Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9494b0]">
              Total Applications
            </p>
            <p className="text-2xl font-extrabold text-white mt-1">{metrics.total}</p>
          </div>
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Pending Review
            </p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{metrics.pending}</p>
          </div>
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Approved Seats
            </p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">
              {metrics.approved} / {metrics.capacity}
            </p>
          </div>
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-red-400">
              Rejected
            </p>
            <p className="text-2xl font-extrabold text-red-400 mt-1">{metrics.rejected}</p>
          </div>
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#c9a3ff]">
              Tickets Issued
            </p>
            <p className="text-2xl font-extrabold text-[#c9a3ff] mt-1">
              {metrics.ticketsIssued}
            </p>
          </div>
          <div className="adm-card">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
              Checked In
            </p>
            <p className="text-2xl font-extrabold text-sky-400 mt-1">
              {metrics.checkedIn} ({attendancePct}%)
            </p>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="uol-filter-bar">
          {[
            {
              key: 'registrations',
              label: `🧾 All Registrations & Slips (${registrations.length})`,
            },
            { key: 'approved', label: `✓ Approved (${metrics.approved})` },
            { key: 'rejected', label: `✕ Rejected (${metrics.rejected})` },
            { key: 'attendance', label: `📷 Gate Attendance (${metrics.checkedIn})` },
            { key: 'overview', label: '📊 Event Overview' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key as any);
                setSelectedIds([]);
              }}
              className={`uol-filter-pill ${tab === t.key ? 'active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="adm-card space-y-4">
                <h3 className="font-extrabold text-white text-sm">
                  Event &amp; Payment Configuration
                </h3>
                <p className="text-[#c7c7da] text-sm leading-relaxed">
                  {event.description || 'No description provided.'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-[#9494b0]">Date:</span>
                    <p className="text-white font-bold mt-0.5">
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9494b0]">Venue:</span>
                    <p className="text-white font-bold mt-0.5">
                      {event.venue || event.location}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9494b0]">Registration Fee:</span>
                    <p className="text-[#c9a3ff] font-bold mt-0.5">
                      PKR {event.registration_fee ?? 500}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9494b0]">JazzCash Account:</span>
                    <p className="text-white font-bold mt-0.5">
                      {event.jazzcash_number || '03440442160'} (
                      {event.jazzcash_account_name || 'Sachal'})
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9494b0]">Admin WhatsApp:</span>
                    <p className="text-emerald-400 font-bold mt-0.5">
                      {event.admin_whatsapp_number || '+923440442160'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#9494b0]">Capacity:</span>
                    <p className="text-white font-bold mt-0.5">
                      {event.max_attendees} students
                    </p>
                  </div>
                </div>
              </div>

              <div className="adm-card space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-extrabold text-white text-sm">Attendance Turnout</h3>
                  <span className="text-xs text-[#c9a3ff] font-bold">
                    {attendancePct}% checked in
                  </span>
                </div>
                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#9b59f5] to-emerald-400 transition-all duration-500"
                    style={{ width: `${attendancePct}%` }}
                  />
                </div>
                <p className="text-[#9494b0] text-xs">
                  {metrics.checkedIn} students checked in out of {metrics.approved} approved tickets.
                </p>
              </div>
            </div>

            <div className="adm-card space-y-3">
              <h3 className="font-extrabold text-white text-sm mb-2">Quick Operations</h3>
              <button
                type="button"
                onClick={() => setFinalizeModalOpen(true)}
                className="adm-btn-primary w-full py-2.5 text-xs"
              >
                ⚡ Issue Tickets &amp; Dispatch Emails
              </button>
              <button
                type="button"
                onClick={() => setTab('registrations')}
                className="adm-btn-ghost w-full py-2.5 text-xs"
              >
                🧾 Review Pending Slips ({metrics.pending})
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="adm-btn-ghost w-full py-2.5 text-xs"
              >
                📥 Download Attendance CSV
              </button>
            </div>
          </div>
        )}

        {/* Registrations & Attendance Table */}
        {tab !== 'overview' && (
          <div className="space-y-4">
            <div className="adm-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 py-3.5 px-4">
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search name, email, TID, roll no..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="adm-input text-xs w-full sm:w-72"
                />
                <span className="text-xs text-[#9494b0]">
                  Showing {filteredList.length} of {registrations.length}
                </span>
              </div>

              {selectedIds.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="adm-badge adm-badge-purple">
                    {selectedIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedIds)}
                    disabled={actionBusy}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-[#07130d] font-bold text-xs cursor-pointer border-0 disabled:opacity-50"
                  >
                    ✓ Approve &amp; Send QR Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => openRejectDialog(selectedIds)}
                    disabled={actionBusy}
                    className="px-3.5 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold text-xs cursor-pointer border-0 disabled:opacity-50"
                  >
                    ✕ Reject Selected
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeleteDialog(selectedIds)}
                    disabled={actionBusy}
                    className="px-3.5 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 font-bold text-xs cursor-pointer transition-colors disabled:opacity-50"
                  >
                    🗑 Delete Selected
                  </button>
                </div>
              )}
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th className="w-8">
                      <input
                        type="checkbox"
                        checked={
                          selectedIds.length > 0 &&
                          selectedIds.length === filteredList.length
                        }
                        onChange={() => toggleSelectAll(filteredList)}
                        className="accent-[#9b59f5]"
                      />
                    </th>
                    <th>Applicant</th>
                    <th>Contact / WhatsApp</th>
                    <th>Academic Info</th>
                    <th>Payment Slip / Fee</th>
                    <th>Status</th>
                    <th>Ticket</th>
                    <th>Attendance</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-[#9494b0]">
                        No registrations found matching this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((reg) => {
                      const isSelected = selectedIds.includes(reg.id);
                      const feePaid = Number(reg.payment_amount ?? 0);
                      const hasSlip = Boolean(reg.payment_slip_url);

                      return (
                        <tr key={reg.id}>
                          <td>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(reg.id)}
                              className="accent-[#9b59f5]"
                            />
                          </td>
                          <td>
                            <div className="font-bold text-white">{reg.full_name}</div>
                            <div className="text-[10px] text-[#9494b0] font-mono">
                              {reg.id}
                            </div>
                          </td>
                          <td>
                            <div className="text-xs text-[#c7c7da]">{reg.email}</div>
                            {reg.phone && (
                              <div className="text-[11px] text-emerald-400">
                                📱 {reg.phone}
                              </div>
                            )}
                          </td>
                          <td className="text-xs text-[#c7c7da]">
                            <div>
                              {reg.department || 'CS & IT'} · {reg.semester || 'Undergrad'}
                            </div>
                            {reg.student_id && (
                              <div className="text-[10px] text-[#9494b0]">
                                ID: {reg.student_id}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="flex items-center gap-2.5">
                              {hasSlip ? (
                                <button
                                  type="button"
                                  onClick={() => setInspectReg(reg)}
                                  className="w-11 h-11 rounded-lg border border-[#9b59f5]/45 bg-black overflow-hidden shrink-0 cursor-pointer p-0"
                                  title="Inspect payment receipt"
                                >
                                  <img
                                    src={reg.payment_slip_url!}
                                    alt="Payment Slip"
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ) : (
                                <span className="w-11 h-11 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center text-[#9494b0] text-[10px]">
                                  N/A
                                </span>
                              )}

                              <div className="text-xs">
                                <div className="font-bold text-[#c9a3ff]">
                                  {feePaid > 0 ? `PKR ${feePaid}` : 'FREE'}
                                </div>
                                {reg.payment_tx_id && (
                                  <div className="text-[10px] text-[#9494b0] truncate max-w-[120px]">
                                    TID: {reg.payment_tx_id}
                                  </div>
                                )}
                                {hasSlip && (
                                  <button
                                    type="button"
                                    onClick={() => setInspectReg(reg)}
                                    className="text-[11px] text-[#c9a3ff] underline hover:text-white bg-transparent border-0 cursor-pointer p-0"
                                  >
                                    View Slip
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`adm-badge ${
                                reg.approval_status === 'Approved'
                                  ? 'adm-badge-approved'
                                  : reg.approval_status === 'Rejected'
                                  ? 'adm-badge-rejected'
                                  : 'adm-badge-pending'
                              }`}
                            >
                              {reg.approval_status}
                            </span>
                          </td>
                          <td className="text-xs">
                            {reg.ticket_token ? (
                              <div>
                                <a
                                  href={`/ticket/${reg.ticket_token}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#c9a3ff] font-mono hover:underline"
                                >
                                  {reg.ticket_token} ↗
                                </a>
                                <div className="text-[10px] text-[#9494b0]">
                                  {reg.email_sent ? '✓ Sent (WA + Email)' : '✓ Issued'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#9494b0]">Not issued</span>
                            )}
                          </td>
                          <td className="text-xs">
                            {reg.checked_in_at ? (
                              <div>
                                <span className="text-emerald-400 font-bold">
                                  ✓ Checked In
                                </span>
                                <div className="text-[10px] text-[#9494b0]">
                                  {new Date(reg.checked_in_at).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#9494b0]">Absent</span>
                            )}
                          </td>
                          <td className="text-right space-x-2 whitespace-nowrap">
                            {reg.approval_status !== 'Approved' && (
                              <button
                                type="button"
                                onClick={() => handleApprove([reg.id])}
                                disabled={actionBusy}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-300 hover:bg-emerald-500/25 font-bold cursor-pointer"
                              >
                                ✓ Approve
                              </button>
                            )}

                            {reg.approval_status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => openRejectDialog([reg.id])}
                                disabled={actionBusy}
                                className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/35 text-xs text-red-300 hover:bg-red-500/25 font-bold cursor-pointer"
                              >
                                ✕ Reject
                              </button>
                            )}

                            {reg.approval_status === 'Approved' && !reg.checked_in_at && (
                              <button
                                type="button"
                                onClick={() => handleManualCheckIn(reg.id)}
                                className="adm-btn-ghost text-xs py-1 px-2.5"
                              >
                                Check In
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openDeleteDialog([reg.id])}
                              disabled={actionBusy}
                              title="Permanently delete this user registration"
                              className="px-2.5 py-1 rounded-lg bg-red-950/60 border border-red-500/35 text-xs text-red-300 hover:bg-red-600 hover:text-white font-bold cursor-pointer transition-colors"
                            >
                              🗑 Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Scroll-Safe Payment Slip Inspection Modal */}
      {inspectReg && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setInspectReg(null)}
        >
          <div
            className="adm-card adm-card-glow p-0 max-w-lg w-full max-h-[86vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-white/10 bg-[#11111a] flex items-center justify-between shrink-0">
              <div>
                <span className="adm-badge adm-badge-purple mb-1">
                  Payment Receipt Verification
                </span>
                <h3 className="text-base font-extrabold text-white">
                  {inspectReg.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectReg(null)}
                className="adm-btn-ghost px-2.5 py-1 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-white/[0.025] border border-white/10 text-xs">
                <div>
                  <span className="text-[#9494b0]">Fee Amount:</span>
                  <p className="text-[#c9a3ff] font-bold">
                    PKR {inspectReg.payment_amount ?? 0} (
                    {inspectReg.payment_method || 'JazzCash'})
                  </p>
                </div>
                <div>
                  <span className="text-[#9494b0]">Transaction ID:</span>
                  <p className="text-white font-bold font-mono">
                    {inspectReg.payment_tx_id || 'Not provided'}
                  </p>
                </div>
                <div>
                  <span className="text-[#9494b0]">WhatsApp:</span>
                  <p className="text-emerald-400 font-bold">
                    {inspectReg.phone || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-[#9494b0]">Email:</span>
                  <p className="text-white truncate">{inspectReg.email}</p>
                </div>
              </div>

              {inspectReg.payment_slip_url ? (
                <div className="rounded-xl border border-white/15 bg-black p-2 flex justify-center">
                  <img
                    src={inspectReg.payment_slip_url}
                    alt="Payment Transcript"
                    className="max-h-[360px] object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="p-8 text-center text-[#9494b0] rounded-xl border border-dashed border-white/15 text-xs">
                  No payment slip image uploaded for this registration.
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-white/10 bg-[#11111a] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => openDeleteDialog([inspectReg.id])}
                className="px-3.5 py-2 rounded-lg bg-red-950/70 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 text-xs font-bold cursor-pointer transition-colors"
              >
                🗑 Delete User
              </button>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setInspectReg(null)}
                  className="adm-btn-ghost text-xs px-4 py-2"
                >
                  Close
                </button>
                {inspectReg.approval_status !== 'Rejected' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => openRejectDialog([inspectReg.id])}
                    className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer border-0"
                  >
                    ✕ Reject Slip
                  </button>
                )}
                {inspectReg.approval_status !== 'Approved' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleApprove([inspectReg.id])}
                    className="adm-btn-primary text-xs px-4 py-2"
                  >
                    {actionBusy ? 'Verifying...' : '✓ Verify & Issue QR Pass'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Finalize Modal */}
      {finalizeModalOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setFinalizeModalOpen(false)}
        >
          <div
            className="adm-card adm-card-glow max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="adm-badge adm-badge-purple mb-1.5">Batch Dispatch</span>
              <h3 className="text-base font-extrabold text-white">
                Finalize Approved Registrations
              </h3>
              <p className="text-xs text-[#9494b0] mt-1.5 leading-relaxed">
                Generate digital QR admission passes for all approved applicants and send ticket links via Email &amp; WhatsApp.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#9494b0]">Total Approved:</span>
                <span className="font-bold text-emerald-400">{metrics.approved}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9494b0]">Already Issued:</span>
                <span className="font-bold text-[#c9a3ff]">{metrics.ticketsIssued}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9494b0]">Pending Dispatch:</span>
                <span className="font-bold text-amber-400">
                  {Math.max(0, metrics.approved - metrics.ticketsIssued)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setFinalizeModalOpen(false)}
                className="adm-btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={finalizing || metrics.approved === 0}
                onClick={handleFinalize}
                className="adm-btn-primary text-xs px-4 py-2 disabled:opacity-50"
              >
                {finalizing ? 'Dispatching...' : 'Confirm & Dispatch Tickets'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setRejectModalOpen(false)}
        >
          <div
            className="adm-card adm-card-glow max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="adm-badge adm-badge-rejected mb-1.5">
                Reject Registration ({targetRejectIds.length})
              </span>
              <h3 className="text-base font-extrabold text-white">
                Provide Rejection Reason
              </h3>
              <p className="text-xs text-[#9494b0] mt-1">
                Optional note sent to the applicant explaining why their registration or slip was declined.
              </p>
            </div>

            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Unclear payment receipt / Event capacity reached"
              className="adm-textarea text-xs"
            />

            <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="adm-btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer border-0"
              >
                {actionBusy ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete User / Registration Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div
            className="adm-card adm-card-glow max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <span className="adm-badge adm-badge-rejected mb-1.5">
                Permanent Deletion ({targetDeleteIds.length})
              </span>
              <h3 className="text-base font-extrabold text-white">
                {targetDeleteIds.length === 1
                  ? 'Delete Applicant Registration?'
                  : `Delete ${targetDeleteIds.length} Selected Registrations?`}
              </h3>
              <p className="text-xs text-[#c7c7da] mt-1.5 leading-relaxed">
                This will permanently remove the selected user registration(s) from this event, revoke any issued QR admission ticket, clear gate check-in records, and free up their email address so they can submit a new registration if needed.
              </p>
            </div>

            {targetDeleteIds.length === 1 && (() => {
              const targetReg = registrations.find((r) => r.id === targetDeleteIds[0]);
              if (!targetReg) return null;
              return (
                <div className="p-3.5 rounded-xl bg-red-500/[0.07] border border-red-500/25 text-xs space-y-1">
                  <div className="font-bold text-white">{targetReg.full_name}</div>
                  <div className="text-[#c7c7da]">{targetReg.email}</div>
                  <div className="font-mono text-[11px] text-[#9494b0]">{targetReg.id}</div>
                </div>
              );
            })()}

            <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="adm-btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer border-0 disabled:opacity-50"
              >
                {actionBusy ? 'Deleting...' : '🗑 Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
