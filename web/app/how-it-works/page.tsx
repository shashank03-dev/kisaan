'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone, BrainCircuit, Zap, Sparkles, Volume2, Database,
  Sprout, CloudSun, Layers, Settings2, ClipboardList,
  ScanLine, BarChart3, ArrowRight,
} from 'lucide-react';
import SectionWrapper from '../../components/SectionWrapper';
import Link from 'next/link';

const FLOW_1 = [
  { n: '01', Icon: Smartphone,   title: 'Open App & Tap Scan',   desc: 'Launch AgriAI. The camera activates within 1 second. A green bounding box appears over detected vegetation.', code: '// React Native\n<CameraScreen />\n→ TFLite loads in <500ms' },
  { n: '02', Icon: BrainCircuit, title: 'Local Model Fires',     desc: 'MobileNetV3-Large INT8 runs inference at 2 FPS. No internet needed. A confidence percentage appears over the frame.', code: 'model.runSync([frame])\n→ TopK=1: "Late Blight"\n→ confidence: 0.74' },
  { n: '03', Icon: Zap,          title: 'Cloud Analysis Triggered', desc: 'When confidence hits ≥70%, the frame is captured and sent to the FastAPI backend with crop context.', code: 'POST /v1/disease/analyze\nbody: { image, crop_type,\n  lat, lon, season }' },
  { n: '04', Icon: Sparkles,     title: 'GPT-4o Analyzes',        desc: 'GPT-4o Vision sees the image + system prompt. Returns structured JSON: disease, severity, treatments, urgency.', code: '{\n  "disease": "Late Blight",\n  "severity": "Moderate",\n  "confidence": 0.91,\n  "treatments": [...]\n}' },
  { n: '05', Icon: Volume2,      title: 'Voice Plays Instantly',  desc: 'OpenAI TTS-1 converts the voice_summary field to audio. The farmer hears the diagnosis in plain language.', code: '// voice_summary:\n"Your tomato has moderate\nlate blight. Spray Mancozeb\nwithin 2 days."' },
  { n: '06', Icon: Database,     title: 'Scan Saved to History',  desc: 'The scan is stored in SQLite locally and synced to PostgreSQL when online. Visible in the History screen.', code: 'INSERT INTO disease_scans\n(image_url, cloud_disease,\n severity, treatments...)' },
];

const FLOW_2 = [
  { n: '01', Icon: Sprout,        title: 'Enter Crop Details',  desc: 'Select crop type and variety from dropdowns. Enter farm area and planting date. GPS is auto-detected.', code: '{ crop: "Wheat",\n  variety: "HD-2967",\n  area_acres: 2,\n  planting_date: "2026-01-15" }' },
  { n: '02', Icon: CloudSun,      title: 'Weather Auto-Fetched', desc: 'OpenWeatherMap API pulls current + 7-day forecast for the farm GPS coordinates. Redis caches it 30 minutes.', code: 'GET /v1/weather/current\n?lat=12.97&lon=77.59\n→ temp, rain, GDD, drought_idx' },
  { n: '03', Icon: Layers,        title: 'Soil Data Pulled',     desc: 'ISRIC SoilGrids API returns pH, organic carbon, clay%, AWC, nitrogen for the field location.', code: 'GET rest.isric.org/soilgrids\n→ phh2o: 6.8, soc: 10.2,\n  clay: 25%, awc: 0.14' },
  { n: '04', Icon: Settings2,     title: 'XGBoost Predicts',     desc: 'All 23 features feed the XGBoost regressor. Prediction returns with confidence interval in <2 seconds.', code: 'model.predict([[crop_idx,\n  temp, rain, ph, soc,\n  n_fert, irrig...]])\n→ 4.11 t/acre ± 15%' },
  { n: '05', Icon: ClipboardList, title: 'Factor Breakdown',     desc: 'Positive and negative yield factors are computed. Weekly recommendations generated based on data.', code: 'factors.positive:\n  "Optimal soil pH" +6%\nfactors.negative:\n  "Dry spell Week 8" -4%' },
  { n: '06', Icon: Volume2,       title: 'Voice Summary Plays',  desc: 'A 30-second voice brief summarises the prediction — yield, main risk factor, and weekly action.', code: '"Expect 4.1 tons per acre\nof wheat. Watch for dry\nspell in week 8 — irrigate\nextra then."' },
];

const FLOW_LABELS = [
  { Icon: ScanLine,  label: 'Scan a Crop' },
  { Icon: BarChart3, label: 'Predict Yield' },
];

export default function HowItWorksPage() {
  const [flow, setFlow] = useState<0 | 1>(0);
  const [active, setActive] = useState(0);
  const steps = flow === 0 ? FLOW_1 : FLOW_2;
  const ActiveIcon = steps[active].Icon;

  return (
    <div className="pt-24 pb-32 relative">
      <div className="glow-blob w-[500px] h-[500px] bg-accent/15 top-0 left-0" />
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <SectionWrapper className="text-center mb-16">
          <span className="tag mb-5 inline-block">How It Works</span>
          <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.4rem)] mb-6 leading-[1.02]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            Two flows.<br />
            <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              Both end in action.
            </span>
          </h1>
          <p className="text-ink-soft text-[16px] max-w-xl mx-auto leading-relaxed">
            Disease detection and yield prediction — each step traced from phone to voice output.
          </p>
        </SectionWrapper>

        {/* Flow toggle */}
        <SectionWrapper className="flex justify-center mb-16">
          <div className="glass rounded-2xl p-1.5 flex gap-1">
            {FLOW_LABELS.map((f, i) => (
              <button
                key={f.label}
                onClick={() => { setFlow(i as 0 | 1); setActive(0); }}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                  flow === i ? 'bg-accent text-[#04140a]' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <f.Icon size={16} strokeWidth={2.25} />
                {f.label}
              </button>
            ))}
          </div>
        </SectionWrapper>

        {/* Step list + code preview */}
        <AnimatePresence mode="wait">
          <motion.div
            key={flow}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="grid lg:grid-cols-[1fr_400px] gap-8 items-start"
          >
            {/* Steps */}
            <div className="space-y-3">
              {steps.map((s, i) => {
                const StepIcon = s.Icon;
                return (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    className={`w-full text-left p-5 rounded-2xl transition-all border ${
                      active === i
                        ? 'glass border-accent/30 shadow-[0_0_30px_rgba(34,197,94,0.10)]'
                        : 'border-transparent hover:border-white/10 hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                        active === i ? 'bg-accent/12 border border-accent/35' : 'bg-white/[0.04] border border-white/[0.06]'
                      }`}>
                        <StepIcon size={18} strokeWidth={1.85} className={active === i ? 'text-accent-light' : 'text-ink-muted'} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-mono text-[11px] text-ink-dim">{s.n}</span>
                          <span className={`font-display text-[17px] tracking-tight ${active === i ? 'text-ink' : 'text-ink-soft'}`}
                            style={{ fontVariationSettings: "'opsz' 60, 'wght' 600" }}>
                            {s.title}
                          </span>
                        </div>
                        <AnimatePresence>
                          {active === i && (
                            <motion.p
                              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="text-[14px] text-ink-muted leading-relaxed mt-2 overflow-hidden"
                            >
                              {s.desc}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${active === i ? 'bg-accent' : 'bg-white/10'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Code preview */}
            <div className="sticky top-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${flow}-${active}`}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="glass rounded-2xl overflow-hidden border border-accent/20"
                  style={{ boxShadow: '0 0 60px rgba(34,197,94,0.08)' }}
                >
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
                    <div className="w-3 h-3 rounded-full bg-[#ef4444]/60" />
                    <div className="w-3 h-3 rounded-full bg-[#fbbf24]/60" />
                    <div className="w-3 h-3 rounded-full bg-accent/60" />
                    <span className="ml-2 text-xs text-ink-dim font-mono">step_{String(active + 1).padStart(2, '0')}.ts</span>
                  </div>
                  <pre className="p-5 text-xs font-mono text-accent-light leading-relaxed overflow-auto">
                    <code>{steps[active].code}</code>
                  </pre>
                  <div className="px-5 pb-5">
                    <div className="flex items-center gap-2 text-[11px] text-ink-dim font-mono">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      <ActiveIcon size={12} strokeWidth={2} className="text-accent-light" />
                      {steps[active].title}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* End-to-end timing */}
        <SectionWrapper className="mt-24">
          <div className="glass rounded-2xl p-8 border border-white/[0.06]">
            <h3 className="font-display text-[1.6rem] mb-6 text-center"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              End-to-End Timing
            </h3>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { label: 'Camera → Local Detection', time: '<200ms', color: '#6ee7a4' },
                { label: 'Local → GPT-4o Call',      time: '<500ms', color: '#fbbf24' },
                { label: 'GPT-4o Response',           time: '~3s',    color: '#fb923c' },
                { label: 'TTS Voice Playback',        time: '<1s',    color: '#c4b5fd' },
              ].map(t => (
                <div key={t.label} className="glass rounded-xl p-4 text-center">
                  <p className="font-display text-2xl mb-1"
                    style={{ color: t.color, fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700" }}>
                    {t.time}
                  </p>
                  <p className="text-[11.5px] text-ink-dim leading-tight">{t.label}</p>
                </div>
              ))}
            </div>
          </div>
        </SectionWrapper>

        <SectionWrapper className="mt-12 text-center">
          <Link href="/dashboard" className="btn-glow inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl relative z-10">
            Try it Live
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
        </SectionWrapper>
      </div>
    </div>
  );
}
