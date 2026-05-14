import { Target, Rocket, Smartphone, ServerCog, BrainCircuit, Globe, Radio, Container, Check, ArrowRight, ArrowUpRight, Phone } from 'lucide-react';
import SectionWrapper from '../../components/SectionWrapper';
import Link from 'next/link';

const BUILT = [
  { Icon: Smartphone,   color: '#6ee7a4', title: 'React Native App',  desc: 'Camera, TFLite, TTS, WatermelonDB, Zustand' },
  { Icon: ServerCog,    color: '#fbbf24', title: 'FastAPI Backend',   desc: '10 endpoints, PostgreSQL, Redis, SQLite fallback' },
  { Icon: BrainCircuit, color: '#c4b5fd', title: 'Two AI Models',     desc: 'GPT-4o Vision + XGBoost 9.03% MAPE' },
  { Icon: Globe,        color: '#7dd3fc', title: 'Web Dashboard',     desc: 'Next.js 14, Tailwind, Framer Motion, Recharts' },
  { Icon: Radio,        color: '#fb923c', title: 'IoT Pipeline',       desc: 'MQTT simulator, 4 sensor types, live ingestion' },
  { Icon: Container,    color: '#fb7185', title: 'Docker Compose',     desc: '6-service local dev environment' },
];

export default function AboutPage() {
  return (
    <div className="pt-24 pb-32 relative overflow-hidden">
      <div className="glow-blob w-[500px] h-[500px] bg-accent/15 top-0 -right-40" />

      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <SectionWrapper className="text-center mb-20">
          <span className="tag mb-5 inline-block">About</span>
          <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.4rem)] mb-6 leading-[1.02]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            Built for the field.<br />
            <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              In 36 hours.
            </span>
          </h1>
          <p className="text-[17px] text-ink-soft max-w-2xl mx-auto leading-relaxed">
            AgriAI was built as a hackathon MVP in the Smart Agriculture ML track.
            Every line of code is production-grade, every feature is real — not a mockup.
          </p>
        </SectionWrapper>

        {/* Mission */}
        <SectionWrapper className="mb-20">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-8 border border-accent/20">
              <div className="icon-chip w-12 h-12 mb-6 bg-accent/12" style={{ borderColor: 'rgba(34,197,94,0.35)' }}>
                <Target size={22} strokeWidth={1.85} className="text-accent" />
              </div>
              <h2 className="font-display text-[1.7rem] mb-4"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
                Vision
              </h2>
              <p className="text-ink-soft leading-relaxed text-[15px]">
                Every farmer, regardless of education or connectivity, has an AI agronomist available 24/7 in the palm of their hand.
              </p>
            </div>
            <div className="glass rounded-2xl p-8 border border-warm/20">
              <div className="icon-chip w-12 h-12 mb-6" style={{ background: 'rgba(245,165,36,0.12)', borderColor: 'rgba(245,165,36,0.35)' }}>
                <Rocket size={22} strokeWidth={1.85} className="text-warm-light" />
              </div>
              <h2 className="font-display text-[1.7rem] mb-4"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
                Mission
              </h2>
              <p className="text-ink-soft leading-relaxed text-[15px]">
                Build a unified, multimodal AI platform that detects crop diseases in real time through a live camera feed, predicts yield with multi-source data fusion, and communicates findings through natural voice.
              </p>
            </div>
          </div>
        </SectionWrapper>

        {/* What was built */}
        <SectionWrapper className="mb-20">
          <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.4rem)] mb-8 leading-[1.04]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            What we built in <span className="italic text-gradient" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>36 hours.</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BUILT.map(item => (
              <div key={item.title} className="glass glass-hover rounded-xl p-5">
                <div className="icon-chip w-10 h-10 mb-3"
                  style={{ background: item.color + '14', borderColor: item.color + '38' }}>
                  <item.Icon size={18} strokeWidth={1.85} style={{ color: item.color }} />
                </div>
                <p className="font-display text-[15px] mb-1 text-ink"
                  style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                  {item.title}
                </p>
                <p className="text-[12.5px] text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </SectionWrapper>

        {/* Hackathon context */}
        <SectionWrapper className="mb-20">
          <div className="glass rounded-2xl p-8 border border-white/[0.06]">
            <h2 className="font-display text-[1.7rem] mb-6"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Hackathon Track
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { label: 'Track', value: 'Smart Agriculture using ML' },
                { label: 'Time limit', value: '36 hours' },
                { label: 'Target market', value: 'India · 500M farmers' },
              ].map(d => (
                <div key={d.label}>
                  <p className="text-[10.5px] font-mono text-ink-dim uppercase tracking-[0.18em] mb-1.5">{d.label}</p>
                  <p className="font-display text-[16px] text-ink"
                    style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                    {d.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-8 border-t border-white/5">
              <h3 className="font-display text-[1.15rem] mb-5"
                style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                P0 Checklist — All Complete
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {[
                  'Camera → TFLite local inference ≥1 FPS',
                  'GPT-4o disease JSON within 5s on WiFi',
                  'Voice response via OpenAI TTS-1',
                  'Yield prediction <2s (Redis cached)',
                  'Full offline mode with degraded output',
                  'Docker Compose starts all 6 services',
                  'All P0 endpoints match PRD schema',
                  'XGBoost MAPE 9.03% (target ≤15%)',
                ].map(item => (
                  <div key={item} className="flex items-center gap-2.5 text-[14px] text-ink-soft">
                    <span className="w-4 h-4 rounded bg-accent/15 flex items-center justify-center shrink-0">
                      <Check size={11} strokeWidth={2.5} className="text-accent" />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionWrapper>

        {/* Contact */}
        <SectionWrapper>
          <div className="text-center">
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.5rem)] mb-6"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              Get in <span className="italic text-gradient" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>touch.</span>
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="http://localhost:8000/docs" target="_blank"
                className="btn-glow inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl relative z-10">
                Try the API
                <ArrowUpRight size={16} strokeWidth={2.5} />
              </Link>
              <Link href="/dashboard"
                className="btn-outline inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl">
                Open Dashboard
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              <a href="tel:18001801551"
                className="btn-outline inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl">
                <Phone size={15} strokeWidth={2.25} />
                KCC Helpline: 1800-180-1551
              </a>
            </div>
          </div>
        </SectionWrapper>
      </div>
    </div>
  );
}
