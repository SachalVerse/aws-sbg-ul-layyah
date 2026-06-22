'use client';

import { useEffect, useState, useCallback } from 'react';

export default function AuditorTab() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAuditor = useCallback(async () => {
    setLoading(true);
    const result: any[] = [];
    try {
      const heroRes = await fetch('/api/admin/hero');
      const heroData = await heroRes.json();
      if (heroData.success) {
        heroData.slides.forEach((s: any, i: number) => {
          result.push({ id: `slide-${i}`, type: 'Hero Slide', title: s.title || 'Untitled', detail: s.imageS3Url });
        });
      }
    } catch {}
    setItems(result);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAuditor(); }, [fetchAuditor]);

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Content Entries</h2>
      {loading ? (
        <div className="animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 bg-white/5 border border-white/10" />)}</div>
      ) : items.length === 0 ? (
        <p className="text-gray-500 text-sm">No entries.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-[#1a1a24] border border-white/10 hover:border-white/20 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-orange font-bold tracking-wider bg-orange/10 px-2 py-1 rounded flex-shrink-0">{item.type}</span>
                <span className="text-white text-sm truncate">{item.title}</span>
                <span className="text-gray-500 text-xs truncate max-w-[300px] hidden md:inline">{item.detail}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
