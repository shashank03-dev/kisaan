'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ScanLine, TrendingUp, AudioLines, Radio,
  Leaf, Clock, TrendingDown,
  MapPin, Zap, Mail,
  ArrowRight, ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import PhoneMockup from '../components/PhoneMockup';
import IndiaMap from '../components/IndiaMap';
import StatCounter from '../components/StatCounter';
import SectionWrapper from '../components/SectionWrapper';

const FEATURES = [
  {
    Icon: ScanLine,
    tag: 'Camera AI',
    title: 'Live Disease Detection',
    desc: 'Point your phone at any crop. A tiny on-device model runs at 2 FPS — fully offline. The moment confidence crosses 70%, GPT-4o Vision steps in with a full diagnosis in under 3 seconds.',
    stats: [{ label: 'Detection accuracy', value: '85%+' }, { label: 'Diseases covered', value: '10' }],
    color: '#6ee7a4',
  },
  {
    Icon: TrendingUp,
    tag: 'Yield AI',
    title: 'Yield Prediction Engine',
    desc: 'We fuse 23 signals — live weather from OpenWeatherMap, soil from SoilGrids, and what the farmer knows about their field — through an XGBoost model trained on Indian crop data.',
    stats: [{ label: 'Prediction MAPE', value: '9.03%' }, { label: 'Data sources', value: '4' }],
    color: '#fbbf24',
  },
  {
    Icon: AudioLines,
    tag: 'Voice First',
    title: 'Every Answer Spoken Aloud',
    desc: "OpenAI TTS-1 delivers crystal-clear voice when online. Google TTS handles things offline. Farmers who can't read can use AgriAI entirely through audio — in Hindi, Kannada, or English.",
    stats: [{ label: 'Voice latency', value: '<3s' }, { label: 'Languages', value: '3' }],
    color: '#c4b5fd',
  },
  {
    Icon: Radio,
    tag: 'IoT Sensors',
    title: 'Real-Time Field Data',
    desc: 'An MQTT broker collects soil moisture, temperature, NPK, and humidity from sensors in the soil. Real readings beat estimates — every time — and they feed straight into yield predictions.',
    stats: [{ label: 'Sensor types', value: '4' }, { label: 'Update interval', value: '10s' }],
    color: '#7dd3fc',
  },
];

const STEPS = [
  { n: '01', title: 'Open & Scan', desc: 'Launch the app. Tap "Scan Crop". Point the phone at the leaves.' },
  { n: '02', title: 'AI Diagnoses', desc: 'The local model runs first. When it spots something, GPT-4o Vision confirms.' },
  { n: '03', title: 'Voice Answers', desc: 'Hear the diagnosis, severity, and exact treatment steps spoken aloud.' },
];

const TECH_LOGOS = [
  { name: 'GPT-4o', sub: 'Vision' },
  { name: 'TFLite', sub: 'On-device' },
  { name: 'XGBoost', sub: 'Yield ML' },
  { name: 'FastAPI', sub: 'Backend' },
  { name: 'React Native', sub: 'Mobile' },
  { name: 'OpenAI TTS', sub: 'Voice' },
];

const PROBLEMS = [
  {
    Icon: Leaf,
    iconClass: 'text-amber-300',
    bg: 'rgba(251, 191, 36, 0.08)',
    border: 'rgba(251, 191, 36, 0.22)',
    stat: '20–40%',
    label: 'of global yield lost to disease',
    desc: "By the time a disease is visible to the eye, it's often too late. Most rural farmers don't have an agronomist on call.",
  },
  {
    Icon: Clock,
    iconClass: 'text-orange-300',
    bg: 'rgba(251, 146, 60, 0.08)',
    border: 'rgba(251, 146, 60, 0.22)',
    stat: '4–7 days',
    label: 'to reach an agronomist',
    desc: 'Lab testing is slow and costly. By the time the results come back, the crop is often beyond saving.',
  },
  {
    Icon: TrendingDown,
    iconClass: 'text-rose-300',
    bg: 'rgba(251, 113, 133, 0.08)',
    border: 'rgba(251, 113, 133, 0.22)',
    stat: '$1T+',
    label: 'lost globally each year',
    desc: 'Smallholder farmers carry the heaviest weight — no insurance, no data, no plan when yields fail.',
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center pt-20 pb-12 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute inset-0 bg-field" />
        <div className="glow-blob w-[600px] h-[600px] bg-accent/25 -top-48 -left-32" />
        <div className="glow-blob w-[400px] h-[400px] bg-warm/15 bottom-0 right-0" />

        <div className="relative max-w-7xl mx-auto px-6 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left: headline + stats + CTA */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-7"
              >
                <span className="tag">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse inline-block" />
                  Smart Agriculture ML Hackathon
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(3rem,6.4vw,5.5rem)] leading-[0.98] mb-7"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}
              >
                Your 24/7<br />
                <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>AI agronomist</span><br />
                in your pocket.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="text-[17px] text-ink-soft max-w-md leading-relaxed mb-10"
              >
                Point your phone at a crop — hear what's wrong and how to fix it in seconds.
                Predict yield with real weather and soil data.
                Built for India's <span className="text-accent-light font-semibold">500&nbsp;million smallholder farmers</span>.
              </motion.p>

              {/* Stat row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="grid grid-cols-3 gap-6 mb-10"
              >
                {[
                  { value: 500, suffix: 'M', label: 'Farmers we reach', prefix: '' },
                  { value: 85, suffix: '%', label: 'Detection accuracy', prefix: '' },
                  { value: 3, suffix: 's', label: 'Voice response', prefix: '<' },
                ].map((s, i) => (
                  <div key={i}>
                    <div className="stat-number text-[clamp(2.2rem,4.2vw,3.4rem)] text-gradient">
                      {s.prefix}<StatCounter target={s.value} suffix={s.suffix} />
                    </div>
                    <p className="text-[11.5px] text-ink-muted mt-1.5 leading-tight">{s.label}</p>
                  </div>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="flex flex-wrap gap-3"
              >
                <Link href="/dashboard"
                  className="btn-glow inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm relative z-10">
                  Open Dashboard
                  <ArrowRight size={16} strokeWidth={2.5} />
                </Link>
                <Link href="/how-it-works"
                  className="btn-outline px-6 py-3.5 rounded-xl text-sm"
                >
                  See how it works
                </Link>
              </motion.div>
            </div>

            {/* Right: phone mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex justify-center lg:justify-end items-center gap-6"
            >
              <div className="float">
                <PhoneMockup />
              </div>

              {/* Floating cards */}
              <div className="hidden lg:flex flex-col gap-4">
                <motion.div
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.7 }}
                  className="glass rounded-2xl p-4 w-44"
                >
                  <p className="text-[10px] text-ink-dim font-mono uppercase tracking-[0.15em] mb-1.5">Yield forecast</p>
                  <p className="font-display text-2xl text-gradient" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700" }}>
                    4.1 <span className="text-base text-ink-soft" style={{ fontVariationSettings: "'opsz' 60, 'wght' 500" }}>t</span>
                  </p>
                  <p className="text-[11px] text-ink-muted mt-1">per acre · Wheat HD-2967</p>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <div className="h-1 flex-1 rounded bg-accent/25">
                      <div className="h-1 w-3/4 rounded bg-accent" />
                    </div>
                    <span className="text-[9px] text-accent font-mono">XGBoost</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1, duration: 0.7 }}
                  className="glass rounded-2xl p-4 w-44"
                >
                  <p className="text-[10px] text-ink-dim font-mono uppercase tracking-[0.15em] mb-2">Live sensors</p>
                  <div className="space-y-1.5">
                    {[['Moisture', '57%', '#7dd3fc'], ['Temp', '28°C', '#fbbf24'], ['NPK', '1.6 g/kg', '#6ee7a4']].map(([k,v,c]) => (
                      <div key={k} className="flex justify-between items-center">
                        <span className="text-[11px] text-ink-muted">{k}</span>
                        <span className="text-[11px] font-mono font-medium" style={{ color: c }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.2, duration: 0.7 }}
                  className="glass rounded-2xl p-4 w-44"
                >
                  <p className="text-[10px] text-ink-dim font-mono uppercase tracking-[0.15em] mb-2">Voice active</p>
                  <div className="flex items-center gap-1 h-8">
                    {[0.5,0.9,1.0,0.7,0.6,1.0,0.8,0.5,0.9,0.7].map((h, i) => (
                      <div key={i} className="wave-bar" style={{ height: `${h * 24}px`, animationDelay: `${i * 0.08}s` }} />
                    ))}
                  </div>
                  <p className="text-[9px] text-accent font-mono mt-1.5">● TTS-1 streaming</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PROBLEM ── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <SectionWrapper className="text-center mb-16">
            <span className="tag tag-warm mb-5 inline-block">The Problem</span>
            <h2 className="font-display text-[clamp(2.4rem,4.4vw,3.4rem)] leading-[1.05] text-gradient-warm"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Farmers lose billions.<br />
              <span className="italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>Every. Single. Season.</span>
            </h2>
          </SectionWrapper>

          <div className="grid md:grid-cols-3 gap-6">
            {PROBLEMS.map((p, i) => (
              <SectionWrapper key={i} delay={i * 0.1}>
                <div className="glass glass-hover rounded-2xl p-8 h-full">
                  <div className="icon-chip w-12 h-12 mb-5"
                    style={{ background: p.bg, borderColor: p.border }}>
                    <p.Icon size={22} strokeWidth={1.75} className={p.iconClass} />
                  </div>
                  <p className="font-display text-[2.6rem] leading-none text-gradient-warm mb-1.5"
                    style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700" }}>
                    {p.stat}
                  </p>
                  <p className="text-sm text-ink-soft font-medium mb-4">{p.label}</p>
                  <p className="text-[14.5px] text-ink-muted leading-relaxed">{p.desc}</p>
                </div>
              </SectionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 relative">
        <div className="glow-blob w-[500px] h-[500px] bg-accent/12 top-0 right-0" />
        <div className="max-w-7xl mx-auto px-6">
          <SectionWrapper className="text-center mb-16">
            <span className="tag mb-5 inline-block">Core Features</span>
            <h2 className="font-display text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[1.04]"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Everything a farmer needs.<br />
              <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
                Nothing they don't.
              </span>
            </h2>
          </SectionWrapper>

          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map((f, i) => (
              <SectionWrapper key={i} delay={i * 0.1}>
                <div className="glass glass-hover rounded-2xl p-8 h-full border border-white/[0.04] group">
                  <div className="flex items-start justify-between mb-6">
                    <div className="icon-chip w-12 h-12"
                      style={{ background: f.color + '14', borderColor: f.color + '38' }}>
                      <f.Icon size={22} strokeWidth={1.75} style={{ color: f.color }} />
                    </div>
                    <span className="tag text-[10px]" style={{ color: f.color, borderColor: f.color + '30', background: f.color + '12' }}>
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-[1.55rem] mb-3"
                    style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                    {f.title}
                  </h3>
                  <p className="text-[14.5px] text-ink-muted leading-relaxed mb-6">{f.desc}</p>
                  <div className="flex gap-4">
                    {f.stats.map(s => (
                      <div key={s.label} className="flex-1 glass rounded-xl p-3.5">
                        <p className="font-display text-lg" style={{ color: f.color, fontVariationSettings: "'opsz' 60, 'wght' 700" }}>
                          {s.value}
                        </p>
                        <p className="text-[10.5px] text-ink-dim mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </SectionWrapper>
            ))}
          </div>

          <SectionWrapper className="mt-8 text-center">
            <Link href="/features" className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-light transition-colors font-semibold">
              Explore all features
              <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </SectionWrapper>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-surface/40" />
        <div className="relative max-w-7xl mx-auto px-6">
          <SectionWrapper className="text-center mb-16">
            <span className="tag mb-5 inline-block">How It Works</span>
            <h2 className="font-display text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[1.04]"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Three steps.<br />
              <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
                Under 10 seconds.
              </span>
            </h2>
          </SectionWrapper>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-10 left-[16.7%] right-[16.7%] h-px bg-gradient-to-r from-accent/30 via-accent/60 to-accent/30" />

            {STEPS.map((s, i) => (
              <SectionWrapper key={i} delay={i * 0.15} className="relative">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl glass border border-accent/25 flex items-center justify-center mx-auto mb-6 relative">
                    <span className="font-display text-3xl text-gradient"
                      style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 800" }}>
                      {s.n}
                    </span>
                    <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-accent/20 border border-accent/40" />
                  </div>
                  <h3 className="font-display text-xl mb-3"
                    style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                    {s.title}
                  </h3>
                  <p className="text-[14.5px] text-ink-muted leading-relaxed">{s.desc}</p>
                </div>
              </SectionWrapper>
            ))}
          </div>

          <SectionWrapper className="mt-12 text-center">
            <Link href="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors"
            >
              Full walkthrough with demo data
              <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </SectionWrapper>
        </div>
      </section>

      {/* ── INDIA MAP ── */}
      <section className="py-24 relative">
        <div className="glow-blob w-[600px] h-[600px] bg-accent/10 inset-0 m-auto" />
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <SectionWrapper>
              <span className="tag mb-5 inline-block">Live Coverage</span>
              <h2 className="font-display text-[clamp(2.4rem,4.4vw,3.4rem)] leading-[1.04] mb-6"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
                Disease alerts.<br />
                <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>Across India.</span><br />
                In real time.
              </h2>
              <p className="text-[15.5px] text-ink-muted leading-relaxed mb-8 max-w-md">
                AgriAI watches disease patterns from field scans across the country.
                When three or more nearby farms report the same disease,
                cooperative managers get an automatic outbreak alert.
              </p>
              <div className="space-y-3.5">
                {[
                  { Icon: MapPin,  text: '8+ cities covered in demo' },
                  { Icon: Zap,     text: 'Alerts fire in under 30 seconds' },
                  { Icon: Mail,    text: 'Email + push notifications to managers' },
                ].map(item => (
                  <div key={item.text} className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/25 inline-flex items-center justify-center">
                      <item.Icon size={15} strokeWidth={2} className="text-accent-light" />
                    </span>
                    <span className="text-[14.5px] text-ink-soft">{item.text}</span>
                  </div>
                ))}
              </div>
            </SectionWrapper>
            <SectionWrapper delay={0.2}>
              <IndiaMap />
            </SectionWrapper>
          </div>
        </div>
      </section>

      {/* ── TECH CREDIBILITY ── */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-surface/30" />
        <div className="relative max-w-7xl mx-auto px-6">
          <SectionWrapper className="text-center mb-12">
            <span className="tag mb-5 inline-block">Tech Stack</span>
            <h2 className="font-display text-[clamp(2rem,3.6vw,2.8rem)] leading-[1.05] mb-3"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              State-of-the-art AI.<br />
              <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
                Production-grade engineering.
              </span>
            </h2>
            <p className="text-[15px] text-ink-muted max-w-lg mx-auto">
              Built on the same models and APIs that power real products — not toy demos.
            </p>
          </SectionWrapper>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
            {TECH_LOGOS.map((t, i) => (
              <SectionWrapper key={i} delay={i * 0.06}>
                <div className="glass glass-hover rounded-xl p-4 text-center">
                  <p className="font-display text-[15px] text-ink"
                    style={{ fontVariationSettings: "'opsz' 60, 'wght' 600" }}>
                    {t.name}
                  </p>
                  <p className="text-[10.5px] text-ink-dim mt-1 font-mono">{t.sub}</p>
                </div>
              </SectionWrapper>
            ))}
          </div>

          {/* Key stat */}
          <SectionWrapper>
            <div className="glass rounded-2xl p-8 border border-accent/25 text-center max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-3 mb-3">
                <Sparkles size={14} className="text-accent" />
                <span className="tag">Model Performance</span>
              </div>
              <p className="font-display text-[clamp(3.6rem,8vw,5rem)] text-gradient mb-2 leading-none"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700" }}>
                9.03%
              </p>
              <p className="text-ink-soft text-[15px]">Yield Prediction MAPE · XGBoost · 8,000 training samples</p>
              <p className="text-[13.5px] text-ink-muted mt-2">Target was ≤15%. We hit 9.03%.</p>
            </div>
          </SectionWrapper>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-32 relative overflow-hidden">
        <div className="glow-blob w-[800px] h-[800px] bg-accent/15 inset-0 m-auto" />
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <SectionWrapper>
            <span className="tag mb-6 inline-block">Get Started</span>
            <h2 className="font-display text-[clamp(2.8rem,5.5vw,4.2rem)] mb-6 leading-[1.02]"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Start using<br />
              <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
                AgriAI today.
              </span>
            </h2>
            <p className="text-[17px] text-ink-soft mb-10 max-w-lg mx-auto leading-relaxed">
              Open the dashboard to see live disease alerts and yield forecasts.
              Or hit the API docs and start building.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard" className="btn-glow inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base relative z-10">
                Open Dashboard
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              <Link href="http://localhost:8000/docs" target="_blank"
                className="btn-outline inline-flex items-center justify-center gap-1.5 px-8 py-4 rounded-xl text-base"
              >
                API Docs
                <ArrowUpRight size={14} strokeWidth={2.5} />
              </Link>
              <Link href="/how-it-works"
                className="btn-outline px-8 py-4 rounded-xl text-base"
              >
                How It Works
              </Link>
            </div>
          </SectionWrapper>
        </div>
      </section>
    </div>
  );
}
