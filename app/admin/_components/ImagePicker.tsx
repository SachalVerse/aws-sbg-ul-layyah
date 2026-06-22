'use client';

import { useEffect, useState } from 'react';

const STATIC_IMAGES = [
  '/images/cloud-tech.jpg',
  '/images/coding.jpg',
  '/images/workshop.jpg',
  '/images/team-collab.jpg',
  '/images/campus.jpg',
  '/images/hero-bg.jpg',
];

export default function ImagePicker({ open, onPick, onClose }: {
  open: boolean;
  onPick: (url: string) => void;
  onClose: () => void;
}) {
  const [uploaded, setUploaded] = useState<any[]>([]);

  useEffect(() => {
    if (open) {
      fetch('/api/admin/upload')
        .then((r) => r.json())
        .then((d) => { if (d.success) setUploaded(d.images); })
        .catch(() => setUploaded([]));
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={onClose}>
      <div className="bg-[#1a1a24] border border-white/20 p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto m-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">Choose Image</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-lg">✕</button>
        </div>

        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Static images</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 mb-6">
          {STATIC_IMAGES.map((url) => (
            <button key={url} onClick={() => { onPick(url); onClose(); }}
              className="bg-[#0d0d14] border border-white/10 overflow-hidden hover:border-orange transition-colors group">
              <div className="h-14 bg-cover bg-center" style={{ backgroundImage: `url(${url})`, backgroundColor: '#333' }} />
              <p className="text-xs text-gray-400 p-1 truncate group-hover:text-white">{url.split('/').pop()}</p>
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Uploaded images</p>
        {uploaded.length === 0 ? (
          <p className="text-xs text-gray-600 italic">No uploaded images.</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {uploaded.map((img: any) => (
              <button key={img.key} onClick={() => { onPick(img.url); onClose(); }}
                className="bg-[#0d0d14] border border-white/10 overflow-hidden hover:border-orange transition-colors group">
                <div className="h-14 bg-cover bg-center" style={{ backgroundImage: `url(${img.url})`, backgroundColor: '#333' }} />
                <p className="text-xs text-gray-400 p-1 truncate group-hover:text-white">{img.key.split('/').pop()}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
