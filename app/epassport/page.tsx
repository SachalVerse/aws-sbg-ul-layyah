"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

interface Profile {
  UserID: string;
  Email: string;
  FullName: string;
  University?: string;
  Department?: string;
  YearOfStudy?: string;
}

const badgeThresholds = [
  { min: 0, title: "Cloud Novice", icon: "☁️", desc: "Joined the chapter and started the journey." },
  { min: 2, title: "Compute Master", icon: "🖥️", desc: "Built compute workloads and practiced scaling." },
  { min: 4, title: "Storage Guru", icon: "🗄️", desc: "Designed data-first solutions using AWS storage." },
  { min: 6, title: "Security Scout", icon: "🔐", desc: "Applied IAM + best practices across projects." },
  { min: 8, title: "AI Explorer", icon: "🤖", desc: "Explored AI services and shipped an AI feature." },
  { min: 10, title: "DevOps Star", icon: "⚡", desc: "Automated deploys with CI/CD and IaC." },
];

export default function EpassportPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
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
          if (!cancelled) setError("Please sign in to view your e-passport.");
          return;
        }

        const userId = me.user?.UserID as string;
        if (!userId) {
          if (!cancelled) setError("Session is missing user information. Please sign in again.");
          return;
        }

        const [profileData, attendanceData] = await Promise.all([
          fetch(`/api/profile?userId=${encodeURIComponent(userId)}`).then((r) => r.json()),
          fetch(`/api/events/attendance?userId=${encodeURIComponent(userId)}`).then((r) => r.json()),
        ]);

        if (cancelled) return;

        if (profileData?.success && profileData.profile) setProfile(profileData.profile);
        else setProfile(me.user);

        if (attendanceData?.success) {
          const attended = Array.isArray(attendanceData.attended) ? attendanceData.attended : [];
          setAttendedCount(attended.length);
        }
      } catch {
        if (!cancelled) setError("Network error.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const earnedBadges = useMemo(
    () => badgeThresholds.filter((b) => attendedCount >= b.min),
    [attendedCount]
  );

  const currentBadge = earnedBadges.at(-1);
  const nextBadge = badgeThresholds.find((b) => attendedCount < b.min);
  const nextTarget = nextBadge?.min ?? attendedCount;
  const progressPct = nextTarget === 0 ? 100 : Math.min(100, Math.round((attendedCount / nextTarget) * 100));

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="card p-8 w-full max-w-md text-center">
          <div className="text-4xl mb-4">🪪</div>
          <div className="text-text text-lg font-black font-heading">Loading e-passport...</div>
          <div className="text-text-muted text-sm mt-2">Preparing your builder identity card.</div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen px-5 py-16">
        <div className="max-w-lg mx-auto text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-2xl font-black text-text mb-3 font-heading">Sign in required</h1>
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
      <section
        className="relative overflow-hidden py-16 md:py-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(13,13,20,0.88), rgba(13,13,20,0.92)), url(/images/coding.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-5 md:px-10 relative z-10">
          <div className="flex items-start justify-between gap-6 flex-col md:flex-row">
            <div className="min-w-0">
              <div className="console-badge border-white/20 text-white/80 bg-white/10">E-PASSPORT</div>
              <h1 className="text-3xl md:text-[3rem] leading-tight tracking-tight text-white font-heading mt-5">
                Builder ID Card
              </h1>
              <p className="text-white/60 mt-3 text-sm">Badges + progress for AWS Builders Chapter (Layyah).</p>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <Link href="/dashboard" className="btn-secondary !bg-transparent !text-white !border-white/30 hover:!bg-white/10 text-center flex-1 md:flex-none">
                DASHBOARD
              </Link>
              <button onClick={handleSignOut} className="btn-secondary !bg-transparent !text-white !border-white/30 hover:!bg-white/10 flex-1 md:flex-none">
                SIGN OUT
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 md:px-10 py-12 md:py-16 mx-auto max-w-5xl">
        <div className="card p-8 mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-orange/15 flex items-center justify-center text-2xl md:text-3xl shrink-0 border border-black/10">
              🪪
            </div>
            <div className="flex-1 text-center md:text-left min-w-0">
              <h2 className="text-xl md:text-2xl font-black text-text break-words font-heading">
                {profile?.FullName}
              </h2>
              <p className="text-orange font-black mt-1">{currentBadge?.title || "Builder"}</p>
              <p className="text-sm text-text-muted mt-1 break-words">
                {profile?.University}{profile?.Department ? ` · ${profile.Department}` : ""}
              </p>
              <p className="text-sm text-text-muted mt-1 break-all">{profile?.Email}</p>
            </div>

            <div className="flex flex-row md:flex-col gap-6 text-center">
              <div>
                <div className="text-2xl md:text-3xl font-black text-text">{attendedCount}</div>
                <p className="text-xs text-text-muted tracking-widest font-black">ATTENDED</p>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-black text-orange">{earnedBadges.length}</div>
                <p className="text-xs text-text-muted tracking-widest font-black">BADGES</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="card p-8">
            <h3 className="text-lg font-black text-text mb-4 font-heading">Badge Timeline</h3>
            <div className="space-y-3">
              {badgeThresholds.map((b) => {
                const earned = attendedCount >= b.min;
                return (
                  <div key={b.title} className={`flex items-start gap-4 border ${earned ? "border-orange/25 bg-orange/5" : "border-black/10"} p-4`}>
                    <div className={`w-10 h-10 flex items-center justify-center text-xl ${earned ? "bg-orange text-white" : "bg-black/5 text-text"}`}>
                      {b.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="text-text font-black">{b.title}</div>
                        <div className="text-xs text-text-muted">· {b.min}+ attended</div>
                      </div>
                      <div className="text-sm text-text-muted mt-1">{b.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-8">
            <h3 className="text-lg font-black text-text mb-4 font-heading">Next Milestone</h3>
            {nextBadge ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-text-muted text-xs tracking-widest font-black">NEXT BADGE</div>
                    <div className="text-text font-black mt-1">{nextBadge.icon} {nextBadge.title}</div>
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
                <div className="mt-5 flex gap-3">
                  <Link href="/events" className="btn-primary py-3 px-6 text-center flex-1">
                    FIND EVENTS
                  </Link>
                  <Link href="/learning-hub" className="btn-secondary py-3 px-6 text-center flex-1">
                    LEARNING HUB
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="text-text font-black">{currentBadge?.icon} {currentBadge?.title}</div>
                <div className="text-text-muted text-sm mt-2">
                  All badges unlocked. Keep building and mentoring other students.
                </div>
                <div className="mt-5">
                  <Link href="/events" className="btn-primary py-3 px-6 text-center w-full">
                    KEEP BUILDING
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="card p-8">
          <h3 className="text-lg font-black text-text mb-4 font-heading">Earned Badges</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {badgeThresholds.map((b) => {
              const earned = attendedCount >= b.min;
              return (
                <div key={b.title} className={`border p-4 text-center ${earned ? "border-orange/25 bg-orange/5" : "border-black/10"}`}>
                  <div className="text-2xl mb-2">{b.icon}</div>
                  <div className={`text-sm font-black ${earned ? "text-text" : "text-text-muted"}`}>{b.title}</div>
                  <div className="text-xs text-text-muted mt-1">{earned ? "Unlocked" : `Locked · ${b.min}+ attended`}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
