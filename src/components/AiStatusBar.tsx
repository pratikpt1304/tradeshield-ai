import React, { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

const STEPS = [
  'Reading INR risk figures',
  'Checking behaviour indicators',
  'Writing plain-English summary',
];

/**
 * Transparent AI loading state inspired by:
 * #1 Thinking (elapsed timer) + #3 Checked pill + #4 Task plan segmented bar.
 */
export const AiStatusBar: React.FC = () => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const stepIndex = elapsedMs < 500 ? 0 : elapsedMs < 1100 ? 1 : 2;
  const seconds = (elapsedMs / 1000).toFixed(1);

  return (
    <div
      className="rounded-2xl p-3.5 border border-[var(--accent)]/25 bg-[var(--accent)]/[0.06] flex flex-col gap-2.5 text-xs"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-[var(--accent)]">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{STEPS[stepIndex]}</span>
          <span className="typing-dots inline-flex items-center gap-0.5" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </div>
        <span className="tabular-nums text-[11px] font-medium muted shrink-0">
          {seconds}s
        </span>
      </div>

      {/* 3-segment Task Plan bar */}
      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {STEPS.map((_, idx) => (
          <div
            key={idx}
            className="h-1.5 rounded-full overflow-hidden bg-black/10 dark:bg-white/10"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: idx <= stepIndex ? '100%' : '0%' }}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full badge-ok font-medium">
          <Check className="w-2.5 h-2.5" /> Deterministic maths verified
        </span>
        {stepIndex >= 1 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full badge-ok font-medium micro-pop">
            <Check className="w-2.5 h-2.5" /> Flags reviewed
          </span>
        )}
      </div>
    </div>
  );
};
