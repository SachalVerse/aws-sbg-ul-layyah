'use client';

export default function TickerMarquee() {
  const announcements = [
    '🔥 NEXT SESSION: AWS Cloud 101 & Serverless Architecture',
    '📍 VENUE: Main Auditorium, University of Layyah',
    '🎫 DIGITAL PASSES: 100% Free (Scannable QR Entry Token)',
    '☁️ ACTIVE COMMUNITY: 1,100+ Registered Student Builders',
    '🏆 UPCOMING: 24h Campus Buildathon & AWS Credit Vouchers',
    '📱 SCANNER APP: Volunteer QR Check-In Engine Deployed',
    '🪪 STUDENT PASSPORT: Track XP & Unlock Cloud Mastery Badges',
    '⚡ REGION: ap-south-1 • AWS Student Builder Group Layyah',
  ];

  return (
    <div className="bg-[#13132B] border-y-3 border-[#15151A] text-white overflow-hidden py-2.5 relative select-none">
      <div className="flex items-center">
        {/* Left Badge */}
        <div className="bg-[#F1671D] text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 shrink-0 z-20 flex items-center gap-2 border-r-2 border-[#13132B] shadow-[2px_0_0_#000]">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>LIVE FEED</span>
        </div>

        {/* Scrolling Strip */}
        <div className="flex overflow-hidden relative w-full font-mono text-xs">
          <div className="flex gap-8 whitespace-nowrap animate-marquee hover:[animation-play-state:paused] py-0.5">
            {announcements.concat(announcements).map((item, idx) => (
              <span key={idx} className="flex items-center gap-3 text-gray-300">
                <span className="text-[#F1671D] font-bold">✦</span>
                <span className="font-semibold tracking-wide text-white/90">{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
