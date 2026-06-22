'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './_components/Sidebar';
import DashboardTab from './_components/DashboardTab';
import HeroTab from './_components/HeroTab';
import NewsroomTab from './_components/NewsroomTab';
import EventsTab from './_components/EventsTab';
import ImagesTab from './_components/ImagesTab';
import ImagesMapTab from './_components/ImagesMapTab';
import StudentsTab from './_components/StudentsTab';
import AuditorTab from './_components/AuditorTab';


type Tab = 'dashboard' | 'hero' | 'news' | 'events' | 'images' | 'images-map' | 'students' | 'auditor';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'hero', label: 'Hero Loop', icon: '🎠' },
  { key: 'news', label: 'Newsroom', icon: '📰' },
  { key: 'events', label: 'Events', icon: '📅' },
  { key: 'images', label: 'Images', icon: '🖼️' },
  { key: 'images-map', label: 'Images Map', icon: '🗺️' },
  { key: 'students', label: 'Students', icon: '👥' },
  { key: 'auditor', label: 'Auditor', icon: '📋' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [toast, setToast] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setAdmin(data.user);
        else router.push('/admin/login');
      })
      .catch(() => router.push('/admin/login'))
      .finally(() => setAuthLoading(false));
  }, [router]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex items-center justify-center">
        <div className="text-white text-lg animate-pulse">Authenticating...</div>
      </div>
    );
  }

  const adminId = admin?.UserID || '';

  return (
    <div className="min-h-screen bg-[#0d0d14] flex">
      <Sidebar tabs={TABS} activeTab={tab} onTabChange={(k) => setTab(k as Tab)} open={sidebarOpen} onToggle={() => setSidebarOpen(v => !v)} />

      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="h-14 border-b border-white/10 bg-[#0d0d14] flex items-center justify-between px-4 md:px-6 flex-shrink-0">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(v => !v)} className="lg:hidden text-white/60 hover:text-orange text-lg p-1 mr-1" aria-label="Toggle sidebar">
              ☰
            </button>
            <button onClick={() => setTab('dashboard')} className="text-white font-bold text-sm hover:text-orange transition-colors truncate">{admin?.Email}</button>
            <span className="text-gray-600 text-xs bg-white/5 px-2 py-0.5 rounded hidden sm:inline">{admin?.UserID}</span>
          </div>
          <div className="flex items-center gap-4">
            {toast && <span className="text-orange text-xs bg-orange/10 px-3 py-1 rounded animate-pulse">{toast}</span>}
            <a href="/" className="text-xs text-gray-500 hover:text-gray-300">← Site</a>
            <button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300">Logout</button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {tab === 'dashboard' && <DashboardTab />}
          {tab === 'hero' && <HeroTab adminId={adminId} onMsg={showToast} />}
          {tab === 'news' && <NewsroomTab adminId={adminId} onMsg={showToast} />}
          {tab === 'events' && <EventsTab adminId={adminId} onMsg={showToast} />}
          {tab === 'images' && <ImagesTab onMsg={showToast} />}
          {tab === 'images-map' && <ImagesMapTab onMsg={showToast} />}
          {tab === 'students' && <StudentsTab adminId={adminId} onMsg={showToast} />}
          {tab === 'auditor' && <AuditorTab />}
        </main>
      </div>
    </div>
  );
}
