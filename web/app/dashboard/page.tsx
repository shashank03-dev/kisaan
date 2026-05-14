'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import {
  Scan, Sprout, AlertTriangle, Radio, RefreshCw,
  Camera, TrendingUp, Cpu, ChevronRight,
} from 'lucide-react';
import StatCounter from '../../components/StatCounter';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const FARM_ID = process.env.NEXT_PUBLIC_DEMO_FARM_ID || '00000000-0000-0000-0000-000000000001';

const SEVERITY_COLORS: Record<string, string> = {
  Early: '#fbbf24', Moderate: '#f97316', Severe: '#ef4444', Critical: '#7f1d1d',
};

const NAV_ITEMS = [
  { id: 'overview', icon: Cpu, label: 'Overview' },
  { id: 'scans', icon: Camera, label: 'Disease Scans' },
  { id: 'yield', icon: TrendingUp, label: 'Yield Forecast' },
  { id: 'sensors', icon: Radio, label: 'IoT Sensors' },
];

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} />;
}

function KPICard({
  icon: Icon, label, value, sub, color, delay, loading,
}: {
  icon: React.ElementType; label: string; value: number; sub: string;
  color: string; delay: number; loading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="glass rounded-2xl p-5 border border-white/[0.04] group hover:border-white/10 transition-colors"
    >
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ) : (
        <>
          <div className="w-9 h-9 rounded-xl mb-4 flex items-center justify-center"
            style={{ background: color + '15', border: `1px solid ${color}25` }}>
            <Icon size={18} style={{ color }} />
          </div>
          <p className="stat-number text-3xl mb-0.5" style={{ color }}>
            <StatCounter target={value} />
          </p>
          <p className="text-xs font-semibold text-[#f0fdf4]">{label}</p>
          <p className="text-[10px] text-[#6b7280] mt-0.5">{sub}</p>
        </>
      )}
    </motion.div>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState('overview');
  const [scans, setScans] = useState<any[]>([]);
  const [sensors, setSensors] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [yieldData, setYieldData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [s, sen, w, y] = await Promise.allSettled([
        fetch(`${API}/v1/disease/history/${FARM_ID}`).then(r => r.json()),
        fetch(`${API}/v1/iot/latest/${FARM_ID}`).then(r => r.json()),
        fetch(`${API}/v1/weather/current?lat=12.9716&lon=77.5946`).then(r => r.json()),
        fetch(`${API}/v1/yield/forecast/${FARM_ID}`).then(r => r.json()),
      ]);
      if (s.status === 'fulfilled') setScans(s.value.scans ?? []);
      if (sen.status === 'fulfilled') setSensors(sen.value);
      if (w.status === 'fulfilled') setWeather(w.value);
      if (y.status === 'fulfilled') setYieldData(y.value);
      setLastUpdated(new Date());
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    const iv = setInterval(() => fetchData(true), 30000);
    return () => clearInterval(iv);
  }, [fetchData]);

  const diseaseAlerts = scans.filter(s => !s.is_healthy && s.urgency !== 'Monitor');
  const healthyCount = scans.filter(s => s.is_healthy).length;
  const diseaseCount = scans.length - healthyCount;

  const severityChartData = ['Early', 'Moderate', 'Severe', 'Critical'].map(sev => ({
    name: sev,
    count: scans.filter(s => s.severity === sev).length,
  }));

  return (
    <div className="flex min-h-screen pt-16">
      {/* Sidebar */}
      <aside className="fixed left-0 top-16 bottom-0 w-56 border-r border-white/[0.06] flex flex-col"
        style={{ background: 'rgba(10,26,16,0.5)', backdropFilter: 'blur(20px)' }}>
        <div className="p-4 flex-1">
          <p className="text-[10px] font-mono text-[#4b5563] uppercase tracking-widest px-3 mb-3">Demo Farm</p>
          <nav className="space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  tab === item.id
                    ? 'bg-accent/10 text-accent border border-accent/20'
                    : 'text-[#6b7280] hover:text-[#f0fdf4] hover:bg-white/5'
                }`}
              >
                <item.icon size={16} />
                {item.label}
                {item.id === 'scans' && diseaseAlerts.length > 0 && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-[#ef4444]/20 text-[#ef4444] text-[9px] font-bold flex items-center justify-center">
                    {diseaseAlerts.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Weather widget */}
        <div className="p-4 border-t border-white/5">
          {weather ? (
            <div className="glass rounded-xl p-3">
              <p className="text-[10px] text-[#6b7280] font-mono mb-2">BANGALORE · LIVE</p>
              <p className="font-display font-bold text-2xl text-[#f0fdf4]">{weather.temperature?.toFixed(0)}°C</p>
              <p className="text-xs text-[#6b7280] capitalize mt-0.5">{weather.description}</p>
              <div className="mt-2 text-[10px] text-[#4b5563]">{weather.humidity}% RH · {weather.wind_speed} m/s</div>
            </div>
          ) : <Skeleton className="h-20" />}
        </div>

        {/* Refresh */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#6b7280] hover:text-[#9ca3af] hover:bg-white/5 transition-colors"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Refresh'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-56 p-8 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >

            {/* ── OVERVIEW ── */}
            {tab === 'overview' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="font-display font-black text-3xl">Overview</h1>
                    <p className="text-sm text-[#6b7280] mt-1">Demo Farm · HD-2967 Wheat · 2 acres</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-xs text-[#6b7280] font-mono">Live</span>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <KPICard icon={Scan} label="Total Scans" value={scans.length} sub="All-time scans" color="#4ade80" delay={0} loading={loading} />
                  <KPICard icon={Sprout} label="Healthy" value={healthyCount} sub="No disease detected" color="#22c55e" delay={0.08} loading={loading} />
                  <KPICard icon={AlertTriangle} label="Diseased" value={diseaseCount} sub="Needs attention" color="#f97316" delay={0.16} loading={loading} />
                  <KPICard icon={Radio} label="Urgent Alerts" value={diseaseAlerts.length} sub="Immediate/This Week" color="#ef4444" delay={0.24} loading={loading} />
                </div>

                {/* Alerts */}
                {diseaseAlerts.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="mb-8 glass rounded-2xl overflow-hidden border border-[#ef4444]/15"
                  >
                    <div className="flex items-center gap-2 px-5 py-4 border-b border-white/5 bg-[#ef4444]/5">
                      <AlertTriangle size={14} className="text-[#ef4444]" />
                      <span className="text-sm font-semibold text-[#ef4444]">Active Disease Alerts</span>
                      <span className="ml-auto tag text-[10px]" style={{ color: '#ef4444', borderColor: '#ef444440', background: '#ef444410' }}>
                        {diseaseAlerts.length} alerts
                      </span>
                    </div>
                    <div className="divide-y divide-white/[0.03]">
                      {diseaseAlerts.slice(0, 3).map((s: any) => (
                        <div key={s.scan_id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                          <div className="w-1 h-10 rounded-full flex-shrink-0"
                            style={{ background: SEVERITY_COLORS[s.severity] ?? '#6b7280' }} />
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-[#f0fdf4]">{s.disease}</p>
                            <p className="text-xs text-[#6b7280]">
                              {s.severity} · {s.scanned_at ? new Date(s.scanned_at).toLocaleDateString('en-IN') : ''}
                            </p>
                          </div>
                          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            s.urgency === 'Immediate' ? 'bg-[#ef4444]/10 text-[#ef4444]' : 'bg-[#f59e0b]/10 text-[#f59e0b]'
                          }`}>
                            {s.urgency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Charts */}
                <div className="grid lg:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass rounded-2xl p-6 border border-white/[0.04]"
                  >
                    <h3 className="font-display font-bold text-sm mb-6 text-[#9ca3af]">Disease Severity Distribution</h3>
                    {loading ? <Skeleton className="h-40" /> : (
                      <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={severityChartData} barSize={28}>
                          <CartesianGrid strokeDasharray="2 2" stroke="rgba(255,255,255,0.04)" />
                          <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                          <Tooltip
                            contentStyle={{ background: '#0a1a10', border: '1px solid rgba(74,222,128,0.15)', borderRadius: 12, fontSize: 12 }}
                            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                          />
                          <Bar dataKey="count" fill="#22c55e" radius={[6, 6, 0, 0]} isAnimationActive />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </motion.div>

                  {yieldData && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="glass rounded-2xl p-6 border border-white/[0.04]"
                    >
                      <h3 className="font-display font-bold text-sm mb-2 text-[#9ca3af]">Yield Forecast</h3>
                      <p className="font-display font-black text-5xl text-gradient mb-1">
                        {yieldData.predicted_yield?.toFixed(1)}
                        <span className="text-xl text-[#6b7280] ml-1 font-normal">t/acre</span>
                      </p>
                      <p className="text-xs text-[#6b7280] mb-6">
                        {yieldData.crop} · {yieldData.variety}
                      </p>
                      <div className="space-y-2">
                        {yieldData.factors?.positive?.slice(0, 2).map((f: any) => (
                          <div key={f.factor} className="flex items-center justify-between text-xs">
                            <span className="text-[#6b7280] flex items-center gap-1.5">
                              <span className="text-accent">↑</span>{f.factor}
                            </span>
                            <span className="text-accent font-mono font-medium">{f.impact}</span>
                          </div>
                        ))}
                        {yieldData.factors?.negative?.slice(0, 1).map((f: any) => (
                          <div key={f.factor} className="flex items-center justify-between text-xs">
                            <span className="text-[#6b7280] flex items-center gap-1.5">
                              <span className="text-[#ef4444]">↓</span>{f.factor}
                            </span>
                            <span className="text-[#ef4444] font-mono font-medium">{f.impact}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* ── SCANS ── */}
            {tab === 'scans' && (
              <div>
                <h1 className="font-display font-black text-3xl mb-2">Disease Scans</h1>
                <p className="text-sm text-[#6b7280] mb-8">{scans.length} scans recorded</p>
                {loading ? (
                  <div className="space-y-3">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}
                  </div>
                ) : scans.length === 0 ? (
                  <div className="glass rounded-2xl p-16 text-center border border-white/[0.04]">
                    <Camera className="w-10 h-10 text-[#4b5563] mx-auto mb-4" />
                    <p className="text-[#6b7280] mb-2">No scans yet</p>
                    <p className="text-xs text-[#4b5563]">Use the mobile app to scan your crops</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scans.map((s: any, i: number) => (
                      <motion.div
                        key={s.scan_id}
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass rounded-2xl p-5 border border-white/[0.04] hover:border-white/10 transition-colors flex items-center gap-4"
                        style={{
                          borderLeft: `3px solid ${s.is_healthy ? '#22c55e' : (SEVERITY_COLORS[s.severity] ?? '#6b7280')}`,
                        }}
                      >
                        {s.image_url ? (
                          <img src={s.image_url} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-2xl flex-shrink-0">
                            {s.is_healthy ? '🌿' : '🍂'}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-display font-bold text-sm text-[#f0fdf4] truncate">{s.disease}</span>
                            {s.is_healthy ? (
                              <span className="tag text-[10px] sev-healthy shrink-0">Healthy</span>
                            ) : s.severity && (
                              <span className="tag text-[10px] shrink-0"
                                style={{ color: SEVERITY_COLORS[s.severity], borderColor: SEVERITY_COLORS[s.severity] + '40', background: SEVERITY_COLORS[s.severity] + '10' }}>
                                {s.severity}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6b7280]">
                            {(s.confidence * 100).toFixed(0)}% confidence ·{' '}
                            {s.scanned_at ? new Date(s.scanned_at).toLocaleString('en-IN') : ''}
                          </p>
                        </div>
                        {!s.is_healthy && s.urgency && s.urgency !== 'Monitor' && (
                          <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl flex-shrink-0 ${
                            s.urgency === 'Immediate' ? 'bg-[#ef4444]/10 text-[#ef4444]' : 'bg-[#f59e0b]/10 text-[#f59e0b]'
                          }`}>
                            {s.urgency}
                          </span>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── YIELD ── */}
            {tab === 'yield' && (
              <div>
                <h1 className="font-display font-black text-3xl mb-8">Yield Forecast</h1>
                {loading ? (
                  <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
                ) : !yieldData ? (
                  <div className="glass rounded-2xl p-16 text-center border border-white/[0.04]">
                    <TrendingUp className="w-10 h-10 text-[#4b5563] mx-auto mb-4" />
                    <p className="text-[#6b7280] mb-2">No yield prediction yet</p>
                    <p className="text-xs text-[#4b5563]">Use the mobile app to generate a forecast</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Hero */}
                    <div className="glass rounded-2xl p-8 border border-accent/20"
                      style={{ background: 'linear-gradient(135deg, rgba(10,26,16,0.8), rgba(2,13,8,0.9))', boxShadow: '0 0 60px rgba(34,197,94,0.06)' }}>
                      <p className="tag mb-4 inline-block">{yieldData.crop} · {yieldData.variety}</p>
                      <div className="flex items-end gap-4 mb-2">
                        <p className="font-display font-black text-7xl text-gradient">{yieldData.predicted_yield?.toFixed(1)}</p>
                        <p className="text-2xl text-[#6b7280] mb-3">t/acre</p>
                      </div>
                      <p className="text-[#6b7280] text-sm mb-6">
                        CI [{yieldData.confidence_low?.toFixed(1)} – {yieldData.confidence_high?.toFixed(1)}] · {yieldData.confidence_level ?? 'Medium'} confidence
                      </p>
                      <p className="text-sm text-[#9ca3af] leading-relaxed max-w-2xl">{yieldData.voice_summary}</p>
                    </div>

                    {/* Factor breakdown */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="glass rounded-2xl p-6 border border-white/[0.04]">
                        <p className="text-xs font-mono text-accent uppercase tracking-widest mb-4">Positive Factors</p>
                        <div className="space-y-3">
                          {yieldData.factors?.positive?.map((f: any, i: number) => (
                            <div key={i} className="flex items-center justify-between">
                              <span className="text-sm text-[#9ca3af] flex items-center gap-2">
                                <span className="text-accent">↑</span>{f.factor}
                              </span>
                              <span className="text-sm font-mono font-bold text-accent">{f.impact}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="glass rounded-2xl p-6 border border-white/[0.04]">
                        <p className="text-xs font-mono text-[#ef4444] uppercase tracking-widest mb-4">Risk Factors</p>
                        <div className="space-y-3">
                          {yieldData.factors?.negative?.map((f: any, i: number) => (
                            <div key={i} className="flex items-center justify-between">
                              <span className="text-sm text-[#9ca3af] flex items-center gap-2">
                                <span className="text-[#ef4444]">↓</span>{f.factor}
                              </span>
                              <span className="text-sm font-mono font-bold text-[#ef4444]">{f.impact}</span>
                            </div>
                          )) ?? <p className="text-xs text-[#4b5563]">No risk factors identified</p>}
                        </div>
                      </div>
                    </div>

                    {/* Weekly recommendations */}
                    {yieldData.weekly_recommendations?.length > 0 && (
                      <div className="glass rounded-2xl p-6 border border-white/[0.04]">
                        <p className="text-xs font-mono text-[#fbbf24] uppercase tracking-widest mb-4">Weekly Actions</p>
                        <div className="space-y-3">
                          {yieldData.weekly_recommendations.map((r: any, i: number) => (
                            <div key={i} className={`flex items-start gap-4 p-4 rounded-xl border-l-2 ${
                              r.priority === 'High' ? 'bg-[#ef4444]/5 border-[#ef4444]/40' : 'bg-white/[0.02] border-white/10'
                            }`}>
                              <span className="text-xs font-mono text-[#6b7280] mt-0.5 w-12 shrink-0">Week {r.week}</span>
                              <span className="text-sm text-[#9ca3af]">{r.action}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── SENSORS ── */}
            {tab === 'sensors' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="font-display font-black text-3xl">IoT Sensors</h1>
                    <p className="text-sm text-[#6b7280] mt-1">Live readings from demo farm</p>
                  </div>
                  <span className="flex items-center gap-2 text-xs text-[#6b7280] font-mono">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    Updates every 10s
                  </span>
                </div>

                {loading ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {[1,2,3,4].map(i => <Skeleton key={i} className="h-40" />)}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {sensors?.sensors && Object.entries(sensors.sensors).map(([type, data]: [string, any], i: number) => {
                      const configs: Record<string, { icon: string; color: string; unit: string; min: number; max: number }> = {
                        moisture:    { icon: '💧', color: '#38bdf8', unit: '%', min: 0, max: 100 },
                        temperature: { icon: '🌡️', color: '#fbbf24', unit: '°C', min: 0, max: 50 },
                        humidity:    { icon: '☁️', color: '#a78bfa', unit: '%', min: 0, max: 100 },
                        npk:         { icon: '🌱', color: '#4ade80', unit: 'g/kg', min: 0, max: 3 },
                      };
                      const cfg = configs[type] ?? { icon: '📡', color: '#6b7280', unit: '', min: 0, max: 100 };
                      const pct = Math.min(100, Math.max(0, ((data.value - cfg.min) / (cfg.max - cfg.min)) * 100));

                      return (
                        <motion.div
                          key={type}
                          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.08 }}
                          className="glass rounded-2xl p-6 border border-white/[0.04]"
                          style={{ boxShadow: `0 0 30px ${cfg.color}08` }}
                        >
                          <div className="flex items-start justify-between mb-5">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                              style={{ background: cfg.color + '15', border: `1px solid ${cfg.color}25` }}>
                              {cfg.icon}
                            </div>
                            <span className="text-[10px] font-mono text-[#6b7280]">
                              {new Date(data.recorded_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="font-display font-black text-4xl mb-1" style={{ color: cfg.color }}>
                            {data.value.toFixed(1)}
                            <span className="text-xl font-normal text-[#6b7280] ml-1">{cfg.unit}</span>
                          </p>
                          <p className="text-xs text-[#6b7280] capitalize mb-4">{type}</p>
                          {/* Progress bar */}
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut', delay: i * 0.1 + 0.3 }}
                              className="h-full rounded-full"
                              style={{ background: cfg.color }}
                            />
                          </div>
                          <div className="flex justify-between mt-1 text-[9px] text-[#4b5563] font-mono">
                            <span>{cfg.min}{cfg.unit}</span><span>{cfg.max}{cfg.unit}</span>
                          </div>
                        </motion.div>
                      );
                    })}
                    {!sensors?.sensors && (
                      <div className="col-span-2 glass rounded-2xl p-16 text-center border border-white/[0.04]">
                        <Radio className="w-10 h-10 text-[#4b5563] mx-auto mb-4" />
                        <p className="text-[#6b7280] mb-2">No sensor data</p>
                        <p className="text-xs text-[#4b5563] font-mono">Run: docker compose up iot-simulator</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
