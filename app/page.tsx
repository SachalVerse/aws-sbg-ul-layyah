import Link from "next/link";
import RevealOnScroll from "./_components/RevealOnScroll";
import HeroCarousel from "./_components/HeroCarousel";

const awsServices = [
  { icon: "☁️", title: "CLOUD COMPUTE", desc: "EC2, Lambda, auto-scaling — learn the compute services that power modern apps." },
  { icon: "🗄️", title: "STORAGE & DB", desc: "S3, RDS, DynamoDB — store anything, query everything, pay per use." },
  { icon: "🌐", title: "NETWORKING", desc: "VPC, Route 53, CloudFront — design secure, global networks." },
  { icon: "🔐", title: "SECURITY & IAM", desc: "Identity, encryption, compliance — build secure from day one." },
  { icon: "🤖", title: "AI / MACHINE LEARNING", desc: "SageMaker, Rekognition, Bedrock — put AI in your apps." },
  { icon: "⚡", title: "DEVOPS & CI/CD", desc: "CodePipeline, CloudFormation, Docker — ship fast, ship safe." },
];

const phases = [
  { icon: "🎯", phase: "Phase 01", label: "ONBOARDING", color: "text-orange" },
  { icon: "📡", phase: "Phase 02", label: "WORKSHOPS", color: "text-blue" },
  { icon: "⚡", phase: "Phase 03", label: "BUILDATHON", color: "text-orange" },
  { icon: "🏆", phase: "Phase 04", label: "SHOWCASE", color: "text-green" },
];

const stats = [
  { value: "1,100+", label: "MEETUP MEMBERS" },
  { value: "8+", label: "EVENTS HOSTED" },
  { value: "1", label: "UNIVERSITY · LAYYAH" },
];

export default function HomePage() {
  return (
    <>
      <HeroCarousel />

      <section className="border-t border-black/5">
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-24">
          <RevealOnScroll>
          <div className="text-center text-xs tracking-widest font-bold mb-10 text-text-muted font-sans">
            // AWS STUDENT BUILDER GROUP
          </div>
          <div className="flex flex-wrap md:flex-nowrap gap-6 md:gap-0">
            {stats.map((stat, i) => (
              <RevealOnScroll key={stat.label} index={i}>
                <div className="flex-1 md:text-center px-5 md:px-10 py-6 md:py-8 border-t md:border-t-0 md:border-l border-black/5 first:border-t-0">
                  <strong className="block text-orange text-[1.8rem] md:text-[2.2rem] leading-tight font-bold">{stat.value}</strong>
                  <span className="block mt-2 leading-snug text-sm text-text-muted tracking-wider">{stat.label}</span>
                </div>
              </RevealOnScroll>
            ))}
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="border-t border-black/5 bg-surface-alt">
        <div className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
          <RevealOnScroll>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-orange text-xs font-bold tracking-widest font-sans">// AWS SERVICES</span>
            <span className="flex-1 h-px bg-black/10" />
          </div>
          <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mb-3 font-heading">
            WHAT WE BUILD
          </h2>
          <p className="text-text-secondary md:text-base max-w-[500px] mb-10">
            Explore the AWS services you can master through workshops and buildathons.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {awsServices.map((svc, i) => (
              <RevealOnScroll key={svc.title} index={i}>
              <div className="aws-service-card">
                <div className="icon-box">{svc.icon}</div>
                <h3>{svc.title}</h3>
                <p>{svc.desc}</p>
              </div>
              </RevealOnScroll>
            ))}
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="border-t border-black/5">
        <div className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
          <RevealOnScroll>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-orange text-xs font-bold tracking-widest font-sans">// PROGRAM</span>
            <span className="flex-1 h-px bg-black/10" />
          </div>
          <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mb-3 font-heading">
            YOUR JOURNEY
          </h2>
          <p className="text-text-secondary md:text-base max-w-[500px] mb-10">
            Four phases — from joining to building real-world cloud projects.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {phases.map((ph, i) => (
              <RevealOnScroll key={ph.label} index={i}>
              <div className="card p-8 border-l-4 border-l-orange">
                <div className="text-2xl mb-3">{ph.icon}</div>
                <div className="text-xs tracking-widest uppercase text-text-muted font-sans">{ph.phase}</div>
                <h3 className={`text-lg font-bold mt-1 ${ph.color}`}>{ph.label}</h3>
                <p className="mt-3 text-sm text-text-muted leading-relaxed">
                  {ph.phase === "Phase 01" && "Welcome to the chapter. Get your AWS Builder ID, join our community channels, and set up your first cloud account."}
                  {ph.phase === "Phase 02" && "Hands-on workshops every month. Build real apps with AWS services guided by industry mentors."}
                  {ph.phase === "Phase 03" && "24-hour buildathon where teams compete to solve real-world problems using cloud technology."}
                  {ph.phase === "Phase 04" && "Showcase your projects to peers, faculty, and industry judges. Win prizes and recognition."}
                </p>
              </div>
              </RevealOnScroll>
            ))}
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="relative overflow-hidden py-20 md:py-32 border-t border-black/5" style={{
        background: '#0d0d14',
      }}>
        <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10 px-5">
          <RevealOnScroll>
          <span className="text-orange text-xs font-bold tracking-widest font-sans">// HANDS-ON LEARNING</span>
          <h2 className="text-3xl md:text-[2.8rem] leading-tight tracking-tight text-white mt-4 mb-6 font-heading">
            CODE. DEPLOY. INNOVATE.
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto mb-8">
            From EC2 instances to Lambda functions — build production-ready solutions
            using the full AWS platform. No prior cloud experience needed.
          </p>
          <Link href="/learning-hub" className="btn-primary">
            START BUILDING
          </Link>
          </RevealOnScroll>
        </div>
      </section>

      <section className="border-t border-black/5 bg-surface-alt">
        <div className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
          <RevealOnScroll>
          <div className="text-center mb-12">
            <span className="text-orange text-xs font-bold tracking-widest font-sans">// WHY JOIN US</span>
            <h2 className="text-3xl md:text-[2.8rem] leading-tight tracking-tight text-text mt-4 font-heading">
              GROW WITH THE CHAPTER
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="card card-accent-orange p-6">
              <div className="text-2xl mb-3">📘</div>
              <h3 className="text-base font-bold text-text mb-1">Structured Learning Path</h3>
              <p className="text-sm text-text-muted">From cloud basics to advanced architecture, follow a proven curriculum.</p>
            </div>
            <div className="card card-accent-purple p-6">
              <div className="text-2xl mb-3">🤝</div>
              <h3 className="text-base font-bold text-text mb-1">Peer Community</h3>
              <p className="text-sm text-text-muted">Learn alongside fellow students. Debug together, grow faster.</p>
            </div>
            <div className="card card-accent-blue p-6">
              <div className="text-2xl mb-3">🏆</div>
              <h3 className="text-base font-bold text-text mb-1">Competitions & Swag</h3>
              <p className="text-sm text-text-muted">Buildathons, AWS credits, and chapter swag for winners.</p>
            </div>
            <div className="card card-accent-green p-6">
              <div className="text-2xl mb-3">🎤</div>
              <h3 className="text-base font-bold text-text mb-1">Industry Events</h3>
              <p className="text-sm text-text-muted">Guest workshops and networking with AWS professionals.</p>
            </div>
            <div className="card card-accent-pink p-6">
              <div className="text-2xl mb-3">📜</div>
              <h3 className="text-base font-bold text-text mb-1">Certification Support</h3>
              <p className="text-sm text-text-muted">Exam vouchers, study groups, practice tests for AWS Certs.</p>
            </div>
            <div className="card card-accent-orange p-6">
              <div className="text-2xl mb-3">💼</div>
              <h3 className="text-base font-bold text-text mb-1">Portfolio Projects</h3>
              <p className="text-sm text-text-muted">Real-world projects that stand out on your resume and GitHub.</p>
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <section className="relative overflow-hidden py-20 md:py-32 border-t border-black/5" style={{
        background: '#0d0d14',
      }}>
        <div className="absolute inset-0 bg-gradient-to-br from-orange/8 via-transparent to-purple/8 pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10 px-5">
          <RevealOnScroll>
          <div className="text-4xl mb-4">🚀</div>
          <h2 className="text-3xl md:text-[2.8rem] leading-tight tracking-tight text-white mb-4 font-heading">
            READY TO START YOUR CLOUD JOURNEY?
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto mb-8">
            Join the AWS Student Builder Group at University of Layyah. No cloud experience required — just curiosity and a willingness to build.
          </p>
          <Link href="/create-passport" className="btn-primary">
            GET STARTED
          </Link>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
