import Link from "next/link";
import RevealOnScroll from "../_components/RevealOnScroll";

const benefits = [
  { icon: "🪪", title: "Digital Badge", desc: "Earn a verified AWS Builder digital badge." },
  { icon: "☁️", title: "Free Credits", desc: "Get AWS credits to experiment and build." },
  { icon: "📚", title: "Learning Resources", desc: "Access curated learning paths and labs." },
  { icon: "🤝", title: "Community Access", desc: "Join the chapter and connect with peers." },
  { icon: "🏆", title: "Certification Support", desc: "Vouchers and study groups for exams." },
  { icon: "📋", title: "Project Portfolio", desc: "Showcase your builds on your profile." },
];

export default function PassportGatewayPage() {
  return (
    <>
      <section
        className="px-5 md:px-10 py-20 md:py-28 mx-auto relative overflow-hidden"
        style={{
          background: '#0d0d14',
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.85)), url(/images/cloud-tech.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maxWidth: '100%',
          paddingLeft: 'clamp(1.25rem, 5vw, 2.5rem)',
          paddingRight: 'clamp(1.25rem, 5vw, 2.5rem)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-orange/10 via-transparent to-purple/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10 w-full">
          <RevealOnScroll>
          <div className="console-badge">STUDENT PASSPORT</div>
          <div className="flex justify-between gap-10 items-start flex-col lg:flex-row relative z-10 mt-6">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-[3.2rem] leading-tight tracking-tight text-white">
                AWS BUILDER
                <br />
                <span className="text-[#f1671d]">STUDENT PASSPORT</span>
              </h1>
              <p className="text-gray-400 max-w-xl mt-6 leading-relaxed">
                Your gateway to AWS cloud learning. Create your Student Passport to track progress, earn badges, and unlock exclusive benefits.
              </p>
            </div>
            <div className="w-[120px] h-[120px] flex items-center justify-center text-[3rem] border-2 border-[#f1671d] bg-white/5">
              🛂
            </div>
          </div>
          </RevealOnScroll>
        </div>
      </section>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="console-badge">WHY JOIN</div>
            <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-6">
              UNLOCK YOUR CLOUD POTENTIAL
            </h2>
            <p className="text-text-secondary mb-8">
              The AWS Builder Student Passport is your all-access pass to the world of cloud computing. Track your learning journey, earn recognition, and build real cloud skills — all while having fun.
            </p>
            <Link href="/create-passport" className="btn-primary">
              CREATE YOUR PASSPORT
            </Link>
          </div>
          <div
            className="w-full h-[300px] rounded-xl bg-cover bg-center"
            style={{
              backgroundImage: 'linear-gradient(rgba(241,239,230,0.85), rgba(241,239,230,0.93)), url(/images/coding.jpg)',
            }}
          />
        </div>
      </section>
      </RevealOnScroll>

      <RevealOnScroll>
      <section className="px-5 md:px-10 py-16 md:py-24 mx-auto max-w-7xl">
        <div className="console-badge">BENEFITS</div>
        <h2 className="text-3xl md:text-[2.4rem] leading-tight tracking-tight text-text mt-4 mb-8">
          WHAT YOU GET
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {benefits.map((benefit, i) => (
            <RevealOnScroll key={benefit.title} index={i}>
            <div className="card py-4 px-5 flex items-start gap-3">
              <span className="text-xl">{benefit.icon}</span>
              <div>
                <h3 className="font-semibold text-text">{benefit.title}</h3>
                <p className="text-sm text-text-muted">{benefit.desc}</p>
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
