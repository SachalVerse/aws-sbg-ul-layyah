'use client';

import { useEffect, useState, useCallback } from 'react';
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

  useEffect(() => { fetchMap(); }, [fetchMap]);

  async function changeImage(areaKey: string, imageUrl: string) {
    try {
      const res = await fetch('/api/admin/images-map', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ areaKey, imageUrl }),
      });
      const data = await res.json();
      if (data.success) { onMsg('Image changed!'); fetchMap(); }
    } catch { onMsg('Failed.'); }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Images Usage Map</h2>
      {loading ? (
        <div className="animate-pulse space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 bg-white/5 border border-white/10" />)}</div>
      ) : !imageMap ? (
        <p className="text-gray-500 text-sm">Failed to load.</p>
      ) : (
        <div className="space-y-6">
          {imageMap.pages.map((page: any) => (
            <div key={page.page} className="bg-[#1a1a24] border border-white/10 p-5 hover:border-white/20 transition-colors">
              <h3 className="text-white font-bold text-base mb-1">{page.pageName}</h3>
              <p className="text-gray-600 text-xs mb-4">{page.page}</p>
              <div className="space-y-4">
                {page.areas.map((area: any, ai: number) => {
                  const areaKey = `${page.pageName}|${area.name}`;
                  return (
                    <div key={ai}>
                        <div className="flex items-start sm:items-center justify-between gap-2 mb-2">
                          <p className="text-sm text-gray-400 break-all min-w-0">{area.name}</p>
                          {area.type !== 'dynamic' && (
                            <button onClick={() => setPickerKey(areaKey)} className="text-xs text-blue-400 hover:underline shrink-0">Change image</button>
                          )}
                        </div>
                      {area.images.length === 0 ? (
                        <p className="text-xs text-gray-600 italic">No images set</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {area.images.map((imgUrl: string, ii: number) => (
                            <div key={ii} className="w-full sm:w-28 bg-[#0d0d14] border border-white/10 overflow-hidden max-w-[180px]">
                              <div className="h-16 bg-cover bg-center" style={{ backgroundImage: `url(${imgUrl})`, backgroundColor: '#333' }} />
                              <div className="p-1.5">
                                <p className="text-xs text-gray-400 truncate" title={imgUrl}>{imgUrl.split('/').pop()}</p>
                                <span className={`text-xs px-1 py-0.5 rounded ${
                                  area.type === 'custom' ? 'text-orange bg-orange/10' :
                                  imgUrl.startsWith('/images/') ? 'text-gray-500 bg-white/5' : 'text-blue-400 bg-blue-400/10'
                                }`}>
                                  {area.type === 'custom' ? 'custom' : imgUrl.startsWith('/images/') ? 'static' : 'S3'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {imageMap.unusedImages?.length > 0 && (
            <div className="bg-[#1a1a24] border border-yellow/30 p-5">
              <h3 className="text-yellow font-bold text-base mb-3">Unused Images</h3>
              <div className="flex flex-wrap gap-2">
                {imageMap.unusedImages.map((imgUrl: string, i: number) => (
                  <div key={i} className="w-full sm:w-28 bg-[#0d0d14] border border-white/10 overflow-hidden max-w-[180px]">
                    <div className="h-16 bg-cover bg-center" style={{ backgroundImage: `url(${imgUrl})`, backgroundColor: '#333' }} />
                    <div className="p-1.5">
                      <p className="text-xs text-gray-400 truncate">{imgUrl.split('/').pop()}</p>
                      <span className="text-xs text-yellow bg-yellow/10 px-1 py-0.5 rounded">NOT USED</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ImagePicker
        open={pickerKey !== null}
        onPick={(url) => { if (pickerKey) changeImage(pickerKey, url); setPickerKey(null); }}
        onClose={() => setPickerKey(null)}
      />
    </div>
  );
}
