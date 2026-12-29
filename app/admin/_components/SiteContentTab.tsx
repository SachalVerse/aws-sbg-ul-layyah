'use client';

import React, { useCallback, useEffect, useState } from 'react';
import ImagePicker from './ImagePicker';
import type {
  AgendaItem,
  ContactCms,
  RegistrationControlCms,
  SponsorsCms,
} from '@/src/lib/public-cms';

export default function SiteContentTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [section, setSection] = useState<
    'registration' | 'agenda' | 'sponsors' | 'contact'
  >('registration');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [registration, setRegistration] = useState<RegistrationControlCms>({
    isOpen: true,
    openButtonLabel: 'Register Now',
    closedButtonLabel: 'Registration Closed',
    closedMessage:
      'Registration for the current AWS Student Builder workshop cohort is currently closed. Please check back soon or reach out on our WhatsApp Helpdesk for upcoming session dates.',
    heroBackgroundUrl: '/images/uol/uol-1-1792864071770.jpg',
  });
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [sponsors, setSponsors] = useState<SponsorsCms>({
    titleSponsorName: '',
    titleSponsorTier: '',
    titleSponsorDescription: '',
    titleSponsorUrl: '',
    partners: [],
    showChiefGuest: true,
    chiefGuestName: '',
    chiefGuestRole: '',
    chiefGuestOrg: '',
    chiefGuestBio: '',
    chiefGuestImage: '/images/uol/uol-3-1792864207423.jpg',
  });
  const [newPartner, setNewPartner] = useState('');
  const [contact, setContact] = useState<ContactCms>({
    email: '',
    whatsapp: '',
    venue: '',
    city: '',
    linkedinUrl: '',
    instagramUrl: '',
    githubUrl: '',
    meetupUrl: '',
    heroTagline: '',
  });

  const loadCms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-content', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.cms) {
        if (data.cms.registration) setRegistration(data.cms.registration);
        setAgenda(data.cms.agenda || []);
        setSponsors(data.cms.sponsors);
        setContact(data.cms.contact);
      }
    } catch {
      onMsg('Failed to load site content.');
    }
    setLoading(false);
  }, [onMsg]);

  useEffect(() => {
    loadCms();
  }, [loadCms]);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          registration,
          agenda,
          sponsors,
          contact,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message || 'Site content published live!');
      } else {
        onMsg(data.error || 'Failed to save.');
      }
    } catch {
      onMsg('Network error saving site content.');
    }
    setSaving(false);
  };

  const addAgendaRow = () => {
    setAgenda((prev) => [
      ...prev,
      {
        id: `ag-${Date.now()}`,
        time: '03:00 PM – 03:45 PM',
        title: 'New Technical Session',
        speaker: 'Guest Speaker',
        track: 'Main Auditorium',
        badge: 'Workshop',
      },
    ]);
  };

  const updateAgendaRow = (idx: number, field: keyof AgendaItem, val: string) => {
    setAgenda((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const removeAgendaRow = (idx: number) => {
    setAgenda((prev) => prev.filter((_, i) => i !== idx));
  };

  const addPartner = () => {
    if (!newPartner.trim()) return;
    setSponsors((p) => ({
      ...p,
      partners: [...p.partners, newPartner.trim()],
    }));
    setNewPartner('');
  };

  const removePartner = (idx: number) => {
    setSponsors((p) => ({
      ...p,
      partners: p.partners.filter((_, i) => i !== idx),
    }));
  };

  if (loading) {
    return (
      <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
        Loading live Website CMS from Neon PostgreSQL...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Save Button */}
      <div className="adm-card adm-card-glow flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Live Public Website CMS · Zero Redeploy Needed
          </span>
          <h2 className="text-lg font-extrabold text-white">
            Registration Gate, Event Agenda, Sponsors &amp; Contact Channels
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Changes saved here immediately update the Homepage (`/`), `/events`, `/contact`, Navbar, and Footer.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveAll}
          className="adm-btn-primary px-5 py-2.5 text-sm disabled:opacity-50"
        >
          {saving ? 'Publishing...' : '💾 Publish Changes Live'}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="uol-filter-bar">
        {[
          {
            key: 'registration',
            label: registration.isOpen
              ? '🟢 Registration Gate & Hero Bg'
              : '🔒 Registration Closed & Hero Bg',
          },
          { key: 'agenda', label: `🗓️ Event Agenda (${agenda.length})` },
          { key: 'sponsors', label: '🤝 Sponsors, Partners & Chief Guest' },
          { key: 'contact', label: '📞 Contact, Socials & Hero Tagline' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSection(t.key as any)}
            className={`uol-filter-pill ${section === t.key ? 'active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 0. REGISTRATION GATE & STATIC HERO BACKGROUND */}
      {section === 'registration' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="adm-card space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Public Registration Button &amp; Closed Message
                </h3>
                <p className="text-xs text-[#9494b0] mt-0.5">
                  Control whether students can submit registrations and customize what the Register button displays.
                </p>
              </div>
              <span
                className={`adm-badge ${
                  registration.isOpen ? 'adm-badge-approved' : 'adm-badge-pending'
                }`}
              >
                {registration.isOpen ? 'OPEN' : 'CLOSED'}
              </span>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setRegistration((p) => ({ ...p, isOpen: true }))}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold cursor-pointer border transition-all ${
                  registration.isOpen
                    ? 'bg-emerald-500 text-[#07130d] border-emerald-400'
                    : 'bg-white/5 text-[#c7c7da] border-white/10'
                }`}
              >
                🟢 Registration Open
              </button>
              <button
                type="button"
                onClick={() => setRegistration((p) => ({ ...p, isOpen: false }))}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold cursor-pointer border transition-all ${
                  !registration.isOpen
                    ? 'bg-amber-500 text-[#140d02] border-amber-400'
                    : 'bg-white/5 text-[#c7c7da] border-white/10'
                }`}
              >
                🔒 Registration Closed
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">
                  Purple Register Button Text
                </label>
                <input
                  type="text"
                  value={registration.openButtonLabel}
                  onChange={(e) =>
                    setRegistration((p) => ({ ...p, openButtonLabel: e.target.value }))
                  }
                  placeholder="Register Now"
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">
                  Closed Popup Heading
                </label>
                <input
                  type="text"
                  value={registration.closedButtonLabel}
                  onChange={(e) =>
                    setRegistration((p) => ({
                      ...p,
                      closedButtonLabel: e.target.value,
                    }))
                  }
                  placeholder="Registration Closed"
                  className="adm-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">
                Popup Message Shown When Registration Is Closed
              </label>
              <textarea
                rows={3}
                value={registration.closedMessage}
                onChange={(e) =>
                  setRegistration((p) => ({ ...p, closedMessage: e.target.value }))
                }
                className="adm-textarea"
              />
            </div>
          </div>

          <div className="adm-card space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Selected Static Homepage Hero Background
              </h3>
              <p className="text-xs text-[#9494b0] mt-0.5">
                Single high-impact static campus background image shown behind the Homepage Hero (no auto-rotation).
              </p>
            </div>

            <div
              className="h-44 rounded-xl bg-cover bg-center border border-white/15"
              style={{
                backgroundImage: `url(${
                  registration.heroBackgroundUrl || '/images/uol/uol-1-1792864071770.jpg'
                })`,
              }}
            />

            <div className="flex gap-2">
              <input
                type="text"
                value={registration.heroBackgroundUrl}
                onChange={(e) =>
                  setRegistration((p) => ({ ...p, heroBackgroundUrl: e.target.value }))
                }
                className="adm-input text-xs"
              />
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="adm-btn-ghost text-xs shrink-0"
              >
                🖼️ Pick Image
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. AGENDA EDITOR */}
      {section === 'agenda' && (
        <div className="adm-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Session Schedule Rows (Displayed on `/` and `/events`)
            </h3>
            <button type="button" onClick={addAgendaRow} className="adm-btn-primary text-xs">
              + Add Session Slot
            </button>
          </div>

          <div className="space-y-3">
            {agenda.map((row, idx) => (
              <div
                key={row.id}
                className="p-4 rounded-xl bg-white/[0.025] border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-[#9494b0] mb-1">
                    Time Slot
                  </label>
                  <input
                    type="text"
                    value={row.time}
                    onChange={(e) => updateAgendaRow(idx, 'time', e.target.value)}
                    className="adm-input text-xs"
                  />
                </div>
                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold uppercase text-[#9494b0] mb-1">
                    Session Title
                  </label>
                  <input
                    type="text"
                    value={row.title}
                    onChange={(e) => updateAgendaRow(idx, 'title', e.target.value)}
                    className="adm-input text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-[#9494b0] mb-1">
                    Speaker / Host
                  </label>
                  <input
                    type="text"
                    value={row.speaker}
                    onChange={(e) => updateAgendaRow(idx, 'speaker', e.target.value)}
                    className="adm-input text-xs"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-[#9494b0] mb-1">
                    Venue / Lab
                  </label>
                  <input
                    type="text"
                    value={row.track}
                    onChange={(e) => updateAgendaRow(idx, 'track', e.target.value)}
                    className="adm-input text-xs"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="block text-[10px] font-bold uppercase text-[#9494b0] mb-1">
                    Type
                  </label>
                  <select
                    value={row.badge}
                    onChange={(e) => updateAgendaRow(idx, 'badge', e.target.value)}
                    className="adm-select w-full text-xs"
                  >
                    <option value="Keynote">Keynote</option>
                    <option value="Hands-On Lab">Hands-On Lab</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Panel">Panel</option>
                    <option value="Networking">Networking</option>
                    <option value="Break">Break</option>
                  </select>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeAgendaRow(idx)}
                    className="px-3 py-2 rounded-lg bg-red-500/15 text-red-300 border border-red-500/30 text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SPONSORS, PARTNERS & CHIEF GUEST EDITOR */}
      {section === 'sponsors' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="adm-card space-y-4">
            <h3 className="text-sm font-bold text-white">
              Title Partner &amp; Community Collaborators
            </h3>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Title Partner Name</label>
              <input
                type="text"
                value={sponsors.titleSponsorName}
                onChange={(e) =>
                  setSponsors((p) => ({ ...p, titleSponsorName: e.target.value }))
                }
                className="adm-input"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Tier Badge Label</label>
              <input
                type="text"
                value={sponsors.titleSponsorTier}
                onChange={(e) =>
                  setSponsors((p) => ({ ...p, titleSponsorTier: e.target.value }))
                }
                className="adm-input"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Partner Description</label>
              <textarea
                rows={3}
                value={sponsors.titleSponsorDescription}
                onChange={(e) =>
                  setSponsors((p) => ({ ...p, titleSponsorDescription: e.target.value }))
                }
                className="adm-textarea"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1.5">
                Community Partner Pills ({sponsors.partners.length})
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newPartner}
                  onChange={(e) => setNewPartner(e.target.value)}
                  placeholder="Add partner university, society, or company..."
                  className="adm-input"
                />
                <button type="button" onClick={addPartner} className="adm-btn-primary text-xs">
                  + Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sponsors.partners.map((pt, i) => (
                  <span
                    key={`${pt}-${i}`}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white"
                  >
                    {pt}
                    <button
                      type="button"
                      onClick={() => removePartner(i)}
                      className="text-red-400 hover:text-red-300 bg-transparent border-0 cursor-pointer font-bold"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="adm-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Guest of Honour / Academic Patronage Spotlight
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-[#c9a3ff] font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={sponsors.showChiefGuest}
                  onChange={(e) =>
                    setSponsors((p) => ({ ...p, showChiefGuest: e.target.checked }))
                  }
                />
                Show on Homepage
              </label>
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Guest / Patron Name</label>
              <input
                type="text"
                value={sponsors.chiefGuestName}
                onChange={(e) =>
                  setSponsors((p) => ({ ...p, chiefGuestName: e.target.value }))
                }
                className="adm-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">Title / Role</label>
                <input
                  type="text"
                  value={sponsors.chiefGuestRole}
                  onChange={(e) =>
                    setSponsors((p) => ({ ...p, chiefGuestRole: e.target.value }))
                  }
                  className="adm-input"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9494b0] mb-1">Institution</label>
                <input
                  type="text"
                  value={sponsors.chiefGuestOrg}
                  onChange={(e) =>
                    setSponsors((p) => ({ ...p, chiefGuestOrg: e.target.value }))
                  }
                  className="adm-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Spotlight Bio</label>
              <textarea
                rows={4}
                value={sponsors.chiefGuestBio}
                onChange={(e) =>
                  setSponsors((p) => ({ ...p, chiefGuestBio: e.target.value }))
                }
                className="adm-textarea"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. CONTACT & HERO TAGLINE EDITOR */}
      {section === 'contact' && (
        <div className="adm-card space-y-4">
          <h3 className="text-sm font-bold text-white">
            Public Contact Info, Social Links &amp; Homepage Hero Tagline
          </h3>

          <div>
            <label className="block text-xs text-[#9494b0] mb-1">
              Homepage Hero Tagline
            </label>
            <textarea
              rows={2}
              value={contact.heroTagline}
              onChange={(e) =>
                setContact((p) => ({ ...p, heroTagline: e.target.value }))
              }
              className="adm-textarea"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Public Email</label>
              <input
                type="email"
                value={contact.email}
                onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))}
                className="adm-input"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">
                Public WhatsApp Helpdesk Number
              </label>
              <input
                type="text"
                value={contact.whatsapp}
                onChange={(e) => setContact((p) => ({ ...p, whatsapp: e.target.value }))}
                className="adm-input"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">Campus Venue</label>
              <input
                type="text"
                value={contact.venue}
                onChange={(e) => setContact((p) => ({ ...p, venue: e.target.value }))}
                className="adm-input"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">City / Campus Location</label>
              <input
                type="text"
                value={contact.city}
                onChange={(e) => setContact((p) => ({ ...p, city: e.target.value }))}
                className="adm-input"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">LinkedIn URL</label>
              <input
                type="text"
                value={contact.linkedinUrl}
                onChange={(e) =>
                  setContact((p) => ({ ...p, linkedinUrl: e.target.value }))
                }
                className="adm-input"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9494b0] mb-1">GitHub URL</label>
              <input
                type="text"
                value={contact.githubUrl}
                onChange={(e) =>
                  setContact((p) => ({ ...p, githubUrl: e.target.value }))
                }
                className="adm-input"
              />
            </div>
          </div>
        </div>
      )}

      <ImagePicker
        open={pickerOpen}
        onPick={(url) => {
          setRegistration((p) => ({ ...p, heroBackgroundUrl: url }));
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
