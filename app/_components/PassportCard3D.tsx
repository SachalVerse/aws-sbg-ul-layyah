'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function PassportCard3D() {
  const [activeBadge, setActiveBadge] = useState<string>('compute');

  const badges = [
    { id: 'novice', icon: '☁️', name: 'Cloud Novice', desc: 'Joined chapter & setup AWS account', unlocked: true },
    { id: 'compute', icon: '🖥️', name: 'Compute Master', desc: 'Built EC2 & Lambda workloads', unlocked: true },
    { id: 'storage', icon: '🗄️', name: 'Storage Guru', desc: 'Designed S3 & DynamoDB data tiers', unlocked: true },
    { id: 'security', icon: '🔐', name: 'Security Scout', desc: 'Configured IAM & VPC network security', unlocked: true },
    { id: 'ai', icon: '🤖', name: 'AI Explorer', desc: 'Trained Amazon Bedrock Generative AI agent', unlocked: false },
    { id: 'devops', icon: '⚡', name: 'DevOps Star', desc: 'Automated CI/CD with CloudFormation', unlocked: false },
  ];

  const currentBadge = badges.find((b) => b.id === activeBadge) || badges[0];

  return (
    <div className="border-4 border-black bg-white shadow-[10px_10px_0px_#15151A] overflow-hidden max-w-xl mx-auto transition-transform hover:-translate-y-1">
      {/* Top Passport Ribbon */}
      <div className="bg-[#13132B] text-white p-5 md:p-6 border-b-4 border-black relative">
        <div className="flex items-center justify-between">
          <span className="bg-[#F1671D] text-white font-mono text-[10px] font-black uppercase px-2.5 py-1 border border-white">
            OFFICIAL E-PASSPORT
          </span>
          <span className="font-mono text-xs text-gray-300">
            ID: UL-BUILDER-2026
          </span>
        </div>

        <div className="flex items-center gap-4 mt-4">
          <div className="w-14 h-14 bg-[#F1671D] border-3 border-white text-3xl flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#fff]">
            🦾
          </div>
          <div>
            <h3 className="font-heading font-black text-xl text-white uppercase tracking-tight">
              STUDENT BUILDER PASSPORT
            </h3>
            <p className="text-xs text-gray-300 font-mono">
              University of Layyah • Chapter Guild
            </p>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-6 md:p-8 space-y-6">
        {/* Level & XP Bar */}
        <div>
          <div className="flex items-center justify-between font-mono text-xs font-bold mb-2">
            <span className="text-[#F1671D] uppercase">LEVEL 3 // CLOUD ARCHITECT IN TRAINING</span>
            <span className="text-gray-600">850 / 1200 XP</span>
          </div>
          <div className="w-full h-4 bg-gray-200 border-2 border-black overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-[#F1671D] to-[#4B3CCF] border-r-2 border-black"
              style={{ width: '70%' }}
            />
          </div>
        </div>

        {/* Badges Grid */}
        <div>
          <div className="font-mono text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            EARNED BADGES &amp; MASTERY MILESTONES (TAP TO PREVIEW):
          </div>
          <div className="grid grid-cols-6 gap-2">
            {badges.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBadge(b.id)}
                className={`p-2.5 text-center border-2 transition-all relative ${
                  activeBadge === b.id
                    ? 'border-black bg-[#F1671D]/20 shadow-[2px_2px_0px_#000]'
                    : b.unlocked
                    ? 'border-black/30 bg-gray-50 hover:border-black'
                    : 'border-dashed border-gray-300 opacity-40 bg-gray-100 cursor-not-allowed'
                }`}
                title={b.name}
              >
                <div className="text-xl md:text-2xl">{b.icon}</div>
              </button>
            ))}
          </div>

          {/* Badge Tooltip Detail */}
          <div className="mt-3 p-3 bg-[#F5F3EF] border-2 border-black text-xs flex items-center justify-between">
            <div>
              <span className="font-black text-[#13132B]">{currentBadge.name}</span>
              <span className="text-gray-600 ml-2">— {currentBadge.desc}</span>
            </div>
            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 border ${
              currentBadge.unlocked
                ? 'bg-green-100 text-green-800 border-green-600'
                : 'bg-gray-200 text-gray-600 border-gray-400'
            }`}>
              {currentBadge.unlocked ? 'UNLOCKED' : 'LOCKED'}
            </span>
          </div>
        </div>

        {/* CTA Bar */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            href="/create-passport"
            className="flex-1 py-3 px-5 bg-[#F1671D] hover:bg-[#d45815] text-white font-black text-xs uppercase tracking-wider text-center border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
          >
            CLAIM YOUR STUDENT PASSPORT →
          </Link>
          <Link
            href="/login"
            className="py-3 px-5 bg-white hover:bg-gray-100 text-[#13132B] font-black text-xs uppercase tracking-wider text-center border-2 border-black shadow-[4px_4px_0px_#000] transition-all"
          >
            SIGN IN
          </Link>
        </div>
      </div>
    </div>
  );
}
