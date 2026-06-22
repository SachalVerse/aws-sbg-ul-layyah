'use client';

import { useEffect, useState } from 'react';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

export default function DashboardTab() {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [heroRes, eventsRes, studentsRes, newsRes, imagesRes] = await Promise.all([
          fetch('/api/admin/hero').then(r => r.json()),
          fetch('/api/events/list').then(r => r.json()),
          fetch('/api/admin/students').then(r => r.json()),
          fetch('/api/admin/news').then(r => r.json()),
          fetch('/api/admin/upload').then(r => r.json()),
        ]);

        setStats([
          { label: 'Hero Slides', value: heroRes.slides?.length || 0, icon: '🎠', color: 'text-orange' },
          { label: 'Events', value: eventsRes.events?.length || 0, icon: '📅', color: 'text-blue-400' },
          { label: 'Students', value: studentsRes.students?.length || 0, icon: '👥', color: 'text-green' },
          { label: 'News Articles', value: newsRes.news?.length || 0, icon: '📰', color: 'text-yellow' },
          { label: 'Uploaded Images', value: imagesRes.images?.length || 0, icon: '🖼️', color: 'text-purple-400' },
        ]);
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-6">Dashboard</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-28 bg-[#1a1a24] border border-white/10 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-[#1a1a24] border border-white/10 p-5 hover:border-white/20 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{s.icon}</span>
              <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
            </div>
            <p className="text-gray-400 text-sm">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
