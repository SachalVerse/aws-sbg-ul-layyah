"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Profile {
  UserID: string;
  Email: string;
  FullName: string;
  University?: string;
  Department?: string;
  YearOfStudy?: string;
}

interface EventItem {
  PK: string;
  Title: string;
  Description: string;
  Date: string;
  Tag: string;
  Icon: string;
}

const badgeThresholds = [
  { min: 0, label: "Cloud Novice", icon: "☁️" },
  { min: 2, label: "Compute Master", icon: "🖥️" },
  { min: 4, label: "Storage Guru", icon: "🗄️" },
  { min: 6, label: "Security Scout", icon: "🔐" },
  { min: 8, label: "AI Explorer", icon: "🤖" },
  { min: 10, label: "DevOps Star", icon: "⚡" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [myRsvps, setMyRsvps] = useState<string[]>([]);
  const [attendedCount, setAttendedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const meRes = await fetch("/api/auth/me");
        const me = await meRes.json();
        if (!me?.success) {
          if (!cancelled) setError("Please sign in to view your dashboard.");
          return;
        }

        const userId = me.user?.UserID as string;
        if (!userId) {
          if (!cancelled) setError("Session is missing user information. Please sign in again.");
          return;
        }

        if (!cancelled) setProfile(me.user);

        const [eventsData, attendanceData, profileData] = await Promise.all([
          fetch("/api/events/list").then((r) => r.json()),
          fetch(`/api/events/attendance?userId=${encodeURIComponent(userId)}`).then((r) => r.json()),
          fetch(`/api/profile?userId=${encodeURIComponent(userId)}`).then((r) => r.json()),
        ]);

        if (cancelled) return;

        if (profileData?.success && profileData.profile) setProfile(profileData.profile);

        if (eventsData?.success) setEvents(eventsData.events || []);

        if (attendanceData?.success) {
          const attended = Array.isArray(attendanceData.attended) ? attendanceData.attended : [];
          setAttendedCount(attended.length);
          setMyRsvps(attended.map((a: { EventID: string }) => `EVENT#${a.EventID}`));
        }
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRsvp = async (eventId: string) => {
    if (!profile) return;
    try {
      const res = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          EventID: eventId.replace("EVENT#", ""),
          UserID: profile.UserID,
          FullName: profile.FullName,
          Status: "RSVP",
        }),
      });
      if (res.ok || res.status === 409) {
        setMyRsvps((prev) => [...prev, eventId]);
      } else {
        const data = await res.json();
        alert(data.error || "RSVP failed");
      }
    } catch {
      alert("Network error");
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const currentBadge = [...badgeThresholds].reverse().find((b) => attendedCount >= b.min);
  const nextBadge = badgeThresholds.find((b) => attendedCount < b.min);
  const nextTarget = nextBadge?.min ?? attendedCount;
  const progressPct = nextTarget === 0 ? 100 : Math.min(100, Math.round((attendedCount / nextTarget) * 100));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="card p-8 w-full max-w-md text-center">
          <div className="text-4xl mb-4">⏳</div>
          <div className="text-text text-lg font-bold font-heading">Loading dashboard...</div>
          <div className="text-text-muted text-sm mt-2">Fetching your passport, progress, and events.</div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen px-5 py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-text mb-3 font-heading">Sign in required</h1>
          <p className="text-text-muted mb-6">{error}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login" className="btn-primary text-center">SIGN IN</Link>
            <Link href="/create-passport" className="btn-secondary text-center">CREATE PASSPORT</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {profile && (
        <>
          <section
            className="relative overflow-hidden py-16 md:py-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(13,13,20,0.88), rgba(13,13,20,0.92)), url(/images/cloud-tech.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
            <div className="max-w-6xl mx-auto px-5 md:px-10 relative z-10">
              <div className="flex items-start justify-between gap-6 flex-col md:flex-row">
                <div className="min-w-0">
                  <div className="console-badge border-white/20 text-white/80 bg-white/10">DASHBOARD</div>
                  <h1 className="text-3xl md:text-[3rem] leading-tight tracking-tight text-white font-heading mt-5 break-words">
                    {profile.FullName}
                  </h1>
                  <p className="text-white/60 mt-3 text-sm break-all">{profile.Email}</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <Link href="/epassport" className="btn-secondary !bg-transparent !text-white !border-white/30 hover:!bg-white/10 text-center flex-1 md:flex-none">
                    E-PASSPORT
                  </Link>
                  <button onClick={handleSignOut} className="btn-secondary !bg-transparent !text-white !border-white/30 hover:!bg-white/10 flex-1 md:flex-none">
                    SIGN OUT
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="px-5 md:px-10 py-12 md:py-16 mx-auto max-w-6xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
              <div className="card p-6">
                <div className="text-2xl mb-2">🪪</div>
                <h3 className="text-text font-bold text-sm">Passport</h3>
                <div className="mt-2 text-xs text-text-muted space-y-1">
                  <p className="break-words">{profile.Department && `${profile.Department} · `}{profile.YearOfStudy}</p>
                  <p className="break-words">{profile.University}</p>
                </div>
              </div>
              <div className="card p-6">
                <div className="text-2xl mb-2">📅</div>
                <h3 className="text-text font-bold text-sm">RSVPs</h3>
                <div className="text-3xl font-black text-orange mt-2">{myRsvps.length}</div>
              </div>
              <div className="card p-6">
                <div className="text-2xl mb-2">✅</div>
                <h3 className="text-text font-bold text-sm">Attended</h3>
                <div className="text-3xl font-black text-green mt-2">{attendedCount}</div>
              </div>
              <div className="card p-6">
                <div className="text-2xl mb-2">{currentBadge?.icon || "🏆"}</div>
                <h3 className="text-text font-bold text-sm">Current Badge</h3>
                <div className="text-lg font-black text-orange mt-2">{currentBadge?.label || "No badge yet"}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-10">
              <div className="card p-6">
                <h2 className="text-lg font-black text-text mb-4 font-heading">Badge Progress</h2>
                <div className="flex gap-2 flex-wrap">
                  {badgeThresholds.map((b) => (
                    <div
                      key={b.label}
                      className={`px-3 py-2 text-xs font-black border ${
                        attendedCount >= b.min
                          ? "border-orange/40 bg-orange/5 text-orange"
                          : "border-black/10 text-text-muted"
                      }`}
                    >
                      {b.icon} {b.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <h2 className="text-lg font-black text-text mb-4 font-heading">Next Milestone</h2>
                {nextBadge ? (
                  <>
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-text-muted text-xs tracking-widest font-black">NEXT BADGE</div>
                        <div className="text-text font-black mt-1">{nextBadge.icon} {nextBadge.label}</div>
                        <div className="text-text-muted text-sm mt-1">
                          Attend {nextBadge.min - attendedCount} more event(s) to unlock.
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-orange font-black text-2xl">{progressPct}%</div>
                        <div className="text-text-muted text-xs">to {nextBadge.min}</div>
                      </div>
                    </div>
                    <div className="mt-4 h-2 bg-black/10">
                      <div className="h-2 bg-orange" style={{ width: `${progressPct}%` }} />
                    </div>
                  </>
                ) : (
                  <div className="text-text-muted text-sm">
                    You unlocked all badges. Keep building and helping others in the chapter.
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-2xl font-black text-text font-heading">Upcoming Events</h2>
              <Link href="/events" className="btn-secondary py-3 px-5 text-sm">
                VIEW ALL
              </Link>
            </div>

            {events.length === 0 ? (
              <div className="card p-10 text-center">
                <p className="text-text-muted">No upcoming events yet. Check back soon.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map((evt) => {
                  const rsvped = myRsvps.includes(evt.PK);
                  return (
                    <div key={evt.PK} className="card p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{evt.Icon || "📅"}</span>
                            <div className="text-xs border border-black/10 px-2 py-1 text-text-muted shrink-0">{evt.Tag}</div>
                          </div>
                          <h3 className="text-text font-black mt-3 font-heading">{evt.Title}</h3>
                          <p className="text-sm text-text-muted mt-2 leading-relaxed">{evt.Description}</p>
                          <div className="flex items-center gap-3 mt-4 text-xs text-text-muted">
                            <span>📆 {evt.Date}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRsvp(evt.PK)}
                        disabled={rsvped}
                        className={`mt-5 w-full py-3 text-sm font-black border ${
                          rsvped
                            ? "bg-green/10 border-green/30 text-green cursor-default"
                            : "bg-orange border-orange text-white hover:brightness-110"
                        }`}
                      >
                        {rsvped ? "✓ RSVP CONFIRMED" : "RSVP NOW"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
