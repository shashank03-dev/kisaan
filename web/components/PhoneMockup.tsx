'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, AlertTriangle } from 'lucide-react';

type Phase = 'scanning' | 'detecting' | 'result' | 'voice';

const PHASES: Phase[] = ['scanning', 'detecting', 'result', 'voice'];
const DURATIONS: Record<Phase, number> = {
  scanning: 2500,
  detecting: 2200,
  result: 3500,
  voice: 2800,
};

export default function PhoneMockup() {
  const [phase, setPhase] = useState<Phase>('scanning');
  const [confidence, setConfidence] = useState(0);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const advance = (p: Phase) => {
      timeout = setTimeout(() => {
        const idx = PHASES.indexOf(p);
        const next = PHASES[(idx + 1) % PHASES.length];
        setPhase(next);
        if (next === 'scanning') setConfidence(0);
        advance(next);
      }, DURATIONS[p]);
    };
    advance(phase);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate confidence counter
  useEffect(() => {
    if (phase !== 'detecting') return;
    setConfidence(0);
    let val = 0;
    const iv = setInterval(() => {
      val += 3;
      if (val >= 82) { setConfidence(82); clearInterval(iv); return; }
      setConfidence(val);
    }, 60);
    return () => clearInterval(iv);
  }, [phase]);

  return (
    <div className="relative select-none">
      {/* Outer glow */}
      <div className="absolute inset-0 rounded-[44px] blur-3xl opacity-20 bg-accent" />

      {/* Phone frame */}
      <div
        className="relative w-[260px] h-[520px] rounded-[44px] overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #1a2820, #0d1a12)',
          boxShadow: '0 0 0 1px rgba(74,222,128,0.2), 0 30px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-10 flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#1a2820]" />
          <div className="w-8 h-1.5 rounded-full bg-[#1a2820]" />
        </div>

        {/* Screen */}
        <div className="absolute inset-2 rounded-[38px] overflow-hidden bg-[#020d08]">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pt-6 pb-2 text-[10px] text-white/40 font-mono">
            <span>9:41</span>
            <span>AgriAI</span>
            <span>●●●</span>
          </div>

          <AnimatePresence mode="wait">
            {phase === 'scanning' && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 relative flex flex-col items-center"
              >
                {/* Camera view */}
                <div className="relative w-full h-64 bg-[#050f08] overflow-hidden">
                  {/* Leaf background simulation */}
                  <div className="absolute inset-0 opacity-30"
                    style={{ background: 'radial-gradient(circle at 60% 40%, #16a34a 0%, #052e16 60%, #020d08 100%)' }} />
                  {/* Scan line */}
                  <div className="scan-line" />
                  {/* Corner brackets */}
                  {[['top-4 left-4', 'border-t border-l'],
                    ['top-4 right-4', 'border-t border-r'],
                    ['bottom-4 left-4', 'border-b border-l'],
                    ['bottom-4 right-4', 'border-b border-r']].map(([pos, borders]) => (
                    <div key={pos} className={`absolute ${pos} w-6 h-6 border-accent/70 ${borders}`} />
                  ))}
                  {/* Label */}
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center">
                    <span className="tag text-[10px]">● SCANNING</span>
                  </div>
                </div>
                <div className="px-5 pt-4">
                  <p className="text-xs text-[#6b7280] font-mono">Point at crop leaves</p>
                  <p className="text-sm text-[#9ca3af] mt-1">Analyzing at 2 FPS...</p>
                </div>
              </motion.div>
            )}

            {phase === 'detecting' && (
              <motion.div
                key="detecting"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="relative w-full h-64 bg-[#050f08] overflow-hidden">
                  <div className="absolute inset-0 opacity-40"
                    style={{ background: 'radial-gradient(circle at 60% 40%, #16a34a 0%, #052e16 60%)' }} />
                  {/* Pulse ring */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-20 h-20">
                      <div className="absolute inset-0 rounded-full border-2 border-accent/60 animate-ping" />
                      <div className="absolute inset-2 rounded-full border-2 border-accent/40 animate-ping" style={{ animationDelay: '0.3s' }} />
                      <div className="absolute inset-4 rounded-full border-2 border-accent/80" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-accent font-display font-bold text-lg">{confidence}%</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-5 pt-4">
                  <p className="text-xs text-accent font-mono uppercase tracking-widest">Disease Detected</p>
                  <p className="text-sm text-[#9ca3af] mt-1">Calling GPT-4o Vision...</p>
                </div>
              </motion.div>
            )}

            {phase === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col"
              >
                <div className="w-full h-44 bg-[#050f08] relative overflow-hidden">
                  <div className="absolute inset-0 opacity-40"
                    style={{ background: 'radial-gradient(circle at 60% 40%, #b45309 0%, #052e16 60%)' }} />
                  <div className="absolute top-3 left-3 right-3">
                    <span className="tag sev-moderate text-[10px]">
                      <AlertTriangle size={10} strokeWidth={2.25} />
                      LATE BLIGHT · MODERATE
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 glass rounded-xl p-2">
                    <p className="text-[10px] text-[#9ca3af]">Confidence: <span className="text-accent">82%</span></p>
                  </div>
                </div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="px-4 pt-3 space-y-2"
                >
                  <p className="text-xs font-display font-bold text-[#f0fdf4]">Tomato Late Blight</p>
                  <p className="text-[10px] text-[#6b7280] leading-relaxed">Spray Mancozeb within 48hrs</p>
                  {['Remove infected leaves', 'Spray Mancozeb 2g/L', 'Improve drainage'].map((t, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-accent text-[10px] mt-0.5">▸</span>
                      <span className="text-[10px] text-[#9ca3af]">{t}</span>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
            )}

            {phase === 'voice' && (
              <motion.div
                key="voice"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center px-5 pt-8"
              >
                <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center mb-4">
                  <Volume2 size={26} strokeWidth={1.85} className="text-accent" />
                </div>
                <p className="text-xs font-display font-bold text-center text-[#f0fdf4] mb-2">Voice Response Active</p>
                <p className="text-[10px] text-[#6b7280] text-center leading-relaxed mb-4">
                  "Your tomato has moderate late blight. Spray Mancozeb within 2 days."
                </p>
                {/* Waveform */}
                <div className="flex items-center justify-center gap-1 h-12">
                  {[0.3, 0.7, 1.0, 0.8, 0.5, 1.0, 0.6, 0.9, 0.4, 0.7, 1.0, 0.8].map((h, i) => (
                    <div
                      key={i}
                      className="wave-bar"
                      style={{
                        height: `${h * 36}px`,
                        animationDelay: `${i * 0.07}s`,
                        animationDuration: `${0.6 + (i % 3) * 0.15}s`,
                      }}
                    />
                  ))}
                </div>
                <p className="text-[10px] text-accent font-mono mt-3 animate-pulse">● OpenAI TTS-1</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Home indicator */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-24 h-1 bg-white/20 rounded-full" />
      </div>
    </div>
  );
}
