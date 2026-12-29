'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import ImagePicker from './ImagePicker';
import ConfirmDialog from './ConfirmDialog';

interface Slide {
  id?: number;
  imageS3Url: string;
  title: string;
  description: string;
  order: number;
}

export default function HeroTab({
  adminId,
  onMsg,
}: {
  adminId: string;
  onMsg: (msg: string) => void;
}) {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [activeHeroUrl, setActiveHeroUrl] = useState<string>(
    '/images/uol/uol-1-1792864071770.jpg'
  );
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activatingUrl, setActivatingUrl] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Slide | null>(null);

  const fetchHeroState = useCallback(async () => {
    setLoading(true);
    try {
      const [heroRes, cmsRes] = await Promise.all([
        fetch('/api/admin/hero', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        fetch('/api/admin/site-content', { cache: 'no-store' })
          .then((r) => r.json())
          .catch(() => null),
      ]);
      if (heroRes?.success) {
        setSlides(heroRes.slides || []);
      }
      if (cmsRes?.success && cmsRes.cms?.registration?.heroBackgroundUrl) {
        setActiveHeroUrl(cmsRes.cms.registration.heroBackgroundUrl);
      } else if (heroRes?.slides?.[0]?.imageS3Url) {
        setActiveHeroUrl(heroRes.slides[0].imageS3Url);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchHeroState();
  }, [fetchHeroState]);

  async function applyActiveBackground(imageUrl: string, title = 'University of Layyah Campus') {
    setActivatingUrl(imageUrl);
    try {
      // Save directly to CMS heroBackgroundUrl + move/add to top of hero_slides so all routes stay synced
      const reordered: Slide[] = [
        {
          imageS3Url: imageUrl,
          title,
          description: 'Selected static Homepage Hero background image.',
          order: 0,
        },
        ...slides.filter((s) => s.imageS3Url !== imageUrl),
      ];

      const res = await fetch('/api/admin/hero', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AdminUserID: adminId, slides: reordered }),
      });
      const data = await res.json();
      if (data.success) {
        setSlides(data.slides || reordered);
        setActiveHeroUrl(imageUrl);
        onMsg('Static Homepage Hero background updated live!');
      } else {
        onMsg(data.error || 'Failed to update hero background.');
      }
    } catch {
      onMsg('Network error updating hero background.');
    }
    setActivatingUrl(null);
  }

  async function handleUploadAndSet(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const title = ((fd.get('title') as string) || 'University of Layyah Campus').trim();
    const description =
      ((fd.get('description') as string) || 'Selected static Homepage Hero background').trim();
    const file = fd.get('image') as File;
    if (!file || !file.size) return;

    setUploading(true);
    try {
      const uploadFd = new FormData();
      uploadFd.append('file', file);
      uploadFd.append('subfolder', 'hero-backgrounds');
      const upRes = await fetch('/api/admin/upload', { method: 'POST', body: uploadFd });
      const upData = await upRes.json();
      if (!upData.success) throw new Error(upData.error);

      await applyActiveBackground(upData.publicUrl, title || description);
      formEl.reset();
    } catch {
      onMsg('Upload failed.');
    }
    setUploading(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AdminUserID: adminId,
          id: deleteTarget.id,
          imageS3Url: deleteTarget.imageS3Url,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSlides(data.slides || []);
        if (data.slides?.[0]?.imageS3Url) {
          setActiveHeroUrl(data.slides[0].imageS3Url);
        }
        onMsg('Saved background removed.');
      }
    } catch {
      onMsg('Delete failed.');
    }
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <div className="adm-card adm-card-glow flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1.5">
            Static Full-Bleed Backdrop · Zero Auto-Rotation
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-white">
            Homepage Hero Background Manager
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Select or upload one high-impact campus photograph for the Homepage Hero background. No image rotation is used.
          </p>
        </div>
        <Link href="/" target="_blank" className="adm-btn-ghost text-xs no-underline">
          Preview Live Homepage ↗
        </Link>
      </div>

      {/* Active Static Hero Preview */}
      <div className="adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="adm-badge adm-badge-approved mb-1">✓ Currently Active on `/`</span>
            <h3 className="text-sm font-extrabold text-white">
              Selected Static Hero Background Image
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="adm-btn-primary text-xs"
          >
            🖼️ Choose From Media Vault / Campus Photos
          </button>
        </div>

        <div className="relative h-56 sm:h-72 rounded-2xl overflow-hidden border border-white/15 bg-[#090910]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${activeHeroUrl})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090910]/90 via-[#090910]/60 to-transparent flex items-end p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#c9a3ff]">
                Static Hero Backdrop Preview
              </p>
              <p className="text-sm font-mono text-white/90 truncate max-w-xl mt-0.5">
                {activeHeroUrl}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload New Campus Photo */}
        <div className="lg:col-span-5">
          <div className="adm-card space-y-4">
            <h3 className="text-sm font-extrabold text-white">
              ⬆ Upload New Hero Background to Neon S3
            </h3>
            <form onSubmit={handleUploadAndSet} className="space-y-4">
              <div>
                <label className="block text-xs text-[#9494b0] mb-1.5">
                  High-Resolution Campus Image *
                </label>
                <input
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  className="w-full text-xs text-gray-300 file:mr-3 file:px-3.5 file:py-2 file:rounded-lg file:border-0 file:bg-[#9b59f5] file:text-white file:font-bold file:cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9494b0] mb-1.5">
                  Label / Caption (For Admin Reference)
                </label>
                <input
                  name="title"
                  type="text"
                  placeholder="e.g. University of Layyah Main Auditorium"
                  className="adm-input"
                />
              </div>
              <input type="hidden" name="description" value="Static Hero Background" />
              <button
                type="submit"
                disabled={uploading}
                className="adm-btn-primary w-full py-2.5 disabled:opacity-50"
              >
                {uploading
                  ? 'Uploading to Neon S3...'
                  : 'Upload & Set as Active Hero Background'}
              </button>
            </form>
          </div>
        </div>

        {/* Saved Campus Presets */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-sm font-extrabold text-white">
            Saved Campus Backgrounds ({slides.length}) — Click to Activate
          </h3>

          {loading ? (
            <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
              Loading saved backgrounds...
            </div>
          ) : slides.length === 0 ? (
            <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
              No saved backgrounds yet. Upload one on the left or pick from the Media Vault above.
            </div>
          ) : (
            slides.map((slide, i) => {
              const isActive = slide.imageS3Url === activeHeroUrl;
              return (
                <div
                  key={slide.id || i}
                  className={`adm-card flex flex-col sm:flex-row items-start sm:items-center gap-4 ${
                    isActive ? 'adm-card-glow border-[#9b59f5]/50' : ''
                  }`}
                >
                  <div
                    className="w-full sm:w-32 h-24 sm:h-20 rounded-xl bg-cover bg-center border border-white/10 shrink-0"
                    style={{ backgroundImage: `url(${slide.imageS3Url})` }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {isActive && (
                        <span className="adm-badge adm-badge-approved">Active Background</span>
                      )}
                    </div>
                    <p className="text-white font-bold text-sm truncate">
                      {slide.title || 'University of Layyah Campus'}
                    </p>
                    <p className="text-[#9494b0] text-[11px] font-mono truncate mt-0.5">
                      {slide.imageS3Url}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!isActive && (
                      <button
                        type="button"
                        disabled={activatingUrl === slide.imageS3Url}
                        onClick={() =>
                          applyActiveBackground(
                            slide.imageS3Url,
                            slide.title || 'University of Layyah Campus'
                          )
                        }
                        className="adm-btn-primary text-xs py-1.5 px-3"
                      >
                        {activatingUrl === slide.imageS3Url
                          ? 'Applying...'
                          : 'Set Active'}
                      </button>
                    )}
                    {slides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(slide)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-500/12 text-red-300 border border-red-500/30 hover:bg-red-500/20 text-xs font-bold cursor-pointer"
                        title="Remove preset"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ImagePicker
        open={pickerOpen}
        onPick={(url) => {
          setPickerOpen(false);
          applyActiveBackground(url, 'Selected Campus Hero Background');
        }}
        onClose={() => setPickerOpen(false)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Remove Saved Background"
        message="Remove this image from the saved hero background list?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
