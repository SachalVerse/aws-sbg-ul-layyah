"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ UserID: "", Email: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/admin");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#0d0d14" }}>
      <div className="card p-8 w-full max-w-sm" style={{ background: "#1a1a24", borderColor: "#333" }}>
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🔐</div>
          <h1 className="text-xl font-bold text-white">Admin Login</h1>
          <p className="text-sm text-gray-400 mt-1">AWS Builders Chapter Admin Panel</p>
        </div>
        {error && (
          <div className="mb-4 p-3 text-sm text-red-300 bg-red-900/30 border border-red-800">{error}</div>
        )}
        <div className="mb-4 p-3 text-xs text-gray-500 bg-white/5 border border-white/10">
          <strong className="text-gray-400">Demo:</strong> UserID: <span className="text-orange">admin-001</span> &nbsp;|&nbsp; Email: <span className="text-orange">admin@uol-aws.community</span>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white mb-1">Admin User ID</label>
            <input
              value={form.UserID}
              onChange={(e) => setForm((p) => ({ ...p, UserID: e.target.value }))}
              required
              className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white"
            />
          </div>
          <div>
            <label className="block text-sm text-white mb-1">Email</label>
            <input
              type="email"
              value={form.Email}
              onChange={(e) => setForm((p) => ({ ...p, Email: e.target.value }))}
              required
              className="w-full px-4 py-3 bg-[#0d0d14] border border-gray-700 text-white"
            />
          </div>
          <button type="submit" disabled={busy} className="w-full py-3 bg-orange text-white font-bold disabled:opacity-60">
            {busy ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>
        <div className="text-center mt-4">
          <Link href="/" className="text-sm text-gray-500 hover:text-orange">← Back to site</Link>
        </div>
      </div>
    </div>
  );
}
