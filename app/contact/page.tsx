"use client";

import { useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../_components/RevealOnScroll";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ ok: true, msg: "Message sent! We'll get back to you soon." });
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({ ok: false, msg: data.error || "Failed to send." });
      }
    } catch {
      setStatus({ ok: false, msg: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="relative overflow-hidden py-20 md:py-28" style={{
        backgroundImage: 'linear-gradient(rgba(13,13,20,0.85), rgba(13,13,20,0.92)), url(/images/campus.jpg)',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <div className="absolute inset-0 bg-gradient-to-br from-orange/5 via-transparent to-purple/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 w-full px-5 md:px-10">
          <RevealOnScroll>
          <div className="console-badge border-white/20 text-white/80 bg-white/10">GET IN TOUCH</div>
          <div className="flex justify-between gap-10 items-start flex-col lg:flex-row relative z-10 mt-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-[3.2rem] leading-tight tracking-tight text-white font-heading">
                CONTACT
                <br />
                <span className="text-orange">THE CHAPTER</span>
              </h1>
              <p className="text-gray-400 max-w-xl mt-6 leading-relaxed">
                Have questions? Want to join or collaborate? Reach out to the AWS Student Builder Group at University of Layyah.
              </p>
            </div>
            <div className="w-[120px] h-[120px] flex items-center justify-center text-[3rem] border-2 border-orange bg-white/5">
              📬
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-orange text-xs font-bold tracking-widest font-sans">// CONTACT INFO</span>
              <span className="flex-1 h-px bg-black/10" />
            </div>
            <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-6 font-heading">
              FIND US ON CAMPUS
            </h2>
            <div className="space-y-4">
              <div className="card py-4 px-5 flex items-start gap-4">
                <div className="text-xl w-8">📍</div>
                <div>
                  <h3 className="font-semibold text-text">Location</h3>
                  <p className="text-sm text-text-muted">
                    University of Layyah, Katchehry Road<br />Layyah, Punjab, Pakistan
                  </p>
                </div>
              </div>
              <div className="card py-4 px-5 flex items-start gap-4">
                <div className="text-xl w-8">📧</div>
                <div>
                  <h3 className="font-semibold text-text">Email</h3>
                  <p className="text-sm text-text-muted">sbg@ul.edu.pk</p>
                </div>
              </div>
              <div className="card py-4 px-5 flex items-start gap-4">
                <div className="text-xl w-8">🕐</div>
                <div>
                  <h3 className="font-semibold text-text">Meeting Time</h3>
                  <p className="text-sm text-text-muted">Every Saturday, 3:00 PM — CS Lab 2</p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-orange text-xs font-bold tracking-widest font-sans">// SEND A MESSAGE</span>
              <span className="flex-1 h-px bg-black/10" />
            </div>
            <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-6 font-heading">
              DROP US A LINE
            </h2>
            {status && (
              <div className={`mb-4 p-3 text-sm ${status.ok ? 'bg-green text-white' : 'bg-red-500 text-white'}`}>
                {status.msg}
              </div>
            )}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input name="name" value={form.name} onChange={handleChange} required type="text" placeholder="Your Name"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border border-[#15151a] text-text placeholder-gray-500" />
                <input name="email" value={form.email} onChange={handleChange} required type="email" placeholder="Your Email"
                  className="w-full px-4 py-3 bg-[#f5f3ef] border border-[#15151a] text-text placeholder-gray-500" />
              </div>
              <input name="subject" value={form.subject} onChange={handleChange} required type="text" placeholder="Subject"
                className="w-full px-4 py-3 bg-[#f5f3ef] border border-[#15151a] text-text placeholder-gray-500" />
              <textarea name="message" value={form.message} onChange={handleChange} required rows={5} placeholder="Your Message"
                className="w-full px-4 py-3 bg-[#f5f3ef] border border-[#15151a] text-text placeholder-gray-500" />
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? "SENDING..." : "SEND MESSAGE"}
              </button>
            </form>
          </div>
        </div>
      </section>
      </RevealOnScroll>
    </>
  );
}
