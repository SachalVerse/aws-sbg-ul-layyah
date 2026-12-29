'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function IdentityBoard() {
  const [copied, setCopied] = useState(false);

  const copyChapterLink = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText('https://awsbuilderlayyah.vercel.app');
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="identity-board bg-[#13132B] text-white p-6 md:p-8 border-3 border-black shadow-[8px_8px_0px_#F1671D] relative overflow-hidden">
      {/* Decorative Circuit watermark */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-gradient-to-br from-[#F1671D]/20 to-transparent rounded-full pointer-events-none blur-2xl" />

      {/* Header with status pill */}
      <div className="flex items-center justify-between pb-4 border-b border-white/15">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#F1671D] border-2 border-white flex items-center justify-center text-xl font-black text-white shadow-[2px_2px_0px_#ffffff]">
            🔷
          </div>
          <div>
            <div className="text-xs font-mono font-bold tracking-widest text-[#F1671D] uppercase">
              CHAPTER #01 · LAYYAH
            </div>
            <h3 className="font-heading font-black text-lg text-white tracking-tight">
              AWS BUILDERS GROUP
            </h3>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 border border-green-500/40 text-green-400 font-mono text-[11px] font-bold">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          ONLINE
        </span>
      </div>

      {/* Proof stats row */}
      <div className="grid grid-cols-3 divide-x divide-white/15 my-6 py-2 bg-white/5 border border-white/10 text-center">
        <div className="px-2 py-1">
          <div className="text-2xl md:text-3xl font-black text-[#F1671D] font-mono leading-none">
            1,100+
          </div>
          <div className="text-[10px] md:text-[11px] font-mono uppercase text-gray-300 mt-1.5 tracking-wider">
            Builders
          </div>
        </div>
        <div className="px-2 py-1">
          <div className="text-2xl md:text-3xl font-black text-[#F1671D] font-mono leading-none">
            8+
          </div>
          <div className="text-[10px] md:text-[11px] font-mono uppercase text-gray-300 mt-1.5 tracking-wider">
            Workshops
          </div>
        </div>
        <div className="px-2 py-1">
          <div className="text-2xl md:text-3xl font-black text-[#F1671D] font-mono leading-none">
            100%
          </div>
          <div className="text-[10px] md:text-[11px] font-mono uppercase text-gray-300 mt-1.5 tracking-wider">
            Student Free
          </div>
        </div>
      </div>

      {/* Next Session Spotlight */}
      <div className="bg-[#1C1C35] border-2 border-white/20 p-4 mb-6 relative">
        <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 mb-2">
          <span className="text-[#F1671D] font-black uppercase flex items-center gap-1">
            <span>⚡</span> NEXT LIVE SESSION
          </span>
          <span className="bg-[#F1671D]/20 text-[#F1671D] px-2 py-0.5 border border-[#F1671D]/30 font-bold">
            SEATS OPEN
          </span>
        </div>
        <h4 className="font-heading font-black text-base text-white tracking-tight leading-snug">
          Cloud Architecture 101: From EC2 to Serverless
        </h4>
        <div className="flex items-center gap-4 text-xs text-gray-300 font-mono mt-2">
          <span>📍 Main Auditorium</span>
          <span>•</span>
          <span>🪪 Scannable QR Pass</span>
        </div>
      </div>

      {/* Call to action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/register"
          className="flex-1 py-3 px-4 bg-[#F1671D] text-white font-black text-xs uppercase tracking-wider text-center border-2 border-white shadow-[4px_4px_0px_#ffffff] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#ffffff] transition-all"
        >
          CLAIM ADMISSION PASS →
        </Link>
        <button
          onClick={copyChapterLink}
          className="py-3 px-4 bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold border-2 border-white/20 transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <span>{copied ? '✓ COPIED' : '🔗 SHARE LINK'}</span>
        </button>
      </div>
    </div>
  );
}
