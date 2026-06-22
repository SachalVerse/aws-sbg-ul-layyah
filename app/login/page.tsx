"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Email: email }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f5f3ef' }}>
      <div className="w-full max-w-md px-5">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-orange">AWS BUILDERS</Link>
          <p className="text-text-muted text-sm mt-2">University of Layyah</p>
        </div>
        <div className="card p-8">
          <h1 className="text-xl font-bold text-text mb-1">Welcome Back</h1>
          <p className="text-sm text-text-muted mb-6">Sign in to access your dashboard</p>
          {error && (
            <div className="bg-red-500 text-white text-sm font-bold px-4 py-3 mb-4">{error}</div>
          )}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm text-text font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="e.g. student@ul.edu.pk"
                className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text placeholder-gray-500"
              />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full text-center">
              {busy ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>
          <p className="text-xs text-text-muted text-center mt-4">
            No passport yet?{" "}
            <Link href="/create-passport" className="text-orange font-bold hover:underline">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
