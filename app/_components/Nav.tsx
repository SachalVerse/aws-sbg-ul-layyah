'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const links = [
  { href: '/', label: 'HOME' },
  { href: '/events', label: 'EVENTS' },
  { href: '/learning-hub', label: 'LEARNING HUB' },
  { href: '/team', label: 'TEAM' },
  { href: '/contact', label: 'CONTACT' },
  { href: '/create-passport', label: 'PASSPORT' },
]

export default function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<{ FullName?: string } | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => { if (data.authenticated) setUser(data.user); })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <nav className="bg-[#15151a] flex items-center justify-between px-5 md:px-10 py-4 sticky top-0 z-50 border-b border-white/10">
      <Link href="/" className="flex items-center gap-2.5 font-black text-lg shrink-0 text-white">
        <span className="text-[#f1671d] text-xl">◉</span>
        <span className="font-heading">AWS BUILDERS</span>
        <span className="text-[#f1671d]/60 font-normal text-xs hidden sm:inline">// CHAPTER · LAYYAH</span>
      </Link>

      <div className="hidden lg:flex items-center gap-1 text-[.8rem] font-bold tracking-wider font-sans">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 transition-colors ${
              isActive(link.href)
                ? 'text-[#f1671d] bg-white/5'
                : 'text-white/60 hover:text-[#f1671d]'
            }`}
          >
            {link.label}
          </Link>
        ))}
        {loaded && user && (
          <Link
            href="/dashboard"
            className={`px-4 py-2 transition-colors ${
              isActive('/dashboard')
                ? 'text-[#f1671d] bg-white/5'
                : 'text-white/60 hover:text-[#f1671d]'
            }`}
          >
            DASHBOARD
          </Link>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-3">
          {loaded && user ? (
            <Link
              href="/dashboard"
              className="bg-white/10 text-white font-bold px-4 py-2.5 text-[.8rem] hover:bg-white/20 transition-all tracking-wide font-sans"
            >
              {user.FullName?.split(' ')[0] || 'DASHBOARD'}
            </Link>
          ) : (
            <Link
              href={loaded ? '/login' : '/create-passport'}
              className="bg-white/10 text-white font-bold px-4 py-2.5 text-[.8rem] hover:bg-white/20 transition-all tracking-wide font-sans"
            >
              {loaded ? 'SIGN IN' : 'JOIN'}
            </Link>
          )}
          <Link
            href="/passport-gateway"
            className="bg-[#f1671d] text-white font-extrabold px-5 py-2.5 font-sans text-[.8rem] hover:brightness-110 transition-all tracking-wide border-2 border-[#15151a]"
          >
            JOIN CHAPTER
          </Link>
        </div>
        <button
          className="lg:hidden text-xl leading-none p-1 text-white/60 hover:text-[#f1671d]"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <div className="absolute top-full left-0 right-0 bg-[#15151a] border-b border-white/10 flex flex-col p-5 gap-2 lg:hidden z-50 animate-slide-down max-h-[80vh] overflow-y-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`px-4 py-3 text-sm font-bold tracking-wider font-sans ${
                isActive(link.href) ? 'text-[#f1671d] bg-white/5' : 'text-white/60 hover:text-[#f1671d]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {loaded && user && (
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className={`px-4 py-3 text-sm font-bold tracking-wider font-sans ${
                isActive('/dashboard') ? 'text-[#f1671d] bg-white/5' : 'text-white/60 hover:text-[#f1671d]'
              }`}
            >
              DASHBOARD
            </Link>
          )}
          {loaded && user && (
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' })
                window.location.href = '/'
              }}
              className="px-4 py-3 text-sm font-bold tracking-wider font-sans text-white/40 hover:text-red-400 text-left"
            >
              SIGN OUT
            </button>
          )}
          <Link
            href="/passport-gateway"
            onClick={() => setOpen(false)}
            className="bg-[#f1671d] text-white font-extrabold px-5 py-3 font-sans text-sm text-center mt-2 hover:brightness-110 transition-all tracking-wide border-2 border-[#15151a]"
          >
            JOIN CHAPTER
          </Link>
        </div>
      )}
    </nav>
  )
}
