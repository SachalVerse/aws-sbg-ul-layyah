'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import ConfirmDialog from './ConfirmDialog';
import ImagePicker from './ImagePicker';
import type { RegistrationControlCms } from '@/src/lib/public-cms';

export default function EventsTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Global Registration Open / Closed Gate & Button Label Control
  const [regGate, setRegGate] = useState<RegistrationControlCms>({
    isOpen: true,
    openButtonLabel: 'Register Now',
    closedButtonLabel: 'Registration Closed',
    closedMessage:
      'Registration for the current AWS Student Builder workshop cohort is currently closed. Please check back soon or reach out on our WhatsApp Helpdesk for upcoming session dates.',
    heroBackgroundUrl: '/images/uol/uol-1-1792864071770.jpg',
  });
  const [savingGate, setSavingGate] = useState(false);

  // Global JazzCash, Easypaisa, Bank & WhatsApp Verification Settings
  const [paymentSettings, setPaymentSettings] = useState({
    RegistrationFee: 300,
    JazzCashNumber: '03440442160',
    JazzCashAccountName: 'Sachal (AWS Student Builder Group)',
    EasypaisaNumber: '',
    EasypaisaAccountName: '',
    BankName: '',
    BankAccountNumber: '',
    BankAccountTitle: '',
    AdminWhatsappNumber: '03188201502',
  });
  const [savingPayment, setSavingPayment] = useState(false);
  const [testingWa, setTestingWa] = useState(false);
  const [waTestInfo, setWaTestInfo] = useState<any>(null);

  const [form, setForm] = useState({
    EventID: '',
    Title: '',
    Description: '',
    Date: '',
    StartTime: '10:00 AM',
    EndTime: '01:00 PM',
    Venue: 'Main Auditorium, University of Layyah',
    Category: 'WORKSHOP',
    MaxAttendees: 100,
    RegistrationFee: 300,
    JazzCashNumber: '03440442160',
    JazzCashAccountName: 'Sachal (AWS Student Builder Group)',
    AdminWhatsappNumber: '03188201502',
    Status: 'Registration Open',
    ImageUrl: '',
    Instructions: 'Please bring your laptop and digital QR ticket for entrance verification.',
  });
  const [sending, setSending] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [togglingEventId, setTogglingEventId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [evRes, cmsRes] = await Promise.all([
        fetch('/api/admin/events', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        fetch('/api/admin/site-content', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
      ]);

      if (evRes?.success) {
        setEvents(evRes.events || []);
        if (evRes.paymentSettings) {
          const ps = evRes.paymentSettings;
          const loadedFee =
            ps.defaultRegistrationFee !== undefined ? Number(ps.defaultRegistrationFee) : 300;
          const loadedJc = ps.jazzcashNumber || '03440442160';
          const loadedJcTitle =
            ps.jazzcashAccountName || 'Sachal (AWS Student Builder Group)';
          const loadedAdminWa = ps.adminWhatsappNumber || '03188201502';

          setPaymentSettings({
            RegistrationFee: loadedFee,
            JazzCashNumber: loadedJc,
            JazzCashAccountName: loadedJcTitle,
            EasypaisaNumber: ps.easypaisaNumber || '',
            EasypaisaAccountName: ps.easypaisaAccountName || '',
            BankName: ps.bankName || '',
            BankAccountNumber: ps.bankAccountNumber || '',
            BankAccountTitle: ps.bankAccountTitle || '',
            AdminWhatsappNumber: loadedAdminWa,
          });

          // Keep the "Create New Event" form synced with saved Admin WhatsApp & Fee settings
          setForm((prev) =>
            prev.EventID
              ? prev
              : {
                  ...prev,
                  RegistrationFee: loadedFee,
                  JazzCashNumber: loadedJc,
                  JazzCashAccountName: loadedJcTitle,
                  AdminWhatsappNumber: loadedAdminWa,
                }
          );
        }
      }

      if (cmsRes?.success && cmsRes.cms?.registration) {
        setRegGate(cmsRes.cms.registration);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function saveRegistrationGate(nextOverride?: Partial<RegistrationControlCms>) {
    const payload = nextOverride ? { ...regGate, ...nextOverride } : regGate;
    if (nextOverride) setRegGate(payload);
    setSavingGate(true);
    try {
      const res = await fetch('/api/admin/site-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          registration: payload,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(
          payload.isOpen
            ? `Registration OPEN live! Purple "${payload.openButtonLabel || 'Register Now'}" button opens the registration form.`
            : `Registration CLOSED live! Clicking purple "${payload.openButtonLabel || 'Register Now'}" button now opens the "${payload.closedButtonLabel || 'Registration Closed'}" popup.`
        );
      } else {
        onMsg(data.error || 'Failed to update registration status.');
      }
    } catch {
      onMsg('Network error saving registration status.');
    }
    setSavingGate(false);
  }

  async function handleToggleEventReg(evt: any) {
    const currentlyClosed = evt.status === 'Registration Closed';
    const nextOpen = currentlyClosed;
    setTogglingEventId(evt.id);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          Action: 'TOGGLE_EVENT_REGISTRATION',
          EventID: evt.id,
          IsOpen: nextOpen,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message || 'Event registration status updated.');
        fetchAll();
      } else {
        onMsg(data.error || 'Failed to toggle event status.');
      }
    } catch {
      onMsg('Network error updating event status.');
    }
    setTogglingEventId(null);
  }

  async function handleSavePaymentSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingPayment(true);
    setWaTestInfo(null);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          Action: 'SAVE_PAYMENT_SETTINGS',
          ...paymentSettings,
          ApplyToAllEvents: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.whatsappTest) setWaTestInfo(data.whatsappTest);
        onMsg(data.message || 'Payment & WhatsApp gateway settings saved.');
        fetchAll();
      } else {
        onMsg(data.error || 'Failed to save payment settings.');
      }
    } catch {
      onMsg('Network error saving payment settings.');
    }
    setSavingPayment(false);
  }

  async function handleTestAdminWhatsApp() {
    setTestingWa(true);
    setWaTestInfo(null);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          Action: 'TEST_ADMIN_WHATSAPP',
          AdminWhatsappNumber: paymentSettings.AdminWhatsappNumber,
        }),
      });
      const data = await res.json();
      if (data.whatsappTest) setWaTestInfo(data.whatsappTest);
      if (data.success) {
        onMsg(data.message || 'Test WhatsApp message sent!');
      } else {
        onMsg(data.error || 'Failed to send test WhatsApp message.');
      }
    } catch {
      onMsg('Network error testing WhatsApp.');
    }
    setTestingWa(false);
  }

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('subfolder', 'event-banners');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.publicUrl) {
        setForm((p) => ({ ...p, ImageUrl: data.publicUrl }));
        onMsg('Event banner uploaded to Neon S3!');
      } else {
        onMsg(data.error || 'Banner upload failed.');
      }
    } catch {
      onMsg('Network error uploading banner.');
    } finally {
      setUploadingBanner(false);
      e.target.value = '';
    }
  }

  const resetForm = () => {
    setForm({
      EventID: '',
      Title: '',
      Description: '',
      Date: '',
      StartTime: '10:00 AM',
      EndTime: '01:00 PM',
      Venue: 'Main Auditorium, University of Layyah',
      Category: 'WORKSHOP',
      MaxAttendees: 100,
      RegistrationFee: paymentSettings.RegistrationFee,
      JazzCashNumber: paymentSettings.JazzCashNumber,
      JazzCashAccountName: paymentSettings.JazzCashAccountName,
      AdminWhatsappNumber: paymentSettings.AdminWhatsappNumber,
      Status: 'Registration Open',
      ImageUrl: '',
      Instructions: 'Please bring your laptop and digital QR ticket for entrance verification.',
    });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.Title.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          ...form,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(
          form.EventID ? 'Event updated live!' : 'New event created & published live!'
        );
        resetForm();
        fetchAll();
      } else {
        onMsg(data.error || 'Save failed.');
      }
    } catch {
      onMsg('Network error saving event.');
    }
    setSending(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/events', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, EventID: deleteTarget }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg('Event and associated records deleted.');
        if (form.EventID === deleteTarget) resetForm();
        fetchAll();
      } else {
        onMsg(data.error || 'Delete failed.');
      }
    } catch {
      onMsg('Network error deleting event.');
    }
    setDeleteTarget(null);
  }

  const handleEdit = (evt: any) => {
    setForm({
      EventID: evt.id,
      Title: evt.title || '',
      Description: evt.description || '',
      Date: evt.date ? new Date(evt.date).toISOString().split('T')[0] : '',
      StartTime: evt.start_time || '10:00 AM',
      EndTime: evt.end_time || '01:00 PM',
      Venue: evt.venue || evt.location || 'University of Layyah',
      Category: evt.category || evt.type || 'WORKSHOP',
      MaxAttendees: evt.max_attendees || 100,
      RegistrationFee:
        evt.registration_fee !== null && evt.registration_fee !== undefined
          ? Number(evt.registration_fee)
          : paymentSettings.RegistrationFee,
      JazzCashNumber: evt.jazzcash_number || paymentSettings.JazzCashNumber || '03440442160',
      JazzCashAccountName:
        evt.jazzcash_account_name ||
        paymentSettings.JazzCashAccountName ||
        'Sachal (AWS Student Builder Group)',
      AdminWhatsappNumber:
        evt.admin_whatsapp_number || paymentSettings.AdminWhatsappNumber || '+923440442160',
      Status: evt.status || 'Registration Open',
      ImageUrl: evt.image_url || '',
      Instructions: evt.instructions || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="adm-card adm-card-glow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Events, Registration Gate &amp; Fee Verification
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            Event Management, Registration Status &amp; Payment Setup
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Open or close public registration, customize button labels &amp; closed notices, manage workshops, and configure JazzCash / WhatsApp verification.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/events" target="_blank" className="adm-btn-ghost text-xs no-underline">
            View `/events` ↗
          </Link>
          <Link href="/register" target="_blank" className="adm-btn-ghost text-xs no-underline">
            Test `/register` ↗
          </Link>
        </div>
      </div>

      {/* 1. GLOBAL REGISTRATION GATE, BUTTON LABEL & CLOSED MESSAGE CONTROL */}
      <div
        className={`adm-card space-y-4 ${
          regGate.isOpen
            ? 'border-emerald-500/35 bg-emerald-500/[0.03]'
            : 'border-amber-500/45 bg-amber-500/[0.05]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`adm-badge ${
                  regGate.isOpen ? 'adm-badge-approved' : 'adm-badge-pending'
                }`}
              >
                {regGate.isOpen ? '🟢 Registration Open' : '🔒 Registration Closed'}
              </span>
              <span className="text-[11px] text-[#9494b0]">
                Controls Navbar, Homepage Hero, Events Page &amp; Registration Modal
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">
              Global Registration Switch, Button Text &amp; Closed Notice
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={savingGate}
              onClick={() => saveRegistrationGate({ isOpen: true })}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
                regGate.isOpen
                  ? 'bg-emerald-500 text-[#07130d] border-emerald-400'
                  : 'bg-white/5 text-[#c7c7da] border-white/10 hover:border-emerald-400/50'
              }`}
            >
              🟢 Set Registration Open
            </button>
            <button
              type="button"
              disabled={savingGate}
              onClick={() => saveRegistrationGate({ isOpen: false })}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all border ${
                !regGate.isOpen
                  ? 'bg-amber-500 text-[#140d02] border-amber-400'
                  : 'bg-white/5 text-[#c7c7da] border-white/10 hover:border-amber-400/50'
              }`}
            >
              🔒 Set Registration Closed
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Purple Register Button Text
            </label>
            <input
              type="text"
              value={regGate.openButtonLabel}
              onChange={(e) =>
                setRegGate((p) => ({ ...p, openButtonLabel: e.target.value }))
              }
              placeholder="Register Now"
              className="adm-input"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Closed Popup Heading
            </label>
            <input
              type="text"
              value={regGate.closedButtonLabel}
              onChange={(e) =>
                setRegGate((p) => ({ ...p, closedButtonLabel: e.target.value }))
              }
              placeholder="Registration Closed"
              className="adm-input"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
              Closed Popup Message
            </label>
            <input
              type="text"
              value={regGate.closedMessage}
              onChange={(e) =>
                setRegGate((p) => ({ ...p, closedMessage: e.target.value }))
              }
              placeholder="Registration is currently closed..."
              className="adm-input"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              disabled={savingGate}
              onClick={() => saveRegistrationGate()}
              className="adm-btn-primary w-full py-2.5 text-xs disabled:opacity-50"
            >
              {savingGate ? 'Saving...' : '💾 Save Gate'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. GLOBAL PAYMENT & WHATSAPP GATEWAY SETTINGS */}
      <div className="adm-card space-y-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1">
            JazzCash · Easypaisa · Bank · WhatsApp Verification
          </span>
          <h3 className="text-sm font-extrabold text-white">
            💳 Default Event Fee &amp; Payment Account Details
          </h3>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Displayed automatically inside the Registration Modal and shared by the WhatsApp AI Helpdesk (`+92 344 0442160`).
          </p>
        </div>

        <form onSubmit={handleSavePaymentSettings} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                Default Fee (PKR) *
              </label>
              <input
                type="number"
                min="0"
                value={paymentSettings.RegistrationFee}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    RegistrationFee: Math.max(0, parseInt(e.target.value, 10) || 0),
                  }))
                }
                className="adm-input font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                JazzCash Number *
              </label>
              <input
                type="text"
                required
                placeholder="03440442160"
                value={paymentSettings.JazzCashNumber}
                onChange={(e) =>
                  setPaymentSettings((p) => ({ ...p, JazzCashNumber: e.target.value }))
                }
                className="adm-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                JazzCash Title *
              </label>
              <input
                type="text"
                required
                placeholder="Sachal (AWS SBG)"
                value={paymentSettings.JazzCashAccountName}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    JazzCashAccountName: e.target.value,
                  }))
                }
                className="adm-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                Admin WhatsApp (Personal) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 03188201502"
                value={paymentSettings.AdminWhatsappNumber}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    AdminWhatsappNumber: e.target.value,
                  }))
                }
                className="adm-input"
              />
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
              <button
                type="submit"
                disabled={savingPayment || testingWa}
                className="adm-btn-primary w-full py-2.5 text-xs disabled:opacity-50"
              >
                {savingPayment ? 'Saving & Sending...' : '💾 Save & Apply Fee'}
              </button>
              <button
                type="button"
                disabled={savingPayment || testingWa}
                onClick={handleTestAdminWhatsApp}
                className="adm-btn-ghost w-full py-2 text-xs font-bold border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-50"
              >
                {testingWa ? 'Sending...' : '📲 Test & Send Pending'}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#9494b0]">
            ℹ️ Bot Sender Number is <strong className="text-white">+92 344 0442160</strong>. Enter your <strong className="text-white">own Admin WhatsApp number</strong> (e.g. <code className="text-[#c9a3ff]">03188201502</code>) above — saving automatically sends a live WhatsApp verification &amp; any pending slips!
          </p>

          {waTestInfo && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                waTestInfo.in24hWindow
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-500/10 border-amber-500/45 text-amber-200'
              }`}
            >
              <div>
                {waTestInfo.in24hWindow ? (
                  <>
                    <strong>✅ Live WhatsApp Delivered to +{waTestInfo.adminPhone}!</strong>{' '}
                    24-hour session is active ({waTestInfo.pendingPushed || 0} pending slip(s) pushed with Approve/Reject buttons).
                  </>
                ) : (
                  <>
                    <strong>⚠️ Action Needed Once Every 24 Hours (Meta Cloud API Rule):</strong>{' '}
                    More than 24h passed since <code className="font-mono">+{waTestInfo.adminPhone}</code> messaged the bot. Click the button on the right to send <strong>&quot;ADMIN&quot;</strong> once and receive all slips instantly!
                  </>
                )}
              </div>
              {!waTestInfo.in24hWindow && waTestInfo.activateUrl && (
                <a
                  href={waTestInfo.activateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-500 text-[#07130d] font-extrabold text-xs shrink-0 no-underline hover:bg-emerald-400 transition-colors"
                >
                  💬 Open WhatsApp &amp; Activate ↗
                </a>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-white/10">
            <div>
              <label className="block text-[11px] text-[#9494b0] mb-1">
                Easypaisa Number (Optional)
              </label>
              <input
                type="text"
                placeholder="Defaults to JazzCash"
                value={paymentSettings.EasypaisaNumber}
                onChange={(e) =>
                  setPaymentSettings((p) => ({ ...p, EasypaisaNumber: e.target.value }))
                }
                className="adm-input text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#9494b0] mb-1">
                Easypaisa Title (Optional)
              </label>
              <input
                type="text"
                placeholder="Account Title"
                value={paymentSettings.EasypaisaAccountName}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    EasypaisaAccountName: e.target.value,
                  }))
                }
                className="adm-input text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#9494b0] mb-1">
                Bank / Raast Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Meezan Bank"
                value={paymentSettings.BankName}
                onChange={(e) =>
                  setPaymentSettings((p) => ({ ...p, BankName: e.target.value }))
                }
                className="adm-input text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#9494b0] mb-1">
                Bank IBAN / Raast ID (Optional)
              </label>
              <input
                type="text"
                placeholder="Account / IBAN"
                value={paymentSettings.BankAccountNumber}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    BankAccountNumber: e.target.value,
                  }))
                }
                className="adm-input text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#9494b0] mb-1">
                Bank Account Title (Optional)
              </label>
              <input
                type="text"
                placeholder="Account Title"
                value={paymentSettings.BankAccountTitle}
                onChange={(e) =>
                  setPaymentSettings((p) => ({
                    ...p,
                    BankAccountTitle: e.target.value,
                  }))
                }
                className="adm-input text-xs"
              />
            </div>
          </div>
        </form>
      </div>

      {/* 3. CREATE / EDIT EVENT + LIVE EVENTS ROSTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Event Editor */}
        <div className="lg:col-span-5 adm-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white">
              {form.EventID ? '✎ Edit Event' : '➕ Create New Event'}
            </h3>
            {form.EventID && (
              <span className="adm-badge adm-badge-purple font-mono">{form.EventID}</span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                Event Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. AWS Cloud & Generative AI Campus Day"
                value={form.Title}
                onChange={(e) => setForm((p) => ({ ...p, Title: e.target.value }))}
                className="adm-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                Event Description
              </label>
              <textarea
                rows={3}
                placeholder="Key learning outcomes, speakers, and hands-on labs..."
                value={form.Description}
                onChange={(e) => setForm((p) => ({ ...p, Description: e.target.value }))}
                className="adm-textarea"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.Date}
                  onChange={(e) => setForm((p) => ({ ...p, Date: e.target.value }))}
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  Category
                </label>
                <select
                  value={form.Category}
                  onChange={(e) => setForm((p) => ({ ...p, Category: e.target.value }))}
                  className="adm-select w-full"
                >
                  <option value="WORKSHOP">WORKSHOP</option>
                  <option value="BUILDATHON">BUILDATHON</option>
                  <option value="TALK">TALK</option>
                  <option value="CERT">CERT</option>
                  <option value="SOCIAL">SOCIAL</option>
                  <option value="SHOWCASE">SHOWCASE</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  Start Time
                </label>
                <input
                  type="text"
                  placeholder="10:00 AM"
                  value={form.StartTime}
                  onChange={(e) => setForm((p) => ({ ...p, StartTime: e.target.value }))}
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  End Time
                </label>
                <input
                  type="text"
                  placeholder="01:00 PM"
                  value={form.EndTime}
                  onChange={(e) => setForm((p) => ({ ...p, EndTime: e.target.value }))}
                  className="adm-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                Venue / Hall Location
              </label>
              <input
                type="text"
                placeholder="Main Auditorium, University of Layyah"
                value={form.Venue}
                onChange={(e) => setForm((p) => ({ ...p, Venue: e.target.value }))}
                className="adm-input"
              />
            </div>

            {/* Event Banner Image Upload / Media Vault Picker */}
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#c9a3ff]">
                  Event Cover Image (Optional)
                </label>
                {form.ImageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, ImageUrl: '' }))}
                    className="text-[11px] text-red-300 hover:underline bg-transparent border-0 cursor-pointer"
                  >
                    Clear Image
                  </button>
                )}
              </div>
              {form.ImageUrl && (
                <div
                  className="h-28 rounded-lg bg-cover bg-center border border-white/10"
                  style={{ backgroundImage: `url(${form.ImageUrl})` }}
                />
              )}
              <input
                type="text"
                value={form.ImageUrl}
                onChange={(e) => setForm((p) => ({ ...p, ImageUrl: e.target.value }))}
                placeholder="Campus default image used if blank, or upload / pick below"
                className="adm-input text-xs"
              />
              <div className="flex flex-wrap gap-2">
                <label className="adm-btn-primary text-xs py-1.5 px-3 cursor-pointer">
                  {uploadingBanner ? 'Uploading...' : '⬆ Upload Banner to S3'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    disabled={uploadingBanner}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="adm-btn-ghost text-xs py-1.5 px-3"
                >
                  🖼️ Pick From Media Vault
                </button>
              </div>
            </div>

            {/* Event Fee & JazzCash Override */}
            <div className="p-3.5 rounded-xl bg-[#9b59f5]/[0.05] border border-[#9b59f5]/25 space-y-3">
              <div className="text-[11px] font-bold text-[#c9a3ff] uppercase tracking-wider">
                💳 Event Fee &amp; Payment Account
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9494b0] mb-1">
                    Fee (PKR, 0 = Free)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.RegistrationFee}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        RegistrationFee: Math.max(0, parseInt(e.target.value, 10) || 0),
                      }))
                    }
                    className="adm-input font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9494b0] mb-1">
                    JazzCash Number
                  </label>
                  <input
                    type="text"
                    value={form.JazzCashNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, JazzCashNumber: e.target.value }))
                    }
                    className="adm-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9494b0] mb-1">
                    Account Title
                  </label>
                  <input
                    type="text"
                    value={form.JazzCashAccountName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, JazzCashAccountName: e.target.value }))
                    }
                    className="adm-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9494b0] mb-1">
                    Admin WhatsApp
                  </label>
                  <input
                    type="text"
                    value={form.AdminWhatsappNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, AdminWhatsappNumber: e.target.value }))
                    }
                    className="adm-input"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  Max Capacity (Seats)
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.MaxAttendees}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      MaxAttendees: parseInt(e.target.value, 10) || 100,
                    }))
                  }
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                  Event Status
                </label>
                <select
                  value={form.Status}
                  onChange={(e) => setForm((p) => ({ ...p, Status: e.target.value }))}
                  className="adm-select w-full"
                >
                  <option value="Registration Open">Registration Open</option>
                  <option value="Registration Closed">Registration Closed</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1">
                Attendee Instructions
              </label>
              <input
                type="text"
                value={form.Instructions}
                onChange={(e) => setForm((p) => ({ ...p, Instructions: e.target.value }))}
                className="adm-input"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={sending}
                className="adm-btn-primary flex-1 py-2.5 text-xs disabled:opacity-50"
              >
                {sending
                  ? 'Saving...'
                  : form.EventID
                  ? '💾 Update Event'
                  : '➕ Create & Publish Event'}
              </button>
              {form.EventID && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="adm-btn-ghost text-xs px-4"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Live Events Roster */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white">
              Live Events &amp; Workshop Roster ({events.length})
            </h3>
            <button
              type="button"
              onClick={fetchAll}
              className="adm-btn-ghost text-xs py-1.5 px-3"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="adm-card h-36 animate-pulse" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="adm-card text-center py-12 text-sm text-[#9494b0]">
              No events found. Create your first workshop or campus event using the form on the left.
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((evt) => {
                const eid = evt.id;
                const totalReg = parseInt(evt.total_registrations || '0', 10);
                const approvedCount = parseInt(evt.approved_count || '0', 10);
                const pendingCount = parseInt(evt.pending_count || '0', 10);
                const checkedInCount = parseInt(evt.checked_in_count || '0', 10);
                const maxAtt = evt.max_attendees || 100;
                const fee =
                  evt.registration_fee !== null && evt.registration_fee !== undefined
                    ? Number(evt.registration_fee)
                    : paymentSettings.RegistrationFee;
                const isClosed = evt.status === 'Registration Closed';

                return (
                  <div
                    key={eid}
                    className="adm-card hover:border-[#9b59f5]/40 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="adm-badge adm-badge-purple">
                            {evt.category || 'WORKSHOP'}
                          </span>
                          <span className="adm-badge adm-badge-pending">
                            {fee > 0 ? `PKR ${fee}` : 'FREE PASS'}
                          </span>
                          <span
                            className={`adm-badge ${
                              evt.status === 'Registration Open'
                                ? 'adm-badge-approved'
                                : isClosed
                                ? 'adm-badge-rejected'
                                : 'adm-badge-purple'
                            }`}
                          >
                            {evt.status || 'Published'}
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold text-white">{evt.title}</h4>
                        <p className="text-xs text-[#9494b0] mt-1">
                          📅 {evt.date ? new Date(evt.date).toLocaleDateString() : 'TBA'} · 📍{' '}
                          {evt.venue || evt.location} · 💳 JazzCash:{' '}
                          <span className="text-white font-semibold">
                            {evt.jazzcash_number || '03440442160'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap shrink-0">
                        <button
                          type="button"
                          disabled={togglingEventId === eid}
                          onClick={() => handleToggleEventReg(evt)}
                          className="adm-btn-ghost text-xs py-1.5 px-3"
                          title={
                            isClosed
                              ? 'Re-open registration for this event'
                              : 'Close registration for this event'
                          }
                        >
                          {togglingEventId === eid
                            ? '...'
                            : isClosed
                            ? '🟢 Open Reg'
                            : '🔒 Close Reg'}
                        </button>
                        <Link
                          href={`/admin/events/${eid}`}
                          className="adm-btn-primary text-xs py-1.5 px-3 no-underline"
                        >
                          Manage &amp; Slips →
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleEdit(evt)}
                          className="adm-btn-ghost text-xs py-1.5 px-3"
                        >
                          ✎ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(eid)}
                          className="px-3 py-1.5 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Event Telemetry Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-white/10 text-center">
                      <div className="p-2.5 rounded-xl bg-white/[0.025] border border-white/10">
                        <span className="text-[10px] font-bold text-[#9494b0] block uppercase">
                          Applications
                        </span>
                        <span className="font-extrabold text-white text-sm">{totalReg}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.025] border border-white/10">
                        <span className="text-[10px] font-bold text-amber-400 block uppercase">
                          Pending
                        </span>
                        <span className="font-extrabold text-amber-400 text-sm">
                          {pendingCount}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.025] border border-white/10">
                        <span className="text-[10px] font-bold text-emerald-400 block uppercase">
                          Approved
                        </span>
                        <span className="font-extrabold text-emerald-400 text-sm">
                          {approvedCount} / {maxAtt}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.025] border border-white/10">
                        <span className="text-[10px] font-bold text-[#c9a3ff] block uppercase">
                          Checked In
                        </span>
                        <span className="font-extrabold text-[#c9a3ff] text-sm">
                          {checkedInCount}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ImagePicker
        open={pickerOpen}
        onPick={(url) => {
          setForm((p) => ({ ...p, ImageUrl: url }));
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Event"
        message="Are you sure you want to permanently delete this event along with its registration and ticket records?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
