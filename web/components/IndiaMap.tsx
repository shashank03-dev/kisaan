'use client';
import { useState } from 'react';

const ALERTS = [
  { id: 1, cx: 72,  cy: 52,  city: 'Ahmedabad',  disease: 'Cotton Blight',    sev: 'Moderate', color: '#f97316' },
  { id: 2, cx: 58,  cy: 68,  city: 'Mumbai',      disease: 'Tomato Late Blight', sev: 'Severe',  color: '#ef4444' },
  { id: 3, cx: 82,  cy: 58,  city: 'Nagpur',      disease: 'Wheat Rust',       sev: 'Early',   color: '#fbbf24' },
  { id: 4, cx: 78,  cy: 78,  city: 'Hyderabad',   disease: 'Maize Gray Spot',  sev: 'Moderate', color: '#f97316' },
  { id: 5, cx: 95,  cy: 62,  city: 'Kolkata',     disease: 'Rice Blast',       sev: 'Severe',  color: '#ef4444' },
  { id: 6, cx: 75,  cy: 36,  city: 'Delhi',       disease: 'Wheat Mildew',     sev: 'Early',   color: '#fbbf24' },
  { id: 7, cx: 82,  cy: 100, city: 'Chennai',     disease: 'Rice Brown Spot',  sev: 'Moderate', color: '#f97316' },
  { id: 8, cx: 68,  cy: 98,  city: 'Bangalore',   disease: 'Tomato Leaf Mold', sev: 'Early',   color: '#fbbf24' },
];

export default function IndiaMap() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="relative w-full max-w-md mx-auto">
      <svg
        viewBox="0 10 130 130"
        className="w-full drop-shadow-2xl"
        style={{ filter: 'drop-shadow(0 0 40px rgba(34,197,94,0.08))' }}
      >
        {/* India outline */}
        <path
          d="M 62,12 L 75,11 L 88,13 L 100,17 L 110,24 L 116,33 L 118,42
             L 115,52 L 118,60 L 114,72 L 108,84 L 102,96 L 94,108
             L 85,118 L 78,126 L 72,130 L 66,126 L 58,118 L 50,106
             L 42,94 L 36,82 L 30,70 L 26,58 L 24,47 L 26,36
             L 33,27 L 44,19 L 55,14 Z"
          fill="rgba(10,26,16,0.8)"
          stroke="rgba(74,222,128,0.25)"
          strokeWidth="0.8"
        />
        {/* Internal state lines (decorative) */}
        <path d="M 62,12 L 75,35 L 88,13" stroke="rgba(74,222,128,0.08)" strokeWidth="0.5" fill="none" />
        <path d="M 44,19 L 68,55 L 116,33" stroke="rgba(74,222,128,0.08)" strokeWidth="0.5" fill="none" />
        <path d="M 26,58 L 72,75 L 118,60" stroke="rgba(74,222,128,0.06)" strokeWidth="0.5" fill="none" />
        <path d="M 36,82 L 78,90 L 108,84" stroke="rgba(74,222,128,0.06)" strokeWidth="0.5" fill="none" />

        {/* Alert dots */}
        {ALERTS.map(a => (
          <g
            key={a.id}
            onMouseEnter={() => setHovered(a.id)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: 'pointer' }}
          >
            {/* Pulse rings */}
            <circle cx={a.cx} cy={a.cy} r="6" fill="none" stroke={a.color} strokeWidth="1" opacity="0.6">
              <animate attributeName="r" values="4;10;4" dur="2s" repeatCount="indefinite"
                begin={`${(a.id * 0.3) % 1.5}s`} />
              <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"
                begin={`${(a.id * 0.3) % 1.5}s`} />
            </circle>
            <circle cx={a.cx} cy={a.cy} r="5" fill="none" stroke={a.color} strokeWidth="0.8" opacity="0.4">
              <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite"
                begin={`${(a.id * 0.3 + 0.4) % 1.5}s`} />
              <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"
                begin={`${(a.id * 0.3 + 0.4) % 1.5}s`} />
            </circle>
            {/* Center dot */}
            <circle cx={a.cx} cy={a.cy} r="3" fill={a.color} opacity="0.9" />

            {/* Tooltip */}
            {hovered === a.id && (
              <g>
                <rect
                  x={a.cx + (a.cx > 80 ? -90 : 8)}
                  y={a.cy - 18}
                  width="82" height="34"
                  rx="4"
                  fill="rgba(2,13,8,0.95)"
                  stroke={a.color}
                  strokeWidth="0.6"
                  opacity="0.95"
                />
                <text x={a.cx + (a.cx > 80 ? -86 : 12)} y={a.cy - 4} fontSize="5.5" fill={a.color} fontFamily="'JetBrains Mono', monospace">
                  {a.city}
                </text>
                <text x={a.cx + (a.cx > 80 ? -86 : 12)} y={a.cy + 5} fontSize="5" fill="#f0fdf4" fontFamily="'Plus Jakarta Sans', system-ui">
                  {a.disease}
                </text>
                <text x={a.cx + (a.cx > 80 ? -86 : 12)} y={a.cy + 13} fontSize="4.5" fill={a.color} fontFamily="'Plus Jakarta Sans', system-ui">
                  {a.sev} severity
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6">
        {[
          { color: '#fbbf24', label: 'Early' },
          { color: '#f97316', label: 'Moderate' },
          { color: '#ef4444', label: 'Severe' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
            <span className="text-xs text-[#6b7280]">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
