'use client';

import { useState, useEffect, useCallback } from 'react';
import ConfirmDialog from './ConfirmDialog';

interface Voucher {
  id: string;
  code: string;
  title: string;
  voucher_type: string;
  discount_pct: number;
  status: 'Available' | 'Assigned' | 'Redeemed' | 'Revoked';
  assigned_to_user_id?: string;
  assigned_to_email?: string;
  assigned_to_name?: string;
  assigned_at?: string;
  expires_at?: string;
  created_at: string;
}

interface TopStudent {
  id: string;
  name: string;
  email: string;
  dept?: string;
  year?: string;
  attended_count: number;
}

export default function VouchersTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [topStudents, setTopStudents] = useState<TopStudent[]>([]);
  const [stats, setStats] = useState({ total: 0, available: 0, assigned: 0, redeemed: 0 });
  const [loading, setLoading] = useState(true);

  // Filter & Search
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  // Bulk Generator Form state
  const [genForm, setGenForm] = useState({
    title: 'AWS Certified Cloud Practitioner 50% Exam Voucher',
    voucher_type: 'AWS_EXAM_50',
    discount_pct: 50,
    count: 10,
    code_prefix: 'AWS-50-LAYYAH-',
    expires_at: '',
  });
  const [generating, setGenerating] = useState(false);

  // Manual Assignment Modal
  const [assignModal, setAssignModal] = useState<Voucher | null>(null);
  const [assignEmail, setAssignEmail] = useState('');
  const [assignName, setAssignName] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Delete target
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchVouchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/vouchers', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setVouchers(data.vouchers || []);
        setStats(data.stats || { total: 0, available: 0, assigned: 0, redeemed: 0 });
        setTopStudents(data.topStudents || []);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  const handleGenerateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          ...genForm,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(`Successfully generated ${data.generatedCount} vouchers.`);
        fetchVouchers();
      } else {
        onMsg(data.error || 'Failed to generate vouchers.');
      }
    } catch {
      onMsg('Error generating vouchers.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSmartAllocate = async (limit: number) => {
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          action: 'bulk_assign_top',
          limitCount: limit,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message);
        fetchVouchers();
      } else {
        onMsg(data.error || 'Allocation error.');
      }
    } catch {
      onMsg('Failed to run smart allocation.');
    }
  };

  const handleAssignSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModal || !assignEmail) return;

    setAssigning(true);
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          action: 'assign',
          voucherId: assignModal.id,
          studentEmail: assignEmail,
          studentName: assignName || assignEmail.split('@')[0],
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(`Assigned ${assignModal.code} to ${assignEmail}.`);
        setAssignModal(null);
        setAssignEmail('');
        setAssignName('');
        fetchVouchers();
      } else {
        onMsg(data.error || 'Assignment failed.');
      }
    } catch {
      onMsg('Network error assigning voucher.');
    } finally {
      setAssigning(false);
    }
  };

  const handleStatusChange = async (voucherId: string, action: 'redeem' | 'revoke') => {
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          action,
          voucherId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message);
        fetchVouchers();
      }
    } catch {
      onMsg('Status update failed.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, voucherId: deleteTarget }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg('Voucher deleted.');
        fetchVouchers();
      }
    } catch {
      onMsg('Delete failed.');
    }
    setDeleteTarget(null);
  };

  const exportCsv = () => {
    if (vouchers.length === 0) {
      onMsg('No vouchers to export.');
      return;
    }

    const headers = [
      'Code',
      'Title',
      'Type',
      'DiscountPct',
      'Status',
      'AssignedToEmail',
      'AssignedToName',
      'CreatedAt',
    ];
    const rows = vouchers.map((v) => [
      v.code,
      `"${v.title.replace(/"/g, '""')}"`,
      v.voucher_type,
      v.discount_pct,
      v.status,
      v.assigned_to_email || '',
      v.assigned_to_name || '',
      v.created_at,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `aws-layyah-vouchers-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onMsg('Exported vouchers to CSV.');
  };

  const copyAvailableCodes = () => {
    const availableCodes = vouchers
      .filter((v) => v.status === 'Available')
      .map((v) => v.code);
    if (availableCodes.length === 0) {
      onMsg('No available vouchers found.');
      return;
    }
    navigator.clipboard.writeText(availableCodes.join('\n'));
    onMsg(`Copied ${availableCodes.length} voucher code(s) to clipboard.`);
  };

  const filteredVouchers = vouchers.filter((v) => {
    const matchesStatus = statusFilter === 'All' ? true : v.status === statusFilter;
    const matchesSearch =
      search === '' ||
      v.code.toLowerCase().includes(search.toLowerCase()) ||
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      (v.assigned_to_email &&
        v.assigned_to_email.toLowerCase().includes(search.toLowerCase())) ||
      (v.assigned_to_name &&
        v.assigned_to_name.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="adm-card adm-card-glow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Exam Vouchers &amp; Cloud Credits Engine
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            AWS Certification Vouchers &amp; Grant Allocation Hub
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Generate official 50%–100% AWS exam vouchers, cloud credit codes, and allocate grants to verified campus builders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button type="button" onClick={exportCsv} className="adm-btn-ghost text-xs">
            📥 Export CSV
          </button>
          <button
            type="button"
            onClick={copyAvailableCodes}
            className="adm-btn-ghost text-xs"
          >
            📋 Copy Available
          </button>
          <button
            type="button"
            onClick={() => handleSmartAllocate(10)}
            className="adm-btn-primary text-xs"
            title="Allocate vouchers to top 10 verified students by attendance"
          >
            🎯 Auto-Allocate Top 10
          </button>
        </div>
      </div>

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            Total Vouchers
          </span>
          <span className="font-extrabold text-2xl text-white mt-1 block">{stats.total}</span>
          <span className="text-[11px] text-[#9494b0]">All generated batches</span>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            Available Codes
          </span>
          <span className="font-extrabold text-2xl text-emerald-400 mt-1 block">
            {stats.available}
          </span>
          <span className="text-[11px] text-[#9494b0]">Ready for distribution</span>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            Assigned Grants
          </span>
          <span className="font-extrabold text-2xl text-[#c9a3ff] mt-1 block">
            {stats.assigned}
          </span>
          <span className="text-[11px] text-[#9494b0]">Locked to builder email</span>
        </div>
        <div className="adm-card">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9494b0] block">
            Redeemed Exams
          </span>
          <span className="font-extrabold text-2xl text-amber-400 mt-1 block">
            {stats.redeemed}
          </span>
          <span className="text-[11px] text-[#9494b0]">Claimed at Pearson VUE</span>
        </div>
      </div>

      {/* Generator + Top Students */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 adm-card space-y-4">
          <h3 className="text-sm font-extrabold text-white">
            ⚡ Bulk Generate Voucher Batch
          </h3>

          <form onSubmit={handleGenerateBatch} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                Voucher Description / Title *
              </label>
              <input
                type="text"
                required
                value={genForm.title}
                onChange={(e) => setGenForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="AWS Certified Cloud Practitioner 50% Exam Voucher"
                className="adm-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Voucher Category
                </label>
                <select
                  value={genForm.voucher_type}
                  onChange={(e) => {
                    const vt = e.target.value;
                    let prefix = 'AWS-50-LAYYAH-';
                    let disc = 50;
                    if (vt === 'AWS_EXAM_100') {
                      prefix = 'AWS-100-LAYYAH-';
                      disc = 100;
                    }
                    if (vt === 'AWS_CREDITS_100') {
                      prefix = 'CREDIT-100-BUILD-';
                      disc = 100;
                    }
                    if (vt === 'FAST_PASS') {
                      prefix = 'VIP-FASTPASS-';
                      disc = 100;
                    }
                    setGenForm((p) => ({
                      ...p,
                      voucher_type: vt,
                      code_prefix: prefix,
                      discount_pct: disc,
                    }));
                  }}
                  className="adm-select w-full"
                >
                  <option value="AWS_EXAM_50">AWS 50% Exam Voucher</option>
                  <option value="AWS_EXAM_100">AWS 100% Full Exam</option>
                  <option value="AWS_CREDITS_100">AWS $100 Cloud Credits</option>
                  <option value="FAST_PASS">Buildathon VIP Fast Pass</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Batch Quantity
                </label>
                <select
                  value={genForm.count}
                  onChange={(e) =>
                    setGenForm((p) => ({
                      ...p,
                      count: parseInt(e.target.value, 10) || 10,
                    }))
                  }
                  className="adm-select w-full"
                >
                  <option value={5}>5 Vouchers</option>
                  <option value={10}>10 Vouchers</option>
                  <option value={25}>25 Vouchers</option>
                  <option value={50}>50 Vouchers</option>
                  <option value={100}>100 Vouchers (Max)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Code Prefix
                </label>
                <input
                  type="text"
                  value={genForm.code_prefix}
                  onChange={(e) =>
                    setGenForm((p) => ({ ...p, code_prefix: e.target.value }))
                  }
                  placeholder="AWS-50-LAYYAH-"
                  className="adm-input font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Expiration (Optional)
                </label>
                <input
                  type="date"
                  value={genForm.expires_at}
                  onChange={(e) =>
                    setGenForm((p) => ({ ...p, expires_at: e.target.value }))
                  }
                  className="adm-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="adm-btn-primary w-full py-2.5 text-xs disabled:opacity-50"
            >
              {generating
                ? 'Generating Voucher Keys...'
                : `⚡ Generate Batch of ${genForm.count} Vouchers`}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 adm-card flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-extrabold text-white">
                Top Active Builders by Verified Attendance
              </h3>
              <span className="adm-badge adm-badge-purple">Priority Qualification</span>
            </div>
            <p className="text-xs text-[#9494b0] mb-4">
              Students with verified QR check-ins across workshops qualify first for subsidized AWS certification vouchers.
            </p>

            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {topStudents.length === 0 ? (
                <div className="p-5 rounded-xl bg-white/[0.025] border border-white/10 text-[#9494b0] text-xs text-center">
                  No verified workshop attendance records yet.
                </div>
              ) : (
                topStudents.map((s, idx) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-white/[0.025] border border-white/10 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-[#9b59f5]/20 text-[#c9a3ff] font-bold text-[11px] flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="truncate">
                        <span className="font-bold text-white block truncate">{s.name}</span>
                        <span className="text-[11px] text-[#9494b0] truncate block">
                          {s.email}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="adm-badge adm-badge-approved">
                        {s.attended_count} Attended
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const firstAvail = vouchers.find((v) => v.status === 'Available');
                          if (!firstAvail) {
                            onMsg('No available vouchers. Generate a batch first!');
                            return;
                          }
                          setAssignModal(firstAvail);
                          setAssignEmail(s.email);
                          setAssignName(s.name);
                        }}
                        className="adm-btn-ghost text-[11px] py-1 px-2.5"
                      >
                        Assign Pass
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {topStudents.length > 0 && (
            <div className="pt-3 border-t border-white/10 flex justify-between items-center text-xs text-[#9494b0]">
              <span>Synced with QR Gate Check-In logs</span>
              <button
                type="button"
                onClick={() => handleSmartAllocate(topStudents.length)}
                className="text-[#c9a3ff] hover:text-white font-bold bg-transparent border-0 cursor-pointer"
              >
                Allocate to all {topStudents.length} eligible builders →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Voucher Ledger Table */}
      <div className="adm-card space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="uol-filter-bar">
            {['All', 'Available', 'Assigned', 'Redeemed', 'Revoked'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`uol-filter-pill ${statusFilter === st ? 'active' : ''}`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, or email..."
              className="adm-input text-xs"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-[#9494b0]">Loading vouchers...</div>
        ) : filteredVouchers.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#9494b0]">
            No vouchers match the selected filter.
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Voucher Code</th>
                  <th>Type &amp; Discount</th>
                  <th>Status</th>
                  <th>Assigned Recipient</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVouchers.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#c9a3ff]">{v.code}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(v.code);
                            onMsg(`Copied ${v.code}`);
                          }}
                          className="text-[#9494b0] hover:text-white bg-transparent border-0 cursor-pointer text-xs"
                          title="Copy Code"
                        >
                          📋
                        </button>
                      </div>
                    </td>

                    <td>
                      <div className="text-xs font-semibold text-white">{v.title}</div>
                      <span className="text-[10px] text-[#9494b0] uppercase font-mono">
                        {v.voucher_type} · {v.discount_pct}% OFF
                      </span>
                    </td>

                    <td>
                      <span
                        className={`adm-badge ${
                          v.status === 'Available'
                            ? 'adm-badge-approved'
                            : v.status === 'Assigned'
                            ? 'adm-badge-purple'
                            : v.status === 'Redeemed'
                            ? 'adm-badge-pending'
                            : 'adm-badge-rejected'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>

                    <td>
                      {v.assigned_to_email ? (
                        <div>
                          <span className="text-white font-semibold text-xs block">
                            {v.assigned_to_name || v.assigned_to_email}
                          </span>
                          <span className="text-[11px] text-[#9494b0]">
                            {v.assigned_to_email}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-[#9494b0]">Unassigned</span>
                      )}
                    </td>

                    <td className="text-xs text-[#9494b0] whitespace-nowrap">
                      {new Date(v.created_at).toLocaleDateString()}
                    </td>

                    <td className="text-right whitespace-nowrap space-x-2">
                      {v.status === 'Available' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAssignModal(v);
                            setAssignEmail('');
                            setAssignName('');
                          }}
                          className="adm-btn-ghost text-xs py-1 px-2.5"
                        >
                          Assign
                        </button>
                      )}
                      {v.status === 'Assigned' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(v.id, 'redeem')}
                          className="adm-btn-ghost text-xs py-1 px-2.5 text-amber-300"
                        >
                          Mark Redeemed
                        </button>
                      )}
                      {v.status !== 'Revoked' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(v.id, 'revoke')}
                          className="adm-btn-ghost text-xs py-1 px-2.5"
                        >
                          Revoke
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scroll-Safe Assign Voucher Modal */}
      {assignModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAssignModal(null)}
        >
          <form
            onSubmit={handleAssignSingle}
            onClick={(e) => e.stopPropagation()}
            className="adm-card adm-card-glow p-0 max-w-md w-full max-h-[86vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 bg-[#11111a] flex items-center justify-between shrink-0">
              <div>
                <span className="adm-badge adm-badge-purple mb-1">Assign Grant</span>
                <h3 className="text-base font-extrabold text-white">Assign Voucher Pass</h3>
              </div>
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="adm-btn-ghost px-2.5 py-1 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                <span className="text-[#9494b0] block">Selected Code:</span>
                <span className="font-mono font-bold text-[#c9a3ff] text-sm">
                  {assignModal.code}
                </span>
                <span className="text-[#9494b0] block mt-1">{assignModal.title}</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Student Full Name
                </label>
                <input
                  type="text"
                  value={assignName}
                  onChange={(e) => setAssignName(e.target.value)}
                  placeholder="e.g. Muhammad Ali"
                  className="adm-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Student Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={assignEmail}
                  onChange={(e) => setAssignEmail(e.target.value)}
                  placeholder="student@uol.edu.pk"
                  className="adm-input"
                />
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-white/10 bg-[#11111a] flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="adm-btn-ghost text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assigning}
                className="adm-btn-primary text-xs px-5 py-2 disabled:opacity-50"
              >
                {assigning ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Voucher"
        message="Are you sure you want to delete this voucher code from the ledger?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
