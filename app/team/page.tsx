"use client";

import { useState } from "react";
import RevealOnScroll from "../_components/RevealOnScroll";

const guildLeads = [
  {
    name: "Muhammad Hanan",
    role: "Chapter Captain",
    major: "BS Computer Science",
    bio: "Leading the AWS Builders Chapter at University of Layyah. Passionate about cloud architecture, serverless computing, and building a strong builder community on campus.",
    github: "#",
    linkedin: "#",
  },
];

type Department = 'ALL' | 'Executive Body' | 'Technical Team' | 'Events Team' | 'Outreach Team' | 'Media Team' | 'Content Team';

const departments: { key: Department; label: string }[] = [
  { key: 'ALL', label: 'All Members' },
  { key: 'Executive Body', label: 'Executive' },
  { key: 'Technical Team', label: 'Technical' },
  { key: 'Events Team', label: 'Events' },
  { key: 'Outreach Team', label: 'Outreach' },
  { key: 'Media Team', label: 'Media' },
  { key: 'Content Team', label: 'Content' },
];

type Member = {
  name: string;
  role: string;
  dept: Department;
  desc: string;
  photo?: string;
  github?: string;
  linkedin?: string;
};

const allMembers: Member[] = [
  { name: "Muhammad Bilal", role: "Co-Lead", dept: "Executive Body", desc: "Supporting the captain in driving the group's vision, coordinating activities, and ensuring smooth operations across all teams.", github: "#", linkedin: "#" },
  { name: "Ayesha Khan", role: "Workshop Lead", dept: "Technical Team", desc: "Designing and delivering hands-on AWS workshops, from EC2 basics to advanced serverless architectures.", github: "#", linkedin: "#" },
  { name: "Usman Ali", role: "Tech Lead", dept: "Technical Team", desc: "Leading technical projects and guiding members through real-world cloud implementations and best practices.", github: "#", linkedin: "#" },
  { name: "Hamza Iqbal", role: "DevOps Lead", dept: "Technical Team", desc: "Spearheading CI/CD pipelines, infrastructure as code, and containerization initiatives within the group.", github: "#", linkedin: "#" },
  { name: "Fatima Ahmed", role: "Events Lead", dept: "Events Team", desc: "Organizing hackathons, cloud challenges, and networking events that bring the builder community together.", github: "#", linkedin: "#" },
  { name: "Ali Raza", role: "Social Media", dept: "Outreach Team", desc: "Growing our online presence and engaging with the broader AWS community across social platforms.", github: "#", linkedin: "#" },
  { name: "Zainab Noor", role: "Content Lead", dept: "Content Team", desc: "Creating technical blog posts, tutorials, and documentation to help members learn cloud computing.", github: "#", linkedin: "#" },
  { name: "Eman Tariq", role: "Design Lead", dept: "Media Team", desc: "Crafting visual assets, branding materials, and presentation decks that communicate our message.", github: "#", linkedin: "#" },
  { name: "Abdullah Khan", role: "Outreach Coordinator", dept: "Outreach Team", desc: "Building partnerships with industry professionals and recruiting new talent for the group.", github: "#", linkedin: "#" },
  { name: "Hira Shah", role: "Media Lead", dept: "Media Team", desc: "Managing photography, video coverage, and multimedia content for all group events and activities.", github: "#", linkedin: "#" },
  { name: "Omar Farooq", role: "Research Associate", dept: "Content Team", desc: "Exploring emerging AWS services and compiling learning resources for the community.", github: "#", linkedin: "#" },
  { name: "Sara Ahmed", role: "Workshop Assistant", dept: "Events Team", desc: "Assisting in workshop delivery, setting up lab environments, and supporting participants.", github: "#", linkedin: "#" },
];

type Track = {
  name: string;
  members: string;
  desc: string;
  icon: string;
  topics: string[];
  image: string;
};

const tracks: Track[] = [
  {
    name: "Cloud Compute",
    members: "15+",
    icon: "⚡",
    desc: "Build scalable compute with EC2, serverless with Lambda, and container workloads with ECS.",
    topics: ["EC2", "Lambda", "ECS", "Auto Scaling"],
    image: "/images/coding.jpg",
  },
  {
    name: "Storage & Databases",
    members: "12+",
    icon: "🗄️",
    desc: "Design data layers that are fast, durable, and cost-efficient using managed AWS services.",
    topics: ["S3", "RDS", "DynamoDB", "Caching"],
    image: "/images/cloud-tech.jpg",
  },
  {
    name: "Security",
    members: "10+",
    icon: "🔐",
    desc: "Learn security-first building: IAM, encryption, network controls, and practical best practices.",
    topics: ["IAM", "KMS", "WAF", "Audit"],
    image: "/images/campus.jpg",
  },
  {
    name: "DevOps & Automation",
    members: "8+",
    icon: "🚀",
    desc: "Ship faster with CI/CD, Infrastructure as Code, and modern deployment workflows.",
    topics: ["CI/CD", "CloudFormation", "Docker", "Monitoring"],
    image: "/images/workshop.jpg",
  },
];

const deptPhoto: Record<Exclude<Department, 'ALL'>, string> = {
  'Executive Body': '/images/campus.jpg',
  'Technical Team': '/images/coding.jpg',
  'Events Team': '/images/workshop.jpg',
  'Outreach Team': '/images/hero-bg.jpg',
  'Media Team': '/images/team-collab.jpg',
  'Content Team': '/images/cloud-tech.jpg',
};

export default function TeamPage() {
  const members = allMembers;

  function getMemberPhoto(member: Member) {
    if (member.photo) return member.photo;
    if (member.dept === 'ALL') return '/images/team-collab.jpg';
    return deptPhoto[member.dept];
  }

  function isRealUrl(url?: string) {
    if (!url) return false;
    if (url === "#") return false;
    return /^https?:\/\//.test(url);
  }

  function getSocialLinkProps(url?: string) {
    const real = isRealUrl(url);
    return {
      href: real ? url! : "#",
      target: real ? "_blank" : undefined,
      rel: real ? "noopener noreferrer" : undefined,
      "aria-disabled": real ? undefined : true,
      onClick: real ? undefined : (e: React.MouseEvent<HTMLAnchorElement>) => e.preventDefault(),
      className: `text-xs font-black border border-black/10 bg-white px-3 py-1.5 hover:border-black/30 ${
        real ? "" : "opacity-60 cursor-not-allowed"
      }`,
    };
  }

  return (
    <div className="font-sans">
      <section
        className="relative overflow-hidden py-20 md:py-28"
        style={{
          backgroundImage:
            "linear-gradient(rgba(13,13,20,0.82), rgba(13,13,20,0.90)), url(/images/team-collab.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">
          <RevealOnScroll>
            <div className="console-badge border-white/20 text-white/80 bg-white/10">THE TEAM</div>
            <div className="flex justify-between gap-10 items-start flex-col lg:flex-row mt-6">
              <div className="max-w-2xl">
                <h1 className="text-4xl md:text-[3.2rem] leading-tight tracking-tight text-white">
                  MEET THE <br /><span className="text-orange">BUILDERS</span>
                </h1>
                <p className="text-gray-400 max-w-xl mt-6 leading-relaxed">
                  Meet the people driving the AWS Builders Chapter — leadership, community, and specialized focus areas.
                </p>
                
              </div>

              <div className="w-[120px] h-[120px] flex items-center justify-center text-[3rem] border-2 border-orange bg-white/5">
                👥
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <RevealOnScroll>
          <div className="console-badge">LEADERSHIP</div>
          <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-8 font-heading">
            Chapter Leadership
          </h2>

          <div className="card overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr]">
              <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[340px]">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(13,13,20,0.18), rgba(13,13,20,0.88)), url(/images/campus.jpg)",
                  }}
                />
                <div className="absolute inset-0 flex flex-col justify-end p-6">
                  <div className="text-xs tracking-widest text-white/70 font-black">CHAPTER CAPTAIN</div>
                  <div className="text-white font-black text-2xl md:text-3xl mt-3 font-heading">
                    {guildLeads[0].name}
                  </div>
                  <div className="text-orange font-black mt-2">{guildLeads[0].role}</div>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="text-sm text-text-muted font-black">{guildLeads[0].major}</div>
                <p className="text-text-secondary mt-4 leading-relaxed text-base md:text-lg max-w-3xl">
                  {guildLeads[0].bio}
                </p>

                <div className="mt-6 flex gap-2 flex-wrap">
                  <a {...getSocialLinkProps(guildLeads[0].github)} className={`btn-secondary py-3 px-5 text-sm md:text-base flex items-center gap-2 ${isRealUrl(guildLeads[0].github) ? "" : "opacity-70 cursor-not-allowed"}`}>
                    <span>🐙</span> GitHub
                  </a>
                  <a {...getSocialLinkProps(guildLeads[0].linkedin)} className={`btn-secondary py-3 px-5 text-sm md:text-base flex items-center gap-2 ${isRealUrl(guildLeads[0].linkedin) ? "" : "opacity-70 cursor-not-allowed"}`}>
                    <span>💼</span> LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      <section className="bg-surface-alt border-t border-black/5">
        <div className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
          <RevealOnScroll>
            <div className="console-badge">MEMBERS</div>
            <div className="flex items-start justify-between gap-6 flex-col md:flex-row mt-4 mb-8">
              <div>
                <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text font-heading">
                  Chapter Members
                </h2>
                <p className="text-text-muted text-sm mt-2">Meet the builders behind the chapter.</p>
              </div>
              <div className="text-sm text-text-muted border border-black/10 bg-white px-4 py-2">
                Total <span className="font-black text-text">{members.length}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {members.map((member, i) => (
                <RevealOnScroll key={member.name} index={i}>
                  <div className="card overflow-hidden">
                    <div className="relative aspect-[4/3]">
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${getMemberPhoto(member)})` }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-black/55" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 bg-black/30 backdrop-blur-sm border-t border-white/10">
                        <div className="text-white font-black text-lg leading-snug truncate">{member.name}</div>
                        <div className="text-white/80 text-sm truncate">{member.role}</div>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-sm text-text-muted leading-relaxed line-clamp-3">{member.desc}</p>

                      <div className="mt-5 flex items-center justify-end gap-3">
                        <div className="flex items-center gap-2">
                          <a {...getSocialLinkProps(member.github)}>🐙 GitHub</a>
                          <a {...getSocialLinkProps(member.linkedin)}>💼 LinkedIn</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl border-t border-black/5">
        <RevealOnScroll>
          <div className="console-badge">TRACKS</div>
          <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-8 font-heading">
            Focus Tracks
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tracks.map((t) => (
              <div key={t.name} className="card overflow-hidden">
                <div className="relative aspect-[16/9]">
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `linear-gradient(rgba(13,13,20,0.18), rgba(13,13,20,0.88)), url(${t.image})`,
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col justify-end p-6">
                    <div className="text-white/70 text-xs tracking-widest font-black">TRACK</div>
                    <div className="text-white font-black text-2xl mt-2 font-heading">{t.icon} {t.name}</div>
                    <div className="text-white/70 text-sm mt-2">{t.members} builders</div>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-sm text-text-muted leading-relaxed">{t.desc}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {t.topics.map((topic) => (
                      <span key={topic} className="text-xs border border-black/10 bg-white px-3 py-1 font-black text-text">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
