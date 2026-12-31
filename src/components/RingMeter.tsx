import React from 'react';

interface RingMeterProps {
  label: string;
  percent: number;
  breach: boolean;
}

/**
 * Circular SVG Ring Meter microinteraction (inspired by #14 Ring Meter).
 */
export const RingMeter: React.FC<RingMeterProps> = ({ label, percent, breach }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 20;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const stroke = breach ? '#DC2626' : clamped > 75 ? '#D97706' : '#0A6CFF';

  return (
    <div className="flex items-center gap-2.5 rounded-2xl px-3 py-2 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
      <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0 -rotate-90" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth="4.5"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease' }}
        />
      </svg>
      <div className="min-w-0 leading-tight">
        <div
          className={`text-sm font-bold tabular-nums ${
            breach ? 'text-[#B91C1C] dark:text-[#FCA5A5]' : ''
          }`}
        >
          {Math.round(clamped)}%
        </div>
        <div className="text-[10.5px] muted leading-tight">{label}</div>
      </div>
    </div>
  );
};
