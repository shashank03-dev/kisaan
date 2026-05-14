'use client';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface Props {
  target: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  decimals?: number;
}

export default function StatCounter({ target, suffix = '', prefix = '', duration = 2000, decimals = 0 }: Props) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;

    const start = performance.now();
    const factor = Math.pow(10, decimals);

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * target * factor) / factor;
      setValue(current);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [inView, target, duration, decimals]);

  const display = decimals > 0
    ? value.toFixed(decimals)
    : value >= 1000
      ? (value >= 1_000_000 ? (value / 1_000_000).toFixed(1) + 'M' : value.toLocaleString())
      : String(value);

  return (
    <span ref={ref}>
      {prefix}{display}{suffix}
    </span>
  );
}
