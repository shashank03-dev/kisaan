'use client';
import { ArrowUpRight } from 'lucide-react';
import SectionWrapper from '../../components/SectionWrapper';
import Link from 'next/link';

const STACK = [
  {
    layer: 'Mobile', color: '#6ee7a4',
    items: [
      { name: 'React Native 0.74', desc: 'Cross-platform mobile, Android-first' },
      { name: 'react-native-vision-camera', desc: 'Live camera frame access + frame processor' },
      { name: 'react-native-fast-tflite', desc: 'On-device TFLite inference (CPU, no GPU)' },
      { name: 'Zustand', desc: 'Lightweight state management' },
      { name: 'react-native-tts', desc: 'Offline voice output via Google TTS' },
      { name: 'WatermelonDB (SQLite)', desc: 'Offline-first local database + sync' },
    ],
  },
  {
    layer: 'Backend', color: '#fbbf24',
    items: [
      { name: 'FastAPI (Python 3.11)', desc: 'Async API with auto OpenAPI docs' },
      { name: 'SQLAlchemy 2.0', desc: 'Async ORM for PostgreSQL/SQLite' },
      { name: 'PostgreSQL 16', desc: 'Primary relational database' },
      { name: 'Redis 7', desc: 'Weather cache (30-min TTL) + rate limiting' },
      { name: 'Pydantic v2', desc: 'Request/response schema validation' },
      { name: 'Celery + Redis', desc: 'Async task queue for ML inference' },
    ],
  },
  {
    layer: 'AI / ML', color: '#c4b5fd',
    items: [
      { name: 'GPT-4o Vision', desc: 'Multimodal disease diagnosis, structured JSON output' },
      { name: 'OpenAI TTS-1', desc: 'Voice synthesis, "nova" voice' },
      { name: 'MobileNetV3-Large INT8', desc: 'TFLite model, 8MB, PlantVillage dataset' },
      { name: 'XGBoost 3.x', desc: 'Yield regression, MAPE 9.03%' },
      { name: 'scikit-learn', desc: 'Feature engineering pipeline' },
      { name: 'Groq (Llama 3.1)', desc: 'Free text fallback when OpenAI unavailable' },
    ],
  },
  {
    layer: 'Data APIs', color: '#7dd3fc',
    items: [
      { name: 'OpenWeatherMap', desc: 'Current + 7-day forecast, 1K free calls/day' },
      { name: 'ISRIC SoilGrids', desc: 'pH, SOC, clay, AWC — free, unlimited' },
      { name: 'Eclipse Mosquitto', desc: 'Self-hosted MQTT broker for IoT sensors' },
      { name: 'Cloudflare R2', desc: 'Image + audio storage, 10GB free' },
    ],
  },
  {
    layer: 'Infrastructure', color: '#fb7185',
    items: [
      { name: 'Docker Compose', desc: '6-service local dev: api, db, redis, mqtt, iot, web' },
      { name: 'Railway.app', desc: 'Backend deploy target, PostgreSQL + Redis included' },
      { name: 'Vercel', desc: 'Next.js web dashboard hosting' },
      { name: 'Next.js 14 (App Router)', desc: 'Web frontend with Tailwind + Framer Motion' },
    ],
  },
];

const ENDPOINTS = [
  { method: 'POST', path: '/v1/disease/analyze', desc: 'Upload leaf image → full diagnosis + voice URL' },
  { method: 'POST', path: '/v1/disease/live-frame', desc: 'Fast frame analysis (no DB write, lower latency)' },
  { method: 'GET',  path: '/v1/disease/history/{farm_id}', desc: 'Paginated scan history with thumbnails' },
  { method: 'POST', path: '/v1/yield/predict', desc: 'Run XGBoost prediction with weather + soil fusion' },
  { method: 'GET',  path: '/v1/yield/forecast/{farm_id}', desc: 'Latest cached forecast for a farm' },
  { method: 'GET',  path: '/v1/weather/current', desc: 'Current weather for ?lat=&lon= (Redis cached)' },
  { method: 'GET',  path: '/v1/soil/data', desc: 'Soil properties for GPS coords (90-day PG cache)' },
  { method: 'POST', path: '/v1/iot/ingest', desc: 'Ingest sensor reading from MQTT or HTTP' },
  { method: 'GET',  path: '/v1/iot/latest/{farm_id}', desc: 'Latest moisture, temp, NPK, humidity readings' },
  { method: 'GET',  path: '/health', desc: 'Service health check — returns 200 if up' },
];

const METHOD_COLORS: Record<string, string> = {
  POST: '#6ee7a4',
  GET: '#7dd3fc',
  PATCH: '#fbbf24',
};

export default function TechPage() {
  return (
    <div className="pt-24 pb-32 relative overflow-hidden">
      <div className="glow-blob w-[400px] h-[400px] bg-accent/12 top-0 right-0" />

      <div className="max-w-6xl mx-auto px-6">
        <SectionWrapper className="text-center mb-20">
          <span className="tag mb-5 inline-block">Tech Stack</span>
          <h1 className="font-display text-[clamp(2.8rem,5.5vw,4.4rem)] mb-6 leading-[1.02]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            State-of-the-art AI.<br />
            <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>
              Production-grade engineering.
            </span>
          </h1>
          <p className="text-ink-soft max-w-2xl mx-auto text-[17px] leading-relaxed">
            Every layer of the stack chosen for reliability, performance, and the reality of Indian rural connectivity.
          </p>
        </SectionWrapper>

        {/* Stack layers */}
        <div className="space-y-6 mb-24">
          {STACK.map((s, i) => (
            <SectionWrapper key={i} delay={i * 0.06}>
              <div className="glass rounded-2xl overflow-hidden border border-white/[0.05]">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5"
                  style={{ background: s.color + '08' }}>
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span className="font-display text-[14px] uppercase tracking-[0.12em]"
                    style={{ color: s.color, fontVariationSettings: "'opsz' 60, 'wght' 700" }}>
                    {s.layer}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.03]">
                  {s.items.map(item => (
                    <div key={item.name} className="bg-bg p-5 hover:bg-surface/50 transition-colors">
                      <p className="font-display text-[14px] text-ink mb-1"
                        style={{ fontVariationSettings: "'opsz' 60, 'SOFT' 50, 'wght' 600" }}>
                        {item.name}
                      </p>
                      <p className="text-[12.5px] text-ink-muted leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </SectionWrapper>
          ))}
        </div>

        {/* API Endpoints */}
        <SectionWrapper className="mb-24">
          <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.4rem)] mb-8 leading-[1.04]"
            style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 700" }}>
            API Reference <span className="text-gradient italic" style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 600" }}>· 10 endpoints</span>
          </h2>
          <div className="glass rounded-2xl overflow-hidden border border-white/[0.05]">
            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/5 bg-surface/50">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ef4444]/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-accent/60" />
              <span className="ml-2 text-xs text-ink-dim font-mono">http://localhost:8000</span>
              <Link href="http://localhost:8000/docs" target="_blank"
                className="ml-auto inline-flex items-center gap-1 text-xs text-accent hover:text-accent-light transition-colors font-mono">
                Open /docs
                <ArrowUpRight size={12} strokeWidth={2.5} />
              </Link>
            </div>
            <div className="divide-y divide-white/[0.03]">
              {ENDPOINTS.map(e => (
                <div key={e.path} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                  <span className="font-mono text-[11.5px] font-bold w-12 flex-shrink-0"
                    style={{ color: METHOD_COLORS[e.method] ?? '#9aaba1' }}>
                    {e.method}
                  </span>
                  <span className="font-mono text-[12.5px] text-ink w-72 flex-shrink-0">{e.path}</span>
                  <span className="text-[13px] text-ink-muted hidden sm:block">{e.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </SectionWrapper>

        {/* Model performance */}
        <SectionWrapper>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-8 border border-accent/25"
              style={{ boxShadow: '0 0 60px rgba(34,197,94,0.08)' }}>
              <p className="tag mb-4 inline-block">Yield Model</p>
              <p className="font-display text-[clamp(3.6rem,7vw,5rem)] text-gradient mb-2 leading-none"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700" }}>
                9.03%
              </p>
              <p className="text-ink-soft mb-4 text-[15px]">MAPE on 1,200 holdout samples</p>
              <div className="space-y-2 text-[13.5px] text-ink-muted">
                <div className="flex justify-between"><span>Algorithm</span><span className="text-ink-soft">XGBoost 3.x</span></div>
                <div className="flex justify-between"><span>Training samples</span><span className="text-ink-soft">8,000</span></div>
                <div className="flex justify-between"><span>Features</span><span className="text-ink-soft">23</span></div>
                <div className="flex justify-between"><span>Target</span><span className="text-accent">≤15% ✓</span></div>
              </div>
            </div>
            <div className="glass rounded-2xl p-8 border border-[#c4b5fd]/25">
              <p className="tag mb-4 inline-block" style={{ color: '#c4b5fd', borderColor: '#c4b5fd40', background: '#c4b5fd10' }}>Disease Model</p>
              <p className="font-display text-[clamp(3.6rem,7vw,5rem)] mb-2 leading-none"
                style={{
                  background: 'linear-gradient(135deg, #c4b5fd, #a78bfa 60%, #8b5cf6)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  fontVariationSettings: "'opsz' 144, 'SOFT' 30, 'wght' 700",
                }}>
                85%+
              </p>
              <p className="text-ink-soft mb-4 text-[15px]">Top-1 accuracy on PlantVillage</p>
              <div className="space-y-2 text-[13.5px] text-ink-muted">
                <div className="flex justify-between"><span>Architecture</span><span className="text-ink-soft">MobileNetV3-Large</span></div>
                <div className="flex justify-between"><span>Quantization</span><span className="text-ink-soft">INT8 (TFLite)</span></div>
                <div className="flex justify-between"><span>Model size</span><span className="text-ink-soft">~8MB</span></div>
                <div className="flex justify-between"><span>Inference</span><span style={{ color: '#c4b5fd' }}>~120ms/frame</span></div>
              </div>
            </div>
          </div>
        </SectionWrapper>
      </div>
    </div>
  );
}
