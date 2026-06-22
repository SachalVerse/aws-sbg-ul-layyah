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

  useEffect(() => { fetchImages(); }, [fetchImages]);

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
        setImages((prev) => [...prev, { key: data.key, url: data.publicUrl, size: file.size }]);
        onMsg('Image uploaded.');
        e.currentTarget.reset();
      }
    } catch { onMsg('Upload failed.'); }
    setUploading(false);
  }

  async function handleDeleteImage(key: string) {
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      if (data.success) {
        setImages((prev) => prev.filter((i) => i.key !== key));
        onMsg('Image deleted.');
      }
    } catch { onMsg('Delete failed.'); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">Images ({images.length})</h2>
        <form onSubmit={handleUploadImage} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input type="file" name="file" accept="image/*" required
            className="text-xs text-gray-300 file:mr-2 file:px-3 file:py-1.5 file:border-0 file:bg-orange file:text-white file:font-bold file:text-xs file:cursor-pointer" />
          <button type="submit" disabled={uploading} className="px-4 py-1.5 bg-orange text-white font-bold text-xs disabled:opacity-50">
            {uploading ? '...' : 'Upload'}
          </button>
        </form>
      </div>
      {loading ? (
        <div className="animate-pulse grid grid-cols-4 gap-4">{[1,2,3,4,5,6,7,8].map((i) => <div key={i} className="h-32 bg-white/5 border border-white/10" />)}</div>
      ) : images.length === 0 ? (
        <p className="text-gray-500 text-sm">No images uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img: any) => (
            <div key={img.key} className="bg-[#1a1a24] border border-white/10 overflow-hidden group hover:border-white/20 transition-colors">
              <div className="h-28 bg-cover bg-center" style={{ backgroundImage: `url(${img.url})`, backgroundColor: '#333' }} />
              <div className="p-2">
                <p className="text-xs text-gray-400 truncate" title={img.key}>{img.key.split('/').pop()}</p>
                <p className="text-xs text-gray-600">{img.size ? `${(img.size / 1024).toFixed(0)} KB` : ''}</p>
                <div className="flex gap-2 mt-1">
                  <button onClick={() => { navigator.clipboard.writeText(img.url); onMsg('URL copied!'); }} className="text-xs text-blue-400 hover:underline">Copy URL</button>
                  <button onClick={() => handleDeleteImage(img.key)} className="text-xs text-red-400 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
