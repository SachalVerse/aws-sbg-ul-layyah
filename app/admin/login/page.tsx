'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PurpleChipLogo } from '../../_components/BrandIcons';

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    UserID: 'admin-1',
    Email: 'infosachalsultan@gmail.com',
    Password: 'admin123',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/admin');
      } else {
        setError(data.error || 'Login failed. Verify credentials.');
      }
    } catch {
      setError('Network error connecting to auth service.');
    } finally {
      setBusy(false);
    }
  };

  const fillCredentials = () => {
    setForm({
      UserID: 'admin-1',
      Email: 'infosachalsultan@gmail.com',
      Password: 'admin123',
    });
  };

  return (
    <div className="adm-shell min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="adm-card adm-card-glow w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <PurpleChipLogo size={52} />
          </div>
          <span className="adm-badge adm-badge-purple mb-2">
            Chapter Command Console
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Admin Sign In
          </h1>
          <p className="text-xs text-[#9494b0] mt-1">
            AWS Student Builder Group · University of Layyah
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        {/* Quick Demo Autofill Box */}
        <div className="mb-5 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-[#ff9900] uppercase tracking-wider text-[10px]">
              Chapter Admin Credentials
            </span>
            <button
              type="button"
              onClick={fillCredentials}
              className="text-[11px] font-bold text-[#c9a3ff] hover:text-white underline cursor-pointer bg-transparent border-0"
            >
              Autofill
            </button>
          </div>
          <div className="text-[#9494b0] space-y-0.5 font-mono text-[11px] break-all">
            <div>ID: <strong className="text-white">admin-1</strong></div>
            <div>Email: <strong className="text-white">infosachalsultan@gmail.com</strong></div>
            <div>Pass: <strong className="text-white">admin123</strong></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Admin ID
            </label>
            <input
              type="text"
              value={form.UserID}
              onChange={(e) => setForm((p) => ({ ...p, UserID: e.target.value }))}
              required
              placeholder="admin-1"
              className="adm-input"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              value={form.Email}
              onChange={(e) => setForm((p) => ({ ...p, Email: e.target.value }))}
              required
              placeholder="infosachalsultan@gmail.com"
              className="adm-input"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={form.Password}
              onChange={(e) => setForm((p) => ({ ...p, Password: e.target.value }))}
              required
              placeholder="••••••••"
              className="adm-input"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="adm-btn-primary w-full py-3 text-sm mt-2 disabled:opacity-50"
          >
            {busy ? 'Authenticating...' : 'Sign In to Dashboard →'}
          </button>
        </form>

        <div className="text-center mt-6 pt-4 border-t border-white/10">
          <Link
            href="/"
            className="text-xs font-semibold text-[#9494b0] hover:text-[#c9a3ff] no-underline"
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
