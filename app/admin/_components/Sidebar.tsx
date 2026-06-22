export default function Sidebar({ tabs, activeTab, onTabChange, open, onToggle }: {
  tabs: { key: string; label: string; icon: string }[];
  activeTab: string;
  onTabChange: (key: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onToggle} />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 w-64 bg-[#0d0d14] border-r border-white/10 flex flex-col h-screen transition-transform duration-200 ${
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange rounded flex items-center justify-center text-white font-bold text-xs">A</div>
            <div>
              <p className="text-white font-bold text-sm">Admin Panel</p>
              <p className="text-gray-500 text-xs">AWS Builders Chapter · Layyah</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-4 overflow-y-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => { onTabChange(t.key); if (window.innerWidth < 1024) onToggle(); }}
              className={`w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-colors text-left ${
                activeTab === t.key
                  ? 'bg-orange/10 text-orange border-r-2 border-orange font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-base w-5 text-center">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 text-center">
          <a href="/" className="text-xs text-gray-600 hover:text-gray-400">← Back to Site</a>
        </div>
      </aside>
    </>
  );
}
