'use client';
import { Wheat, Carrot, Briefcase, Check, X, Quote, ArrowRight } from 'lucide-react';
import SectionWrapper from '../../components/SectionWrapper';
import StatCounter from '../../components/StatCounter';
import Link from 'next/link';

const PERSONAS = [
  {
    name: 'Ramu', age: 42, crop: 'Wheat Farmer', location: 'Madhya Pradesh',
    Icon: Wheat, accent: '#fbbf24',
    problem: "Lost 40% of yield to rust disease last season because he couldn't identify it early.",
    need: 'Point phone at plant → instant voice answer → act immediately.',
    impact: 'Early blight caught in Week 2 instead of Week 6. 0% yield loss this season.',
  },
  {
    name: 'Kavitha', age: 35, crop: 'Vegetable Farmer', location: 'Karnataka',
    Icon: Carrot, accent: '#fb923c',
    problem: "Doesn't know when to sell — waits too long and oversupply crashes prices.",
    need: 'Yield forecast for next 30–60 days, integrated with weather data.',
    impact: 'Predicted harvest 8 days early. Sold 70% forward at a 15% price premium.',
  },
  {
    name: 'Suresh', age: 50, crop: 'Cotton Cooperative Manager', location: 'Gujarat',
    Icon: Briefcase, accent: '#6ee7a4',
    problem: 'No aggregated view of member farm health and predicted collective yield.',
    need: 'Web dashboard showing alerts and aggregate yield forecasts.',
    impact: 'Manages 30 farms from one dashboard. Disease outbreak caught before spread.',
  },
];

export default function ImpactPage() {
  return (
    <div className="pt-24 pb-32 relative overflow-hidden">
      <div className="glow-blob w-[500px] h-[500px] bg-warm/15 top-0 left-0" />

      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <SectionWrapper className="text-center mb-20">
          <span className="tag tag-warm mb-5 inline-block">Impact</span>
          <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.4rem)] mb-6 leading-[1.02]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            The problem is enormous.<br />
            <span className="text-gradient-warm italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              So is the opportunity.
            </span>
          </h1>
        </SectionWrapper>

        {/* Macro stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
          {[
            { value: 500, suffix: 'M',     label: 'Smallholder farmers globally', prefix: '' },
            { value: 1,   suffix: 'T+',    label: 'USD annual crop loss',          prefix: '$' },
            { value: 40,  suffix: '%',     label: 'Yield lost to disease',         prefix: '~' },
            { value: 7,   suffix: ' days', label: 'Average agronomist wait',       prefix: '' },
          ].map((s, i) => (
            <SectionWrapper key={i} delay={i * 0.08}>
              <div className="glass glass-hover rounded-2xl p-6 text-center">
                <p className="stat-number text-[clamp(2rem,4.2vw,3.2rem)] text-gradient-warm">
                  {s.prefix}<StatCounter target={s.value} suffix={s.suffix} />
                </p>
                <p className="text-[11.5px] text-ink-muted mt-2.5 leading-tight">{s.label}</p>
              </div>
            </SectionWrapper>
          ))}
        </div>

        {/* Before / After */}
        <SectionWrapper className="mb-24">
          <h2 className="font-display text-[clamp(2rem,3.6vw,2.8rem)] mb-8 text-center leading-[1.04]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            AgriAI changes <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>the math.</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="glass rounded-2xl p-8 border border-[#ef4444]/22">
              <p className="text-[11px] font-mono text-[#ef4444] uppercase tracking-[0.18em] mb-5">Without AgriAI</p>
              <div className="space-y-4">
                {[
                  'Disease spotted visually at 60%+ infection — too late',
                  'Lab testing: 4–7 days, ₹500–2000 per test',
                  'Agronomist visit: 2–4 hour journey each way',
                  'Yield estimation: farmer intuition only',
                  'No data on soil, weather, or neighbouring farm outbreaks',
                ].map(t => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-md bg-[#ef4444]/12 flex items-center justify-center mt-0.5 shrink-0">
                      <X size={12} strokeWidth={2.5} className="text-[#ef4444]" />
                    </span>
                    <span className="text-[14.5px] text-ink-muted leading-relaxed">{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-8 border border-accent/25">
              <p className="text-[11px] font-mono text-accent uppercase tracking-[0.18em] mb-5">With AgriAI</p>
              <div className="space-y-4">
                {[
                  'Disease detected at 5–15% infection — early intervention',
                  'Full diagnosis: 3 seconds, ₹0 cost to farmer',
                  "Voice advice in the farmer's language, offline-capable",
                  'Data-driven yield forecast ±9% MAPE with weather + soil',
                  'Cooperative outbreak alerts when 3+ farms show same disease',
                ].map(t => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-md bg-accent/12 flex items-center justify-center mt-0.5 shrink-0">
                      <Check size={12} strokeWidth={2.5} className="text-accent" />
                    </span>
                    <span className="text-[14.5px] text-ink-soft leading-relaxed">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionWrapper>

        {/* Farmer personas */}
        <SectionWrapper className="mb-24">
          <h2 className="font-display text-[clamp(2rem,3.6vw,2.8rem)] mb-8 text-center leading-[1.04]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            Built for <span className="italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>real people.</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {PERSONAS.map((p, i) => (
              <SectionWrapper key={i} delay={i * 0.1}>
                <div className="glass glass-hover rounded-2xl p-6 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="icon-chip w-12 h-12"
                      style={{ background: p.accent + '14', borderColor: p.accent + '38' }}>
                      <p.Icon size={22} strokeWidth={1.75} style={{ color: p.accent }} />
                    </div>
                    <div>
                      <p className="font-display text-[17px] text-ink"
                        style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                        {p.name}, {p.age}
                      </p>
                      <p className="text-[11.5px] text-ink-dim">{p.crop} · {p.location}</p>
                    </div>
                  </div>
                  <div className="space-y-3.5 flex-1">
                    <div>
                      <p className="text-[10px] font-mono text-[#ef4444] uppercase tracking-[0.18em] mb-1.5">Pain Point</p>
                      <p className="text-[14px] text-ink-muted leading-relaxed">{p.problem}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-warm-light uppercase tracking-[0.18em] mb-1.5">Need</p>
                      <p className="text-[14px] text-ink-muted leading-relaxed">{p.need}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-accent uppercase tracking-[0.18em] mb-1.5">With AgriAI</p>
                      <p className="text-[14px] text-ink-soft leading-relaxed">{p.impact}</p>
                    </div>
                  </div>
                </div>
              </SectionWrapper>
            ))}
          </div>
        </SectionWrapper>

        {/* Mission */}
        <SectionWrapper>
          <div className="glass rounded-2xl p-12 border border-accent/25 text-center"
            style={{ boxShadow: '0 0 80px rgba(34,197,94,0.06)' }}>
            <p className="tag mb-6 inline-block">Our Mission</p>
            <Quote size={28} className="text-accent/40 mx-auto mb-4" strokeWidth={1.5} />
            <blockquote className="font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.18] text-gradient max-w-3xl mx-auto mb-8 italic"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              Every farmer, regardless of education or connectivity, has an AI agronomist available 24/7 in the palm of their hand.
            </blockquote>
            <p className="text-ink-muted max-w-xl mx-auto text-[15px] leading-relaxed">
              We're targeting India's 500 million smallholder farmers first.
              The model scales to every emerging market.
            </p>
            <div className="mt-8">
              <Link href="/about" className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-light transition-colors font-semibold">
                Learn about the team
                <ArrowRight size={14} strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </SectionWrapper>
      </div>
    </div>
  );
}
