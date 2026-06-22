"use client";

import { useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../_components/RevealOnScroll";

const learningPaths = [
  { icon: "☁️", title: "Cloud Foundations", desc: "Learn core AWS concepts: regions, availability zones, IAM, billing, and the Well-Architected Framework.", duration: "2 weeks", level: "Beginner", tag: "FREE", image: "/images/cloud-tech.jpg" },
  { icon: "🖥️", title: "Compute & Networking", desc: "EC2, VPC, ELB, Auto Scaling, Route 53 — design and deploy fault-tolerant architectures.", duration: "3 weeks", level: "Intermediate", tag: "FREE", image: "/images/coding.jpg" },
  { icon: "🗄️", title: "Storage & Databases", desc: "S3, RDS, DynamoDB, ElastiCache — choose the right storage for any workload.", duration: "3 weeks", level: "Intermediate", tag: "FREE", image: "/images/cloud-tech.jpg" },
  { icon: "🔐", title: "Security & Compliance", desc: "IAM policies, encryption, KMS, Shield, WAF — secure your cloud environment.", duration: "2 weeks", level: "Advanced", tag: "PREMIUM", image: "/images/workshop.jpg" },
  { icon: "🤖", title: "AI & Machine Learning", desc: "SageMaker, Rekognition, Comprehend, Bedrock — build intelligent applications.", duration: "4 weeks", level: "Advanced", tag: "PREMIUM", image: "/images/coding.jpg" },
  { icon: "⚡", title: "DevOps & Automation", desc: "CI/CD, CloudFormation, Docker, Lambda — automate everything and ship faster.", duration: "3 weeks", level: "Advanced", tag: "PREMIUM", image: "/images/workshop.jpg" },
];

const resources = [
  { icon: "📘", title: "AWS Documentation", desc: "Official docs for every AWS service." },
  { icon: "🎓", title: "AWS Skill Builder", desc: "Free digital courses and learning plans." },
  { icon: "🏆", title: "AWS Cloud Quest", desc: "Learn by playing — a 3D role-playing game." },
  { icon: "📜", title: "AWS Whitepapers", desc: "Deep dives into architecture and best practices." },
  { icon: "💻", title: "Hands-on Labs", desc: "Practice with real AWS environments for free." },
  { icon: "📺", title: "YouTube Channel", desc: "Recorded workshops and tutorials from the chapter." },
];

type FilterKey = 'ALL' | 'Beginner' | 'Intermediate' | 'Advanced';
type TagKey = 'ALL' | 'FREE' | 'PREMIUM';

export default function LearningHubPage() {
  const [levelFilter, setLevelFilter] = useState<FilterKey>('ALL');
  const [tagFilter, setTagFilter] = useState<TagKey>('ALL');

  const filteredPaths = learningPaths.filter((p) => {
    const matchLevel = levelFilter === 'ALL' || p.level === levelFilter;
    const matchTag = tagFilter === 'ALL' || p.tag === tagFilter;
    return matchLevel && matchTag;
  });

  return (
    <>
      <section className="px-5 md:px-10 py-20 md:py-28 mx-auto relative overflow-hidden"
        style={{ background: '#0d0d14', backgroundImage: 'linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.85)), url(/images/cloud-tech.jpg)', backgroundSize: 'cover', backgroundPosition: 'center', maxWidth: '100%', paddingLeft: 'clamp(1.25rem, 5vw, 2.5rem)', paddingRight: 'clamp(1.25rem, 5vw, 2.5rem)' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 w-full">
          <RevealOnScroll>
          <div className="console-badge">LEARNING HUB</div>
          <div className="flex justify-between gap-10 items-start flex-col lg:flex-row relative z-10 mt-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-[3.2rem] leading-tight tracking-tight text-white">
                START YOUR <br /><span className="text-[#f1671d]">CLOUD JOURNEY</span>
              </h1>
              <p className="text-gray-400 max-w-xl mt-6 leading-relaxed">Structured learning paths, hands-on labs, and curated resources to help you master AWS from scratch.</p>
            </div>
            <div className="w-[120px] h-[120px] flex items-center justify-center text-[3rem] border-2 border-[#f1671d] bg-white/5">🚀</div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="console-badge">LEARNING PATHS</div>
        <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-2">CHOOSE YOUR PATH</h2>
        <p className="text-text-muted text-sm mb-6">Filter by level or access type</p>

        <div className="flex flex-wrap gap-3 mb-8">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Beginner', 'Intermediate', 'Advanced'] as const).map((l) => (
              <button key={l} onClick={() => setLevelFilter(l)}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${
                  levelFilter === l ? 'bg-orange text-white border-2 border-orange' : 'bg-white text-text border-2 border-black/10 hover:border-black/30'
                }`}>{l === 'ALL' ? 'All Levels' : l}</button>
            ))}
          </div>
          <span className="w-px bg-black/10 mx-2 hidden sm:block" />
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'FREE', 'PREMIUM'] as const).map((t) => (
              <button key={t} onClick={() => setTagFilter(t)}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${
                  tagFilter === t
                    ? t === 'FREE' ? 'bg-green text-white border-2 border-green' : 'bg-orange text-white border-2 border-orange'
                    : 'bg-white text-text border-2 border-black/10 hover:border-black/30'
                }`}>{t === 'ALL' ? 'All Access' : t === 'FREE' ? 'Free' : 'Premium'}</button>
            ))}
          </div>
        </div>

        {filteredPaths.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-muted text-lg">No paths match your filters.</p>
            <button onClick={() => { setLevelFilter('ALL'); setTagFilter('ALL'); }} className="text-orange font-semibold text-sm mt-2 hover:underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPaths.map((path, i) => (
              <RevealOnScroll key={path.title} index={i}>
              <div className="card overflow-hidden group">
                <div className="h-40 bg-cover bg-center relative" style={{ backgroundImage: `linear-gradient(rgba(241,239,230,0.82), rgba(241,239,230,0.90)), url(${path.image})` }}>
                  <span className={`absolute top-3 right-3 text-xs border px-2 py-1 ${path.tag === 'FREE' ? 'border-green text-green' : 'border-orange text-orange'}`}>{path.tag}</span>
                  <span className="absolute bottom-3 left-3 text-xs bg-white/90 px-2 py-1 border border-black/10">{path.level}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{path.icon}</span>
                    <h3 className="font-bold text-text">{path.title}</h3>
                  </div>
                  <p className="text-sm text-text-muted mb-3">{path.desc}</p>
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>⏱ {path.duration}</span>
                    <span>📊 {path.level}</span>
                  </div>
                </div>
              </div>
              </RevealOnScroll>
            ))}
          </div>
        )}
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-10 items-center">
          <div className="w-full lg:w-[400px] h-[300px] bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(rgba(241,239,230,0.85), rgba(241,239,230,0.85)), url(/images/workshop.jpg)' }} />
          <div className="flex-1">
            <div className="console-badge">RECOMMENDED</div>
            <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-6">START WITH CLOUD FOUNDATIONS</h2>
            <p className="text-text-secondary max-w-[500px] mb-6">No prior cloud experience? No problem. Our Cloud Foundations path walks you through everything you need to know — from AWS account setup to core services.</p>
            <Link href="/create-passport" className="btn-primary">ENROLL NOW</Link>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="console-badge">RESOURCES</div>
        <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-8">ADDITIONAL RESOURCES</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((res, i) => (
            <RevealOnScroll key={res.title} index={i}>
            <div className="card py-4 px-5 flex items-start gap-3">
              <span className="text-xl">{res.icon}</span>
              <div>
                <h3 className="font-semibold text-text">{res.title}</h3>
                <p className="text-sm text-text-muted">{res.desc}</p>
              </div>
            </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>
      </RevealOnScroll>
    </>
  );
}
