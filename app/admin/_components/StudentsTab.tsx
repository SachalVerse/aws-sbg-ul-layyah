'use client';

import { useEffect, useState, useCallback } from 'react';
import ConfirmDialog from './ConfirmDialog';

export default function StudentsTab({ adminId, onMsg }: { adminId: string; onMsg: (msg: string) => void }) {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/students', { headers: { 'x-admin-id': adminId } });
      const data = await res.json();
      if (data.success) setStudents(data.students);
    } catch {}
    setLoading(false);
  }, [adminId]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, UserID: deleteTarget }),
      });
      const data = await res.json();
      if (data.success) { onMsg('Student deleted.'); fetchStudents(); }
    } catch { onMsg('Delete failed.'); }
    setDeleteTarget(null);
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Registered Students ({students.length})</h2>
      {loading ? (
        <div className="animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 bg-white/5 border border-white/10" />)}</div>
      ) : students.length === 0 ? (
        <p className="text-gray-500 text-sm">No students registered.</p>
      ) : (
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-gray-500 text-left text-xs uppercase tracking-wider">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Department</th>
                <th className="p-4">Year</th>
                <th className="p-4">Joined</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {students.map((s: any, idx: number) => {
                const studentId = s.UserID || s.id || (typeof s.PK === 'string' ? s.PK.replace('USER#', '') : s.Email) || `student-${idx}`;
                return (
                  <tr key={studentId} className="border-b border-white/5 text-white hover:bg-white/5 transition-colors">
                    <td className="p-4 font-medium">{s.FullName || s.name || '-'}</td>
                    <td className="p-4 text-gray-400">{s.Email || s.email}</td>
                    <td className="p-4 text-gray-400">{s.Department || s.dept || '-'}</td>
                    <td className="p-4 text-gray-400">{s.YearOfStudy || s.year || '-'}</td>
                    <td className="p-4 text-gray-500 text-xs">{s.CreatedAt ? new Date(s.CreatedAt).toLocaleDateString() : '-'}</td>
                    <td className="p-4">
                      <button onClick={() => setDeleteTarget(studentId)} className="text-red-400 hover:text-red-300 text-xs">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog open={deleteTarget !== null} title="Delete Student" message="This will remove the student from the system." onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
