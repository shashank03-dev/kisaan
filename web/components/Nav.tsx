'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sprout, ArrowUpRight } from 'lucide-react';

const links = [
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/tech', label: 'Tech' },
  { href: '/impact', label: 'Impact' },
  { href: '/about', label: 'About' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(7,17,11,0.78)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px) saturate(140%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(134,239,172,0.10)' : '1px solid transparent',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center group-hover:bg-accent/20 group-hover:border-accent/50 transition-all">
            <Sprout size={18} strokeWidth={2.25} className="text-accent" />
          </div>
          <span className="font-display text-xl tracking-crisp text-ink"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            Agri<span className="text-accent">AI</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-2 rounded-lg text-[13.5px] font-medium tracking-tight transition-colors ${
                pathname === l.href
                  ? 'text-accent bg-accent/10'
                  : 'text-ink-muted hover:text-ink hover:bg-white/[0.04]'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg text-[13.5px] font-semibold text-ink-muted hover:text-ink transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="http://localhost:8000/docs"
            target="_blank"
            className="btn-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13.5px] relative z-10"
          >
            Try API
            <ArrowUpRight size={14} strokeWidth={2.5} />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-white/5 transition-colors"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
        style={{ background: 'rgba(7,17,11,0.96)', backdropFilter: 'blur(20px)' }}
      >
        <div className="px-6 py-4 flex flex-col gap-1 border-t border-white/5">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className="px-4 py-3 rounded-lg text-sm font-medium text-ink-muted hover:text-ink hover:bg-white/5 transition-colors"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/5 flex flex-col gap-2 mt-2">
            <Link href="/dashboard" className="px-4 py-3 rounded-lg text-sm font-medium text-ink-muted hover:text-ink hover:bg-white/5 transition-colors">
              Dashboard
            </Link>
            <Link href="http://localhost:8000/docs" target="_blank"
              className="btn-glow inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm text-center relative z-10"
            >
              Try API
              <ArrowUpRight size={14} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
