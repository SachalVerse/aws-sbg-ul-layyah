'use client';

import { useEffect, useState, useCallback } from 'react';

export default function AuditorTab() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/audit');
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-5">
      <div className="adm-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1">Immutable Governance Trail</span>
          <h2 className="text-lg font-extrabold text-white">
            System Audit Logs ({logs.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Tracks admin logins, event approvals, QR ticket dispatches, CMS updates, and gate scanner events.
          </p>
        </div>
        <button type="button" onClick={fetchLogs} className="adm-btn-ghost text-xs">
          ↻ Refresh Logs
        </button>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>Actor</th>
              <th>Target</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-[#9494b0]">
                  Loading audit trail...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-[#9494b0]">
                  No audit entries recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="text-xs text-[#9494b0] whitespace-nowrap">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleString('en-PK', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </td>
                  <td>
                    <span className="adm-badge adm-badge-purple">{log.action}</span>
                  </td>
                  <td className="text-xs font-mono text-white">{log.actor_id || 'system'}</td>
                  <td className="text-xs text-[#c7c7da]">
                    {log.target_type} · <span className="font-mono">{log.target_id}</span>
                  </td>
                  <td className="text-xs text-[#9494b0] font-mono max-w-md truncate">
                    {typeof log.details === 'object'
                      ? JSON.stringify(log.details)
                      : String(log.details || '')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
