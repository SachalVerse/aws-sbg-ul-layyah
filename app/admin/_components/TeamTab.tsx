'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ConfirmDialog from './ConfirmDialog';
import ImagePicker from './ImagePicker';
import { MemberAvatar } from '@/app/_components/UolVisuals';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: string;
  bg_color: string;
  image_url: string;
  linkedin: string;
  github: string;
  bio: string;
  is_leader: boolean;
  display_order: number;
}

const COLOR_PRESETS = [
  { name: 'Electric Violet', value: '#9b59f5' },
  { name: 'Deep Indigo', value: '#6366f1' },
  { name: 'Royal Violet', value: '#7c3aed' },
  { name: 'Sky Blue', value: '#2563eb' },
  { name: 'Emerald Teal', value: '#0d9488' },
  { name: 'Rose Pink', value: '#ec4899' },
  { name: 'Crimson', value: '#e11d48' },
  { name: 'Amber Gold', value: '#f59e0b' },
  { name: 'Builder Orange', value: '#ff9900' },
  { name: 'Slate Purple', value: '#8b5cf6' },
];

const CATEGORIES = [
  'Leadership',
  'Cloud',
  'Technical',
  'Operations',
  'Brand',
  'Events',
  'Speakers',
];

export default function TeamTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMember, setEditingMember] = useState<Partial<TeamMember> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/team', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setMembers(data.members || []);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('subfolder', 'team-portraits');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.publicUrl) {
        setEditingMember((prev) => (prev ? { ...prev, image_url: data.publicUrl } : prev));
        onMsg('Portrait uploaded to Neon S3 bucket!');
      } else {
        onMsg(data.error || 'Portrait upload failed.');
      }
    } catch {
      onMsg('Network error uploading portrait.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember?.name?.trim() || !editingMember?.role?.trim()) {
      onMsg('Full Name and Official Chapter Role are required.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          ...editingMember,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(data.message || 'Team member saved & published live!');
        setEditingMember(null);
        await fetchMembers();
      } else {
        onMsg(data.error || 'Failed to save team member.');
      }
    } catch {
      onMsg('Network error saving team member.');
    } finally {
      setSaving(false);
    }
  };

  const handleMakeLeader = async (m: TeamMember) => {
    try {
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          ...m,
          is_leader: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg(`${m.name} is now Chapter Group Leader.`);
        fetchMembers();
      } else {
        onMsg(data.error || 'Failed to set leader.');
      }
    } catch {
      onMsg('Failed to update group leader.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/team', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, id: deleteTarget }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg('Member removed from chapter roster.');
        fetchMembers();
      } else {
        onMsg(data.error || 'Delete failed.');
      }
    } catch {
      onMsg('Error deleting member.');
    }
    setDeleteTarget(null);
  };

  const leader = members.find((m) => m.is_leader);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="adm-card adm-card-glow flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Roster Governance · Linked Live to `/` &amp; `/team`
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            Speakers, Chapter Lead &amp; Core Guild ({members.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-1">
            Add, edit, or reorder speakers and core guild leads. Changes reflect immediately on the Homepage and `/team`.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/team" target="_blank" className="adm-btn-ghost text-xs no-underline">
            View `/team` Page ↗
          </Link>
          <button
            type="button"
            onClick={() =>
              setEditingMember({
                name: '',
                role: '',
                category: 'Cloud',
                bg_color: '#9b59f5',
                image_url: '',
                linkedin: '',
                github: '',
                bio: '',
                is_leader: false,
                display_order: members.length + 1,
              })
            }
            className="adm-btn-primary text-xs px-4 py-2.5"
          >
            + Add Team Member
          </button>
        </div>
      </div>

      {/* Active Chapter Leader Spotlight */}
      {leader && (
        <div className="adm-card border-[#9b59f5]/40 bg-[#9b59f5]/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <MemberAvatar
              name={leader.name}
              imageUrl={leader.image_url}
              accent={leader.bg_color || '#9b59f5'}
              size={52}
              rounded="14px"
            />
            <div>
              <span className="adm-badge adm-badge-purple mb-1">
                ⭐ Official Chapter Lead Spotlight
              </span>
              <h3 className="text-base font-extrabold text-white">{leader.name}</h3>
              <p className="text-xs text-[#c9a3ff] font-semibold">{leader.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingMember({ ...leader })}
            className="adm-btn-ghost text-xs"
          >
            ✎ Edit Leader Profile
          </button>
        </div>
      )}

      {/* Members Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="adm-card h-48 animate-pulse" />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="adm-card text-center py-12 text-sm text-[#9494b0]">
          No team members registered yet. Click <strong>+ Add Team Member</strong> above to add your first speaker or lead.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => (
            <div
              key={m.id}
              className={`adm-card p-0 overflow-hidden flex flex-col justify-between transition-all ${
                m.is_leader ? 'adm-card-glow border-[#9b59f5]/45' : 'hover:border-white/20'
              }`}
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <MemberAvatar
                    name={m.name}
                    imageUrl={m.image_url}
                    accent={m.bg_color || '#9b59f5'}
                    size={54}
                    rounded="14px"
                  />
                  <div className="flex flex-col items-end gap-1">
                    <span className="adm-badge adm-badge-purple">{m.category || 'Cloud'}</span>
                    {m.is_leader && (
                      <span className="adm-badge adm-badge-approved">⭐ Chapter Lead</span>
                    )}
                  </div>
                </div>

                <h3 className="font-extrabold text-base text-white truncate">{m.name}</h3>
                <p className="text-xs font-semibold text-[#c9a3ff] mt-0.5 truncate">{m.role}</p>

                {m.bio && (
                  <p className="text-xs text-[#9494b0] mt-2.5 line-clamp-2 leading-relaxed">
                    {m.bio}
                  </p>
                )}

                <div className="flex items-center gap-3 mt-3.5 pt-3 border-t border-white/10 text-[11px] text-[#9494b0]">
                  {m.linkedin && <span className="text-[#c9a3ff] font-semibold">LinkedIn ✓</span>}
                  {m.github && <span className="text-emerald-400 font-semibold">GitHub ✓</span>}
                  <span className="ml-auto font-mono text-[10px]">Order #{m.display_order}</span>
                </div>
              </div>

              <div className="px-4 py-3 bg-white/[0.025] border-t border-white/10 flex items-center justify-between gap-2">
                {!m.is_leader ? (
                  <button
                    type="button"
                    onClick={() => handleMakeLeader(m)}
                    className="text-[11px] font-bold text-[#c9a3ff] hover:text-white bg-transparent border-0 cursor-pointer"
                  >
                    ⭐ Set as Lead
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-400">✓ Active Lead</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMember({ ...m })}
                    className="adm-btn-ghost py-1.5 px-3 text-xs"
                  >
                    ✎ Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(String(m.id))}
                    className="px-3 py-1.5 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SCROLL-SAFE ADD / EDIT MODAL (Sticky Header + Scrollable Body + Sticky Footer) */}
      {editingMember && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setEditingMember(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="adm-card adm-card-glow p-0 max-w-2xl w-full max-h-[86vh] flex flex-col overflow-hidden"
          >
            {/* Sticky Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 bg-[#11111a] flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="adm-badge adm-badge-purple mb-1">Team Configuration</span>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  {editingMember.id ? 'Edit Team Member' : 'Add New Team Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="adm-btn-ghost px-2.5 py-1.5 text-xs"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="px-5 sm:px-6 py-5 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingMember.name || ''}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Maher Sachal"
                    className="adm-input"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    Official Chapter Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingMember.role || ''}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, role: e.target.value }))
                    }
                    placeholder="e.g. Cloud & Platform Lead"
                    className="adm-input"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    Department / Track Category
                  </label>
                  <select
                    value={editingMember.category || 'Cloud'}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, category: e.target.value }))
                    }
                    className="adm-select w-full"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    Display Sort Order
                  </label>
                  <input
                    type="number"
                    value={editingMember.display_order ?? 1}
                    onChange={(e) =>
                      setEditingMember((p) => ({
                        ...p,
                        display_order: parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    className="adm-input"
                  />
                </div>
              </div>

              {/* Avatar Preview, Accent Color & Neon S3 Upload */}
              <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <MemberAvatar
                      name={editingMember.name || 'Builder'}
                      imageUrl={editingMember.image_url}
                      accent={editingMember.bg_color || '#9b59f5'}
                      size={50}
                      rounded="14px"
                    />
                    <div>
                      <p className="text-xs font-bold text-white">Portrait &amp; Accent Preview</p>
                      <p className="text-[11px] text-[#9494b0]">
                        Upload photo to Neon S3, pick from Vault, or use monogram crest.
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#c9a3ff] font-bold">
                    {editingMember.bg_color || '#9b59f5'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setEditingMember((p) => ({ ...p, bg_color: c.value }))}
                      className={`w-7 h-7 rounded-lg border-2 transition-transform cursor-pointer ${
                        editingMember.bg_color === c.value
                          ? 'border-white scale-110'
                          : 'border-white/15'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                  <input
                    type="color"
                    value={editingMember.bg_color || '#9b59f5'}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, bg_color: e.target.value }))
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0 p-0 bg-transparent"
                    title="Custom accent color"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0]">
                    Portrait Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingMember.image_url || ''}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, image_url: e.target.value }))
                    }
                    placeholder="Leave empty for Builder Monogram Crest or upload / pick below"
                    className="adm-input text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="adm-btn-primary text-xs py-1.5 px-3 cursor-pointer">
                      {uploadingPhoto ? 'Uploading...' : '⬆ Upload Photo to S3'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        disabled={uploadingPhoto}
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
                    {editingMember.image_url && (
                      <button
                        type="button"
                        onClick={() => setEditingMember((p) => ({ ...p, image_url: '' }))}
                        className="adm-btn-ghost text-xs py-1.5 px-3 text-[#c9a3ff]"
                      >
                        Use Monogram Crest
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Social Links (type="text" so short handles or partial URLs never block submit) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    LinkedIn URL or Handle (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingMember.linkedin || ''}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, linkedin: e.target.value }))
                    }
                    placeholder="https://linkedin.com/in/username"
                    className="adm-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                    GitHub URL or Handle (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingMember.github || ''}
                    onChange={(e) =>
                      setEditingMember((p) => ({ ...p, github: e.target.value }))
                    }
                    placeholder="https://github.com/username"
                    className="adm-input"
                  />
                </div>
              </div>

              {/* Biography */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9494b0] mb-1.5">
                  Short Biography / Chapter Contribution
                </label>
                <textarea
                  rows={3}
                  value={editingMember.bio || ''}
                  onChange={(e) =>
                    setEditingMember((p) => ({ ...p, bio: e.target.value }))
                  }
                  placeholder="Describe cloud focus, technical mentorship, or chapter responsibilities..."
                  className="adm-textarea"
                />
              </div>

              {/* Leader Spotlight Toggle */}
              <label
                htmlFor="is_leader_toggle"
                className="p-3.5 rounded-xl bg-[#9b59f5]/10 border border-[#9b59f5]/30 flex items-center gap-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  id="is_leader_toggle"
                  checked={Boolean(editingMember.is_leader)}
                  onChange={(e) =>
                    setEditingMember((p) => ({ ...p, is_leader: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#9b59f5]"
                />
                <span className="text-xs sm:text-sm font-bold text-white">
                  ⭐ Designate as Official Chapter Group Leader (Primary Spotlight)
                </span>
              </label>
            </div>

            {/* Sticky Footer — Always Visible Above Taskbar */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-white/10 bg-[#11111a] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="adm-btn-ghost text-xs px-4 py-2.5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="adm-btn-primary text-xs px-5 py-2.5 disabled:opacity-50"
              >
                {saving ? 'Saving Member...' : '💾 Save Team Member'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ImagePicker
        open={pickerOpen}
        onPick={(url) => {
          setEditingMember((p) => (p ? { ...p, image_url: url } : p));
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Team Member"
        message="Are you sure you want to remove this member from the public chapter leadership & speakers roster?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
