"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../_components/RevealOnScroll";

interface EventItem {
  PK: string;
  SK: string;
  Title: string;
  Description: string;
  Date: string;
  Tag: string;
  Icon: string;
}

const fallbackEvents: EventItem[] = [
  { PK: 'EVENT#static-1', SK: 'METADATA', Title: 'Cloud Fundamentals Workshop', Description: 'Hands-on intro to AWS core services: EC2, S3, IAM, and Lambda.', Date: 'Monthly', Tag: 'WORKSHOP', Icon: '📅' },
  { PK: 'EVENT#static-2', SK: 'METADATA', Title: 'Build-a-thon Weekend', Description: '24-hour hackathon building real-world cloud solutions.', Date: 'Quarterly', Tag: 'BUILDATHON', Icon: '⚡' },
  { PK: 'EVENT#static-3', SK: 'METADATA', Title: 'Guest Speaker Series', Description: 'Industry professionals share insights on cloud careers.', Date: 'Bi-Monthly', Tag: 'TALK', Icon: '🎙️' },
  { PK: 'EVENT#static-4', SK: 'METADATA', Title: 'Certification Prep', Description: 'Study groups, practice exams, and exam vouchers.', Date: 'Ongoing', Tag: 'CERT', Icon: '🏆' },
  { PK: 'EVENT#static-5', SK: 'METADATA', Title: 'Networking Mixer', Description: 'Connect with fellow cloud enthusiasts and alumni.', Date: 'Monthly', Tag: 'SOCIAL', Icon: '🌐' },
  { PK: 'EVENT#static-6', SK: 'METADATA', Title: 'Project Showcase', Description: 'Demo your cloud projects to peers and faculty.', Date: 'End of Term', Tag: 'SHOWCASE', Icon: '📊' },
];

const schedule = [
  { time: "WEEK 1", label: "Workshop — Hands-on Lab" },
  { time: "WEEK 2", label: "Study Group — Certification Prep" },
  { time: "WEEK 3", label: "Guest Talk / Panel Discussion" },
  { time: "WEEK 4", label: "Project Work & Mentorship" },
];

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>(fallbackEvents);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/events/list")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.events.length > 0) setEvents(data.events);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = events.filter((e) => {
    const matchTag = filter === "ALL" || e.Tag === filter;
    const term = search.toLowerCase();
    const matchSearch = !term || e.Title.toLowerCase().includes(term) || e.Description.toLowerCase().includes(term);
    return matchTag && matchSearch;
  });

  const tags = ["ALL", ...new Set(events.map((e) => e.Tag))];

  return (
    <>
      <section className="relative overflow-hidden py-20 md:py-28" style={{
        backgroundImage: 'linear-gradient(rgba(13,13,20,0.85), rgba(13,13,20,0.92)), url(/images/workshop.jpg)',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <div className="absolute inset-0 bg-gradient-to-br from-orange/5 via-transparent to-purple/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 w-full px-5 md:px-10">
          <RevealOnScroll>
          <div className="console-badge border-white/20 text-white/80 bg-white/10">WORKSHOPS & HACKATHONS</div>
          <div className="flex justify-between gap-10 items-start flex-col lg:flex-row relative z-10 mt-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-[3.2rem] leading-tight tracking-tight text-white font-heading">
                EVENTS & <br /><span className="text-orange">WORKSHOPS</span>
              </h1>
              <p className="text-gray-400 max-w-[500px] mt-6 leading-relaxed">
                Join our hands-on workshops, buildathons, and speaker sessions. Every event is designed to level up your cloud skills.
              </p>
            </div>
            <div className="w-[120px] h-[120px] flex items-center justify-center text-[3rem] border-2 border-orange bg-white/5">📅</div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button key={tag} onClick={() => setFilter(tag)}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${
                  filter === tag ? "bg-orange text-white border-2 border-orange" : "bg-white text-text border-2 border-black/10 hover:border-black/30"
                }`}>
                {tag === "ALL" ? "ALL" : tag.charAt(0) + tag.slice(1).toLowerCase() + "S"}
              </button>
            ))}
          </div>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..." aria-label="Search events"
            className="px-4 py-2 border-2 border-black/10 bg-white text-text text-sm w-full sm:w-64 focus:border-orange focus:outline-none" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (<div key={i} className="card p-8 h-48 animate-pulse bg-gray-100" />))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-muted text-lg">No events match your criteria.</p>
            <button onClick={() => { setFilter("ALL"); setSearch(""); }} className="text-orange font-semibold text-sm mt-2 hover:underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((event, i) => (
              <RevealOnScroll key={event.PK} index={i}>
              <div className="card p-8 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{event.Icon || "📅"}</span>
                  <span className="text-xs border border-black/10 px-2 py-1 text-text-muted">{event.Tag}</span>
                </div>
                <h3 className="text-xl font-bold text-text mb-2">{event.Title}</h3>
                <p className="text-sm text-text-muted mb-3">{event.Description}</p>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <span>📆</span>
                  <span>{event.Date}</span>
                </div>
              </div>
              </RevealOnScroll>
            ))}
          </div>
        )}
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl border-t border-black/5">
        <div className="flex flex-col lg:flex-row gap-10 items-center">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-orange text-xs font-bold tracking-widest font-sans">// MONTHLY SCHEDULE</span>
              <span className="flex-1 h-px bg-black/10" />
            </div>
            <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-6 font-heading">WHAT HAPPENS EACH MONTH</h2>
            <p className="text-text-secondary max-w-[500px] mb-8">Our monthly cycle ensures continuous learning, hands-on practice, and community engagement.</p>
            <div className="space-y-3">
              {schedule.map((item) => (
                <div key={item.time} className="card py-3 px-4 flex items-center gap-4">
                  <div className="bg-orange text-white text-xs font-bold px-3 py-1 w-[80px] text-center">{item.time}</div>
                  <span className="text-text">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full lg:w-[400px] h-[300px] bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(rgba(241,239,230,0.7), rgba(241,239,230,0.85)), url(/images/workshop.jpg)' }} />
        </div>
      </section>
      </RevealOnScroll>
    </>
  );
}
