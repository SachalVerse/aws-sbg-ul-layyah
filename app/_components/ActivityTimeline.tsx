'use client';

import Link from 'next/link';

interface ActivityItem {
  date: string;
  day: string;
  title: string;
  category: string;
  venue: string;
  status: 'OPEN' | 'UPCOMING' | 'COMPLETED';
}

const activities: ActivityItem[] = [
  {
    date: '14 MAY',
    day: 'SATURDAY',
    title: 'AWS Cloud Computing 101: Core Architecture & EC2',
    category: 'WORKSHOP',
    venue: 'Main Auditorium Hall',
    status: 'OPEN',
  },
  {
    date: '28 MAY',
    day: 'SATURDAY',
    title: 'Serverless Microservices with AWS Lambda & DynamoDB',
    category: 'LAB SESSION',
    venue: 'CS Lab 02, UL Campus',
    status: 'UPCOMING',
  },
  {
    date: '11 JUN',
    day: 'WEEKEND',
    title: 'Layyah Campus Cloud Buildathon: 24h Hackathon',
    category: 'BUILDATHON',
    venue: 'Auditorium & Online',
    status: 'UPCOMING',
  },
  {
    date: '25 JUN',
    day: 'SATURDAY',
    title: 'AWS Certification Clinic: Exam Prep & Study Vouchers',
    category: 'CERT TALK',
    venue: 'Main Conference Room',
    status: 'UPCOMING',
  },
];

const projects = [
  {
    title: 'Campus Event Gatekeeper',
    tech: ['Flutter', 'SQLite', 'Next.js 16'],
    desc: 'Mobile QR scanner app with offline verification and collision sync for chapter gates.',
    status: 'DEPLOYED',
  },
  {
    title: 'Cloud Student Passport',
    tech: ['PostgreSQL', 'DynamoDB', 'Nodemailer'],
    desc: 'Session-based builder identity system with dynamic badges and email OTP validation.',
    status: 'IN PRODUCTION',
  },
  {
    title: 'Layyah Cloud File Vault',
    tech: ['Amazon S3', 'Presigned URLs'],
    desc: 'Secure academic resource sharing with automatic expiration and zero-trust IAM.',
    status: 'ACTIVE BUILD',
  },
];

export default function ActivityTimeline() {
  return (
    <section className="activity-section border-t-3 border-black bg-[#E9E7DC] py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-10 flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 bg-[#F1671D] inline-block" />
              <span className="font-mono text-xs font-bold tracking-widest text-[#F1671D] uppercase">
                CALENDAR &amp; ACTIVE REPOSITORIES
              </span>
            </div>
            <h2 className="font-heading font-black text-3xl md:text-5xl text-[#15151A] tracking-tight uppercase">
              CURRENT ACTIVITY
            </h2>
          </div>

          <Link
            href="/events"
            className="py-2.5 px-5 bg-white hover:bg-black hover:text-white text-[#15151A] font-bold text-xs uppercase border-2 border-black shadow-[3px_3px_0px_#15151A] transition-all"
          >
            VIEW FULL CALENDAR →
          </Link>
        </div>

        {/* 2-Column Grid */}
        <div className="activity-grid grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Event Rows */}
          <div className="lg:col-span-8 activity-primary border-3 border-black bg-white shadow-[6px_6px_0px_#15151A] overflow-hidden">
            <div className="bg-[#15151A] text-white p-4 font-mono text-xs font-bold flex items-center justify-between">
              <span>SCHEDULED SESSIONS // TERM 2026</span>
              <span className="text-[#F1671D]">LIVE ROSTER</span>
            </div>

            <div className="activity-list divide-y-2 divide-black">
              {activities.map((act, i) => (
                <div
                  key={i}
                  className="activity-row p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-amber-50/50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Date Block */}
                    <div className="w-20 shrink-0 p-2 bg-[#13132B] text-white text-center border-2 border-black shadow-[2px_2px_0px_#F1671D]">
                      <div className="font-mono font-black text-sm text-[#F1671D] leading-none">
                        {act.date}
                      </div>
                      <div className="font-mono text-[9px] text-gray-300 mt-1 uppercase">
                        {act.day}
                      </div>
                    </div>

                    {/* Event Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-800 border border-black font-mono text-[10px] font-bold uppercase">
                          {act.category}
                        </span>
                        {act.status === 'OPEN' && (
                          <span className="px-2 py-0.5 bg-green-100 text-green-800 border border-green-600 font-mono text-[10px] font-bold animate-pulse">
                            ● PASSES LIVE
                          </span>
                        )}
                      </div>
                      <h4 className="font-heading font-black text-base text-[#15151A]">
                        {act.title}
                      </h4>
                      <p className="text-xs text-gray-600 font-mono">
                        📍 {act.venue}
                      </p>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="shrink-0 pt-2 sm:pt-0">
                    <Link
                      href="/register"
                      className="inline-block py-2 px-4 bg-[#F1671D] text-white font-black text-xs uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
                    >
                      REGISTER →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Builder Board */}
          <div className="lg:col-span-4 builder-board border-3 border-black bg-[#15151A] text-white shadow-[6px_6px_0px_#F1671D] p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-white/20">
              <div className="flex items-center gap-2">
                <span className="text-xl">🔨</span>
                <h3 className="font-heading font-black text-base uppercase text-white">
                  BUILDER BOARD
                </h3>
              </div>
              <span className="text-[10px] font-mono text-[#F1671D] font-bold">
                ACTIVE LAB
              </span>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Real projects designed and shipped by students inside the AWS Builders Chapter at University of Layyah.
            </p>

            <div className="space-y-4">
              {projects.map((proj, idx) => (
                <div key={idx} className="p-4 bg-[#1C1C26] border-2 border-white/10 hover:border-[#F1671D]/60 transition-colors">
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1.5">
                    <span className="text-[#F1671D] font-bold">PROJECT #{idx + 1}</span>
                    <span className="bg-white/10 px-1.5 py-0.5 text-gray-300">
                      {proj.status}
                    </span>
                  </div>
                  <h4 className="font-heading font-black text-sm text-white">
                    {proj.title}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1 leading-snug">
                    {proj.desc}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {proj.tech.map((t) => (
                      <span key={t} className="text-[10px] font-mono px-2 py-0.5 bg-black/60 border border-white/20 text-gray-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/team"
              className="block py-3 px-4 bg-white text-[#15151A] font-black text-xs uppercase tracking-wider text-center border-2 border-white hover:bg-[#F1671D] hover:text-white transition-colors"
            >
              MEET THE STUDENT BUILDERS →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
