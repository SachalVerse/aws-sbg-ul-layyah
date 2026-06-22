const socials = [
  { label: 'MEETUP', icon: 'Ⓜ', href: '#', bg: '#ec1f6a' },
  { label: 'INSTAGRAM', icon: '📷', href: '#', bg: '#ec1f6a' },
  { label: 'WHATSAPP', icon: '💬', href: '#', bg: '#25d366' },
  { label: 'LINKEDIN', icon: '🔗', href: '#', bg: '#4aa3ec' },
]

export default function Footer() {
  return (
    <footer className="bg-[#15151a] text-[#ccc] px-5 md:px-10 pt-14 pb-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
      <div className="flex gap-10 md:gap-20 flex-col md:flex-row pb-10 border-b border-white/10">
        <div className="flex-[2] min-w-[260px]">
          <div className="font-heading font-black text-white text-lg mb-4 flex items-center gap-2">
            <span className="text-[#f1671d]">◉</span> AWS <span className="text-[#f1671d]">BUILDERS</span> // CHAPTER · LAYYAH
          </div>
          <p className="text-sm leading-relaxed font-sans text-[#999] max-w-[360px]">
            AWS Builders Chapter at University of Layyah. Learn cloud, build real projects, and grow with the community.
          </p>
        </div>
        <div>
          <h4 className="text-white font-sans text-xs tracking-widest mb-5 font-bold uppercase">
            Navigate
          </h4>
          <ul className="space-y-3">
            {['Events', 'Learning Hub', 'Team', 'Contact'].map((item) => (
              <li key={item}>
                <a href={`/${item.toLowerCase().replace(' ', '-')}`} className="text-sm font-sans text-[#999] hover:text-[#f1671d] transition-colors">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-sans text-xs tracking-widest mb-5 font-bold uppercase">
            Community
          </h4>
          <div className="flex flex-col gap-2.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-sans text-white font-bold px-4 py-2.5 flex items-center gap-2 transition-all hover:brightness-110"
                style={{ background: s.bg }}
              >
                <span>{s.icon}</span>
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="text-xs text-[#777] pt-6 font-sans">
        © 2026 AWS Builders Chapter · University of Layyah · Katchehry Road, Layyah, Punjab, Pakistan
      </div>
      </div>
    </footer>
  )
}
