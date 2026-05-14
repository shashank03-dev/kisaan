'use client';
import { motion } from 'framer-motion';
import { ScanLine, TrendingUp, AudioLines, Radio, WifiOff, ArrowRight, ChevronRight } from 'lucide-react';
import SectionWrapper from '../../components/SectionWrapper';
import Link from 'next/link';

const FEATURES = [
  {
    Icon: ScanLine, color: '#6ee7a4', tag: 'Camera AI',
    title: 'Live Camera Disease Detection',
    subtitle: 'From pixel to prescription in 3 seconds',
    desc: "The flagship feature. Open the app, tap Scan — the phone's camera becomes a live AI window into your crop. Two engines run in concert: an on-device TFLite model for instant offline results, and GPT-4o Vision for cloud-powered precision.",
    bullets: [
      'MobileNetV3-Large INT8 — 8MB model bundled in APK, runs on CPU',
      '2 FPS local inference, ~120ms per frame on Snapdragon 665+',
      'Confidence ≥70% triggers GPT-4o Vision automatically',
      'Structured JSON: disease, severity, cause, 3 treatment steps, urgency',
      'Full offline fallback — works with zero connectivity',
      'Session history saved locally with thumbnails',
    ],
    details: [
      { label: 'Local model', value: 'MobileNetV3-Large INT8' },
      { label: 'Cloud model', value: 'GPT-4o Vision' },
      { label: 'Accuracy', value: '≥85% top-1' },
      { label: 'Crops', value: '5 + 10 diseases' },
    ],
  },
  {
    Icon: TrendingUp, color: '#fbbf24', tag: 'Yield AI',
    title: 'Multi-Source Yield Prediction',
    subtitle: 'XGBoost + weather + soil = your harvest forecast',
    desc: 'Enter your crop, variety, area, and planting date. AgriAI auto-fetches live weather from OpenWeatherMap and soil properties from ISRIC SoilGrids. 23 engineered features feed an XGBoost regressor trained on 8,000 Indian farming scenarios.',
    bullets: [
      'XGBoost Regressor — 23 features, 400 estimators, MAPE 9.03%',
      'Weather: GDD, rainfall, drought stress, solar radiation',
      'Soil: pH, organic carbon, clay%, AWC, nitrogen (from SoilGrids)',
      'Confidence interval: ±15% around prediction',
      'Factor breakdown: top 3 positive + top 3 risk factors',
      'Weekly action recommendations (irrigation, fertilizer)',
    ],
    details: [
      { label: 'MAPE', value: '9.03%' },
      { label: 'Features', value: '23' },
      { label: 'Training samples', value: '8,000' },
      { label: 'API latency', value: '<2s (cached)' },
    ],
  },
  {
    Icon: AudioLines, color: '#c4b5fd', tag: 'Voice First',
    title: 'Voice-First Interface',
    subtitle: "Every answer spoken aloud — for farmers who can't read",
    desc: 'AgriAI is designed for farmers with limited literacy. Every screen, every diagnosis, every yield forecast can be heard rather than read. Online: OpenAI TTS-1 produces natural, warm audio. Offline: Google TTS Android handles it natively.',
    bullets: [
      'OpenAI TTS-1 with "nova" voice — natural pacing, not robotic',
      'Google TTS Android fallback — works completely offline',
      'Adjustable speech rate: 0.75x, 1x, 1.25x, 1.5x',
      'Languages: English, Hindi, Kannada (MVP) — 22 extendable',
      'Voice input for yield form: "I planted wheat on March 15th"',
      '"Listen" button on every screen reads out key content',
    ],
    details: [
      { label: 'Online TTS', value: 'OpenAI TTS-1' },
      { label: 'Offline TTS', value: 'Google TTS' },
      { label: 'Voice latency', value: '<3s' },
      { label: 'Languages', value: '3 (MVP)' },
    ],
  },
  {
    Icon: Radio, color: '#7dd3fc', tag: 'IoT Integration',
    title: 'Real-Time IoT Sensor Data',
    subtitle: 'MQTT pipeline from field to forecast',
    desc: 'Physical soil sensors send data to the platform over MQTT every 10 seconds. Soil moisture, temperature, NPK, and humidity readings feed directly into the yield model — overriding static estimates with ground-truth field data.',
    bullets: [
      'MQTT v5 over Eclipse Mosquitto (or HiveMQ Cloud)',
      'Sensors: moisture, temperature, NPK, ambient humidity',
      'Live ingestion at POST /v1/iot/ingest',
      'IoT simulator bundled — runs demo pipeline without hardware',
      'Data retained 30 days in PostgreSQL',
      'Real sensor data raises yield prediction accuracy',
    ],
    details: [
      { label: 'Broker', value: 'Eclipse Mosquitto' },
      { label: 'Protocol', value: 'MQTT v5' },
      { label: 'Update rate', value: '10s' },
      { label: 'Retention', value: '30 days' },
    ],
  },
  {
    Icon: WifiOff, color: '#fb7185', tag: 'Offline Mode',
    title: 'Offline-First Architecture',
    subtitle: 'Works in the field — even with zero bars',
    desc: 'Designed for rural India where connectivity is unreliable. The TFLite model runs entirely on-device. WatermelonDB (SQLite) stores all data locally and syncs when online. Voice output falls back to on-device TTS. A banner tells the farmer when offline mode is active.',
    bullets: [
      'TFLite model bundled in APK — no network required for detection',
      'WatermelonDB for local scan and farm profile storage',
      'Offline banner: "Offline mode — basic detection active"',
      'Google TTS for offline voice output',
      'Background sync to PostgreSQL when connectivity returns',
      'Circuit breaker: if GPT-4o fails 5x → local-only for 60s',
    ],
    details: [
      { label: 'Local DB', value: 'WatermelonDB (SQLite)' },
      { label: 'Offline detection', value: '100%' },
      { label: 'Local voice', value: 'Google TTS' },
      { label: 'Sync', value: 'Background auto' },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="pt-24 pb-32 relative overflow-hidden">
      <div className="glow-blob w-[500px] h-[500px] bg-accent/20 -top-32 -right-32" />

      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <SectionWrapper className="text-center mb-24">
          <span className="tag mb-5 inline-block">Features</span>
          <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.4rem)] mb-6 leading-[1.02]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            Everything a farmer needs.<br />
            <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              Nothing they don't.
            </span>
          </h1>
          <p className="text-[17px] text-ink-soft max-w-2xl mx-auto leading-relaxed">
            Five production-grade features built for the field — not the boardroom.
            Each works on its own; together they form a complete AI agronomist.
          </p>
        </SectionWrapper>

        {/* Feature deep-dives */}
        <div className="space-y-24">
          {FEATURES.map((f, i) => (
            <SectionWrapper key={i} delay={0.05}>
              <div className={`grid lg:grid-cols-2 gap-12 items-start ${i % 2 === 1 ? 'lg:grid-flow-dense' : ''}`}>
                {/* Content */}
                <div className={i % 2 === 1 ? 'lg:col-start-2' : ''}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="icon-chip w-11 h-11"
                      style={{ background: f.color + '14', borderColor: f.color + '38' }}>
                      <f.Icon size={20} strokeWidth={1.75} style={{ color: f.color }} />
                    </div>
                    <span className="tag" style={{ color: f.color, borderColor: f.color + '30', background: f.color + '12' }}>
                      {f.tag}
                    </span>
                  </div>
                  <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] mb-2 leading-[1.04]"
                    style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
                    {f.title}
                  </h2>
                  <p className="text-accent font-medium mb-5 text-[15px]">{f.subtitle}</p>
                  <p className="text-[15.5px] text-ink-soft leading-relaxed mb-7">{f.desc}</p>
                  <ul className="space-y-3">
                    {f.bullets.map(b => (
                      <li key={b} className="flex items-start gap-3 text-[14.5px] text-ink-muted leading-relaxed">
                        <ChevronRight size={16} strokeWidth={2.5} className="text-accent mt-0.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Stats card */}
                <div className={i % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''}>
                  <div className="glass rounded-2xl p-8 border border-white/[0.06]"
                    style={{ boxShadow: `0 0 60px ${f.color}15` }}>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {f.details.map(d => (
                        <div key={d.label} className="glass rounded-xl p-4">
                          <p className="font-display text-xl"
                            style={{ color: f.color, fontVariationSettings: "'opsz' 60, 'wght' 700" }}>
                            {d.value}
                          </p>
                          <p className="text-[11.5px] text-ink-dim mt-1">{d.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 rounded-xl" style={{ background: f.color + '08', border: `1px solid ${f.color}20` }}>
                      <p className="text-xs font-mono" style={{ color: f.color }}>
                        // {f.tag.toLowerCase().replace(' ', '_')}_enabled: true
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </SectionWrapper>
          ))}
        </div>

        {/* CTA */}
        <SectionWrapper className="mt-24 text-center">
          <div className="glass rounded-2xl p-12 border border-accent/25">
            <h2 className="font-display text-[clamp(2rem,3.6vw,2.8rem)] mb-4 leading-[1.04]"
              style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
              See it <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>working live.</span>
            </h2>
            <p className="text-ink-soft mb-8 text-[15px]">All features running on the demo farm — no setup needed.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard"
                className="btn-glow inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl relative z-10">
                Open Dashboard
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              <Link href="/how-it-works"
                className="btn-outline px-8 py-4 rounded-xl">
                How It Works
              </Link>
            </div>
          </div>
        </SectionWrapper>
      </div>
    </div>
  );
}
