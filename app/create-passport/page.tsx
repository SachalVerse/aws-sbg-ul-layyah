"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const perks = [
  { icon: "🪪", text: "Digital AWS Builder Badge" },
  { icon: "📚", text: "Exclusive Learning Paths" },
  { icon: "🎓", text: "Certification Vouchers" },
  { icon: "🤝", text: "Community & Mentorship" },
  { icon: "🏆", text: "Competitions & Prizes" },
];

export default function CreatePassportPage() {
  const router = useRouter();
  const [form, setForm] = useState({ FullName: "", Email: "", University: "", Department: "", Year: "1st Year" });
  const [status, setStatus] = useState<{ ok?: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          UserID: form.Email.replace(/[^a-zA-Z0-9]/g, "-"),
          Email: form.Email,
          FullName: form.FullName,
          University: form.University,
          Department: form.Department,
          YearOfStudy: form.Year,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ ok: true, msg: "Passport created! Signing you in..." });
        const loginRes = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Email: form.Email }),
        });
        if (loginRes.ok) {
          setTimeout(() => router.push("/dashboard"), 800);
        } else {
          setTimeout(() => router.push("/login"), 1200);
        }
      } else {
        setStatus({ ok: false, msg: data.error || "Something went wrong." });
      }
    } catch {
      setStatus({ ok: false, msg: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#f5f3ef' }}>
      <div className="max-w-5xl mx-auto px-5 py-12">
        <div className="flex justify-center mb-8">
          <Link href="/" className="text-2xl font-bold text-orange">AWS BUILDERS</Link>
        </div>
        <div className="max-w-md mx-auto">
          <div className="card p-8">
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">🛂</div>
              <h1 className="text-2xl font-bold text-text">Create Your Passport</h1>
              <p className="text-sm text-text-muted mt-2">Join the AWS Builders Chapter</p>
            </div>
            {status && (
              <div className={`mb-4 p-3 text-sm text-center font-bold ${status.ok ? 'bg-green text-white' : 'bg-red-500 text-white'}`}>
                {status.msg}
              </div>
            )}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm text-text font-semibold mb-1">Full Name</label>
                <input
                  name="FullName"
                  value={form.FullName}
                  onChange={handleChange}
                  required
                  type="text"
                  placeholder="e.g. Your Full Name"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text placeholder-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm text-text font-semibold mb-1">Email Address</label>
                <input
                  name="Email"
                  value={form.Email}
                  onChange={handleChange}
                  required
                  type="email"
                  placeholder="e.g. student@ul.edu.pk"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text placeholder-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm text-text font-semibold mb-1">University</label>
                <input
                  name="University"
                  value={form.University}
                  onChange={handleChange}
                  required
                  type="text"
                  placeholder="e.g. Your Institution"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text placeholder-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm text-text font-semibold mb-1">Department</label>
                <input
                  name="Department"
                  value={form.Department}
                  onChange={handleChange}
                  required
                  type="text"
                  placeholder="e.g. Computer Science"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text placeholder-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm text-text font-semibold mb-1">Year of Study</label>
                <select name="Year" value={form.Year} onChange={handleChange} className="w-full px-4 py-3 bg-[#f5f3ef] border-3 border-text text-text">
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>Graduate</option>
                </select>
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full text-center">
                {busy ? "CREATING..." : "CREATE PASSPORT"}
              </button>
            </form>
            <p className="text-xs text-text-muted text-center mt-4">
              By creating your passport, you agree to the AWS Builders Chapter code of conduct.
            </p>
          </div>
          <div className="mt-6">
            <div className="card p-6 text-center">
              <h3 className="text-text font-semibold mb-3">What you get:</h3>
              <div className="space-y-2">
                {perks.map((perk) => (
                  <div key={perk.text} className="flex items-center gap-2 text-sm text-text-muted">
                    <span>{perk.icon}</span>
                    <span>{perk.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
