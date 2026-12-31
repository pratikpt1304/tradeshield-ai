import React, { useState } from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { LEARN_CARDS, OFFICIAL_RESOURCES, type LearnCard } from '../data/learn';

const CATEGORIES: Array<'All' | LearnCard['category']> = [
  'All',
  'Core Mechanics',
  'Risk & Costs',
  'Safety & Regulation',
  'Economic Events',
];

export const LearnScreen: React.FC = () => {
  const [category, setCategory] = useState<'All' | LearnCard['category']>('All');

  const visible =
    category === 'All' ? LEARN_CARDS : LEARN_CARDS.filter((c) => c.category === category);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Learn</h1>
        <p className="text-xs sm:text-sm muted mt-1">
          Plain-language guides on leverage, margin, spreads, gap risk, authorised routes, and macro events.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Learning topics">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-medium border cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Regulatory Notice */}
      <div className="badge-caution rounded-2xl p-4 flex items-start gap-3 text-sm">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">Indian Regulatory Reminder (Education Only)</div>
          <p className="text-xs mt-1 leading-relaxed">
            TradeShield AI does not promote offshore forex/CFD apps, broker accounts, or deposit links. Under FEMA, Indian residents may trade forex only with RBI-authorised persons and for permitted purposes on authorised platforms or recognised stock exchanges.
          </p>
        </div>
      </div>

      {/* Learning Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((card) => (
          <article key={card.id} className="glass-card p-5 flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
              {card.category}
            </span>
            <h2 className="text-lg font-bold leading-snug">{card.title}</h2>
            <p className="text-sm muted leading-relaxed">{card.summary}</p>
            <ul className="text-xs space-y-1.5 list-disc list-inside mt-1">
              {card.keyTakeaways.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
            {card.example && (
              <div className="mt-2 rounded-xl p-2.5 text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-[var(--glass-outline)] tabular-nums">
                <strong>Example:</strong> {card.example}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Official Links */}
      <section className="glass-card p-5 flex flex-col gap-3">
        <h2 className="text-base font-bold">Official Verification &amp; Education Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {OFFICIAL_RESOURCES.map((res) => (
            <a
              key={res.url}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl p-3.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] hover:border-[var(--accent)] transition-colors flex items-start justify-between gap-2"
            >
              <div>
                <div className="text-sm font-semibold">{res.label}</div>
                <div className="text-xs muted mt-0.5">{res.note}</div>
              </div>
              <ExternalLink className="w-4 h-4 shrink-0 muted mt-0.5" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
