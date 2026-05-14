import Link from 'next/link';
import { Sprout } from 'lucide-react';

const cols = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/how-it-works', label: 'How It Works' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: 'http://localhost:8000/docs', label: 'API Docs', external: true },
    ],
  },
  {
    title: 'Platform',
    links: [
      { href: '/tech', label: 'Tech Stack' },
      { href: '/impact', label: 'Impact' },
      { href: '/about', label: 'About' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: 'tel:18001801551', label: 'KCC Helpline', external: true },
      { href: 'https://github.com', label: 'GitHub', external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-bg mt-32">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center">
                <Sprout size={18} strokeWidth={2.25} className="text-accent" />
              </div>
              <span className="font-display text-xl tracking-crisp"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
                Agri<span className="text-accent">AI</span>
              </span>
            </Link>
            <p className="text-sm text-ink-muted leading-relaxed max-w-[220px]">
              Your 24/7 AI agronomist. Precision agriculture for every farmer.
            </p>
            <div className="mt-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-[11px] text-ink-dim font-mono">API live · localhost:8000</span>
            </div>
          </div>

          {/* Columns */}
          {cols.map(col => (
            <div key={col.title}>
              <p className="text-[11px] font-semibold text-ink-dim uppercase tracking-[0.18em] mb-4 font-mono">
                {col.title}
              </p>
              <ul className="flex flex-col gap-3">
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      target={l.external ? '_blank' : undefined}
                      className="text-[14px] text-ink-soft hover:text-accent transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-ink-faint font-mono">
            AgriAI v1.0.0 · Smart Agriculture ML Hackathon · MAPE 9.03%
          </p>
          <p className="text-[12px] text-ink-faint">
            Built for India's 500M smallholder farmers
          </p>
        </div>
      </div>
    </footer>
  );
}
