import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { BehaviourFlag } from '../types/trade';

interface FlagListProps {
  flags: BehaviourFlag[];
  compact?: boolean;
}

export const FlagList: React.FC<FlagListProps> = ({ flags, compact = false }) => {
  if (flags.length === 0) {
    return (
      <div className="badge-ok rounded-2xl p-3.5 flex items-start gap-2.5 text-sm">
        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <div className="font-semibold">No limit or behaviour warnings</div>
          {!compact && (
            <div className="text-xs mt-0.5 opacity-90">
              Your paper-trade check is within your personal limits. Still verify your stop and rationale.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5" role="status" aria-live="polite">
      {flags.map((flag) => {
        const isBreach = flag.severity === 'breach';
        return (
          <div
            key={flag.id}
            className={`${isBreach ? 'badge-breach' : 'badge-caution'} rounded-2xl p-3.5 flex items-start gap-2.5 text-sm`}
          >
            {isBreach ? (
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="font-semibold flex flex-wrap items-center gap-1.5">
                <span className="uppercase text-[10px] tracking-wide font-bold px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/15">
                  {isBreach ? 'Breach' : 'Caution'}
                </span>
                <span>{flag.title}</span>
              </div>
              <div className="text-xs mt-1 leading-relaxed">{flag.evidence}</div>
              {!compact && (
                <div className="text-xs mt-1 opacity-85 italic">{flag.suggestion}</div>
              )}
            </div>
          </div>
        );
      })}
      {!compact && (
        <p className="text-[11px] muted px-1">
          Behaviour flags are factual indicators based on your history and limits — not clinical diagnoses.
        </p>
      )}
    </div>
  );
};
