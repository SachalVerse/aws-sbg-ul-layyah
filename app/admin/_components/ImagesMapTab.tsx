'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import ImagePicker from './ImagePicker';

export default function ImagesMapTab({ onMsg }: { onMsg: (msg: string) => void }) {
  const [imageMap, setImageMap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pickerKey, setPickerKey] = useState<string | null>(null);

  const fetchMap = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/images-map');
      const data = await res.json();
      if (data.success) setImageMap(data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMap();
  }, [fetchMap]);

  async function changeImage(areaKey: string, imageUrl: string) {
    try {
      const res = await fetch('/api/admin/images-map', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ areaKey, imageUrl }),
      });
      const data = await res.json();
      if (data.success) {
        onMsg('Page banner / photo updated live!');
        fetchMap();
      }
    } catch {
      onMsg('Failed to update image override.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="adm-card">
        <span className="adm-badge adm-badge-purple mb-1">
          Visual Override Engine · Live Across All 6 Public Pages
        </span>
        <h2 className="text-lg font-extrabold text-white">
          Public Page Images Mapper
        </h2>
        <p className="text-xs text-[#9494b0] mt-0.5">
          Swap hero backgrounds and section photos on `/`, `/about`, `/events`, `/team`, `/learning-hub`, and `/contact` using any asset from your Media Vault.
        </p>
      </div>

      {loading ? (
        <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
          Loading page image map...
        </div>
      ) : !imageMap ? (
        <div className="adm-card text-center py-10 text-sm text-[#9494b0]">
          Unable to load page map.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {imageMap.pages.map((page: any) => (
            <div key={page.page} className="adm-card space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-white font-extrabold text-sm">{page.pageName}</h3>
                  <p className="text-xs text-[#9494b0] font-mono">{page.page}</p>
                </div>
                <Link
                  href={page.page}
                  target="_blank"
                  className="adm-btn-ghost text-xs py-1 px-3 no-underline"
                >
                  Open Page ↗
                </Link>
              </div>

              <div className="space-y-4">
                {page.areas.map((area: any, ai: number) => {
                  const areaKey = `${page.pageName}|${area.name}`;
                  return (
                    <div key={ai} className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#c7c7da]">
                          {area.name}
                        </span>
                        {area.type !== 'dynamic' && (
                          <button
                            type="button"
                            onClick={() => setPickerKey(areaKey)}
                            className="adm-btn-primary text-[11px] py-1 px-3"
                          >
                            Swap Image
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {area.images.map((imgUrl: string, ii: number) => (
                          <div
                            key={ii}
                            className="w-36 rounded-xl overflow-hidden border border-white/10 bg-black/40"
                          >
                            <div
                              className="h-20 bg-cover bg-center"
                              style={{ backgroundImage: `url(${imgUrl})` }}
                            />
                            <div className="p-2 flex items-center justify-between gap-1">
                              <span className="text-[10px] text-[#9494b0] truncate">
                                {imgUrl.split('/').pop()}
                              </span>
                              <span
                                className={
                                  area.type === 'custom'
                                    ? 'adm-badge adm-badge-pending'
                                    : 'adm-badge adm-badge-purple'
                                }
                              >
                                {area.type}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <ImagePicker
        open={pickerKey !== null}
        onPick={(url) => {
          if (pickerKey) changeImage(pickerKey, url);
          setPickerKey(null);
        }}
        onClose={() => setPickerKey(null)}
      />
    </div>
  );
}
