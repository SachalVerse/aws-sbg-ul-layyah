'use client';

import { useEffect, useState, useCallback } from 'react';

export default function ImagesTab({ onMsg }: { onMsg: (msg: string) => void }) {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/upload');
      const data = await res.json();
      if (data.success) setImages(data.images);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  async function handleUploadImage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('file') as File;
    if (!file) return;
    setUploading(true);
    try {
      const uploadFd = new FormData();
      uploadFd.append('file', file);
      uploadFd.append('subfolder', 'content-media');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: uploadFd });
      const data = await res.json();
      if (data.success) {
        setImages((prev) => [
          { key: data.key, url: data.publicUrl, size: file.size },
          ...prev,
        ]);
        onMsg('Image uploaded to Neon S3 `awscheck` bucket!');
        e.currentTarget.reset();
      }
    } catch {
      onMsg('Upload failed.');
    }
    setUploading(false);
  }

  async function handleDeleteImage(key: string) {
    if (!confirm('Delete this media asset from Neon S3?')) return;
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      if (data.success) {
        setImages((prev) => prev.filter((i) => i.key !== key));
        onMsg('Media asset deleted.');
      }
    } catch {
      onMsg('Delete failed.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="adm-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="adm-badge adm-badge-purple mb-1">
            Neon S3 Object Storage · Bucket `awscheck`
          </span>
          <h2 className="text-lg font-extrabold text-white">
            Chapter Media Vault ({images.length})
          </h2>
          <p className="text-xs text-[#9494b0] mt-0.5">
            Upload event banners, speaker portraits, and campus photos to use across Hero Slides, Events, Team, and Page Overrides.
          </p>
        </div>

        <form
          onSubmit={handleUploadImage}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="file"
            name="file"
            accept="image/*"
            required
            className="text-xs text-gray-300 file:mr-2 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#9b59f5] file:text-white file:font-bold file:text-xs file:cursor-pointer"
          />
          <button
            type="submit"
            disabled={uploading}
            className="adm-btn-orange text-xs py-2 px-4 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : '⬆ Upload Asset'}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="adm-card h-40 animate-pulse" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
          No custom media uploaded yet. Upload your first asset above!
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {images.map((img: any) => (
            <div key={img.key} className="adm-card p-3 flex flex-col justify-between gap-2.5">
              <div
                className="h-32 rounded-xl bg-cover bg-center border border-white/10"
                style={{ backgroundImage: `url(${img.url})` }}
              />
              <div>
                <p className="text-xs text-white font-semibold truncate" title={img.key}>
                  {img.key.split('/').pop()}
                </p>
                <p className="text-[11px] text-[#9494b0]">
                  {img.size ? `${(img.size / 1024).toFixed(0)} KB` : 'Stored in S3'}
                </p>
                <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(img.url);
                      onMsg('Image URL copied!');
                    }}
                    className="adm-btn-ghost flex-1 py-1 text-[11px]"
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img.key)}
                    className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/25 text-[11px] cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
