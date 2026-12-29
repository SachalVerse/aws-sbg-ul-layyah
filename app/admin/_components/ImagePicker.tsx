'use client';

import { useEffect, useState } from 'react';
import { UOL_ADMIN_PRESET_IMAGES, getUolObjectPosition } from '@/src/lib/uol-media';

export default function ImagePicker({
  open,
  onPick,
  onClose,
}: {
  open: boolean;
  onPick: (url: string) => void;
  onClose: () => void;
}) {
  const [uploaded, setUploaded] = useState<any[]>([]);

  useEffect(() => {
    if (open) {
      fetch('/api/admin/upload')
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setUploaded(d.images || []);
        })
        .catch(() => setUploaded([]));
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#161622] border border-white/15 rounded-2xl p-6 max-w-2xl w-full max-h-[82vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-base">Select University of Layyah Image</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-lg">
            ✕
          </button>
        </div>

        <p className="text-xs text-purple-300 mb-2.5 uppercase tracking-wider font-bold">
          Official Campus Event Photos (aws_layyah)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {UOL_ADMIN_PRESET_IMAGES.map((item) => (
            <button
              key={item.url}
              type="button"
              onClick={() => {
                onPick(item.url);
                onClose();
              }}
              className="bg-[#0d0d14] border border-white/10 rounded-xl overflow-hidden hover:border-[#ff9900] transition-colors group text-left"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#111118]">
                <img
                  src={item.url}
                  alt={item.label}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: getUolObjectPosition(item.url) }}
                />
              </div>
              <p className="text-[11px] text-gray-300 p-2 truncate group-hover:text-white">
                {item.label}
              </p>
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-400 mb-2.5 uppercase tracking-wider font-bold">
          Neon S3 Bucket Uploads (awscheck)
        </p>
        {uploaded.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No custom uploaded images in S3 yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {uploaded.map((img: any) => {
              const targetUrl = img.publicUrl || img.url;
              return (
                <button
                  key={img.key || targetUrl}
                  type="button"
                  onClick={() => {
                    onPick(targetUrl);
                    onClose();
                  }}
                  className="bg-[#0d0d14] border border-white/10 rounded-xl overflow-hidden hover:border-[#ff9900] transition-colors group text-left"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#111118]">
                    <img src={targetUrl} alt={img.fileName || 'Uploaded'} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[11px] text-gray-400 p-1.5 truncate group-hover:text-white">
                    {img.fileName || String(img.key || '').split('/').pop()}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
