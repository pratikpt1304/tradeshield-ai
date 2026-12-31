import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  OFFICIAL_RESOURCES,
  PLAYBOOK_CHAPTERS,
  SAFETY_CHECKLIST,
  type PlaybookChapter,
} from '../data/learn';
import {
  FOREX_GLOSSARY,
  GLOSSARY_CATEGORIES,
  type GlossaryCategory,
} from '../data/glossary';

const CATEGORIES: Array<'All' | PlaybookChapter['category']> = [
  'All',
  'Core Mechanics',
  'Risk & Costs',
  'Safety & Regulation',
  'Economic Events',
];

interface LearnScreenProps {
  completedIds: string[];
  checkedItems: number[];
  onCompletedChange: (next: string[]) => void;
  onChecklistChange: (next: number[]) => void;
}

export const LearnScreen: React.FC<LearnScreenProps> = ({
  completedIds,
  checkedItems,
  onCompletedChange,
  onChecklistChange,
}) => {
  const [category, setCategory] = useState<'All' | PlaybookChapter['category']>('All');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<'All' | GlossaryCategory>('All');
  const [showAllGlossary, setShowAllGlossary] = useState(false);

  const activeIndex = activeId ? PLAYBOOK_CHAPTERS.findIndex((c) => c.id === activeId) : -1;
  const activeChapter = activeIndex >= 0 ? PLAYBOOK_CHAPTERS[activeIndex] : null;

  const progressPct = Math.round((completedIds.length / PLAYBOOK_CHAPTERS.length) * 100);

  const toggleCompleted = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((x) => x !== id)
      : [...completedIds, id];
    onCompletedChange(next);
  };

  const handleAnswer = (chapter: PlaybookChapter, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [chapter.id]: optionIdx }));
    if (optionIdx === chapter.quiz.correctIndex && !completedIds.includes(chapter.id)) {
      onCompletedChange([...completedIds, chapter.id]);
    }
  };

  // Focused Apple Books-style Reader View
  if (activeChapter) {
    const isDone = completedIds.includes(activeChapter.id);
    const chosen = answers[activeChapter.id];
    const hasAnswered = chosen !== undefined;
    const isCorrect = hasAnswered && chosen === activeChapter.quiz.correctIndex;
    const prevChapter = activeIndex > 0 ? PLAYBOOK_CHAPTERS[activeIndex - 1] : null;
    const nextChapter =
      activeIndex < PLAYBOOK_CHAPTERS.length - 1 ? PLAYBOOK_CHAPTERS[activeIndex + 1] : null;

    return (
      <div className="flex flex-col gap-5 max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="btn-ghost min-h-[40px] px-3.5 text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Playbook</span>
          </button>

          <button
            type="button"
            onClick={() => toggleCompleted(activeChapter.id)}
            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer transition-all ${
              isDone
                ? 'badge-ok'
                : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isDone ? 'Completed' : 'Mark Completed'}</span>
          </button>
        </div>

        {/* Book Cover Banner */}
        <article className="glass-card overflow-hidden">
          <div
            className="p-6 sm:p-8 text-white relative overflow-hidden"
            style={{ background: activeChapter.gradient }}
          >
            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/85">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm">
                  Chapter {activeChapter.number}
                </span>
                <span>{activeChapter.category}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {activeChapter.readMinutes} min read
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {activeChapter.title}
              </h1>
              <p className="text-sm sm:text-base text-white/90">{activeChapter.subtitle}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-6">
            <p className="text-base sm:text-lg font-medium leading-relaxed">
              {activeChapter.summary}
            </p>

            <div className="space-y-4 text-sm sm:text-[0.96rem] leading-[1.75] muted">
              {activeChapter.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="rounded-2xl p-5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] flex flex-col gap-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Key Takeaways</span>
              </div>
              <ul className="text-sm space-y-2 list-disc list-inside">
                {activeChapter.keyTakeaways.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            {activeChapter.example && (
              <div className="rounded-2xl p-4 border border-[var(--accent)]/25 bg-[var(--accent)]/8 text-sm tabular-nums">
                <strong className="text-[var(--accent)]">Real-world example: </strong>
                <span>{activeChapter.example}</span>
              </div>
            )}

            {/* Quick Interactive Micro-Quiz */}
            <div className="rounded-2xl p-5 border border-[var(--glass-outline)] bg-[var(--glass-bg-strong)] flex flex-col gap-3">
              <div className="text-xs font-bold uppercase tracking-wider muted">
                Quick Check
              </div>
              <h2 className="text-base font-bold leading-snug">{activeChapter.quiz.question}</h2>
              <div className="flex flex-col gap-2">
                {activeChapter.quiz.options.map((opt, idx) => {
                  const selected = chosen === idx;
                  const rightOption = idx === activeChapter.quiz.correctIndex;
                  let style =
                    'bg-[var(--glass-bg)] border-[var(--glass-outline)] hover:border-[var(--accent)]';
                  if (hasAnswered) {
                    if (rightOption) style = 'badge-ok font-semibold';
                    else if (selected) style = 'badge-breach';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(activeChapter, idx)}
                      className={`text-left px-4 py-3 rounded-2xl text-sm border cursor-pointer transition-all ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {hasAnswered && (
                <div
                  className={`rounded-xl p-3 text-xs leading-relaxed ${
                    isCorrect ? 'badge-ok' : 'badge-caution'
                  }`}
                >
                  <strong>{isCorrect ? 'Correct! ' : 'Not quite — '}</strong>
                  {activeChapter.quiz.explanation}
                </div>
              )}
            </div>

            {/* Chapter Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--glass-outline)]">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => setActiveId(prevChapter.id)}
                  className="btn-ghost text-xs sm:text-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Ch {prevChapter.number}</span>
                </button>
              ) : (
                <span />
              )}
              {nextChapter ? (
                <button
                  type="button"
                  onClick={() => setActiveId(nextChapter.id)}
                  className="btn-primary text-xs sm:text-sm"
                >
                  <span>Next: Ch {nextChapter.number}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="btn-primary text-xs sm:text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Finish Playbook</span>
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Playbook Bookshelf View
  const visible =
    category === 'All'
      ? PLAYBOOK_CHAPTERS
      : PLAYBOOK_CHAPTERS.filter((c) => c.category === category);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Risk Playbook</h1>
          <p className="text-xs sm:text-sm muted mt-1">
            Tap any chapter cover for a focused reading view with takeaways and a quick check.
          </p>
        </div>

        <div className="glass-surface rounded-2xl px-4 py-2.5 flex items-center gap-3 min-w-[210px]">
          <BookOpen className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
              <span>Progress</span>
              <span>
                {completedIds.length} / {PLAYBOOK_CHAPTERS.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 mt-1 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Playbook chapters">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] px-4 rounded-full text-xs sm:text-sm font-medium border cursor-pointer transition-all ${
                active
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                  : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] hover:border-[var(--accent)]'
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

      {/* Apple Books–Style Chapter Covers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((ch) => {
          const done = completedIds.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveId(ch.id)}
              className="group glass-card feature-card-3d overflow-hidden text-left flex flex-col cursor-pointer"
            >
              <div
                className="p-5 h-36 flex flex-col justify-between text-white relative overflow-hidden"
                style={{ background: ch.gradient }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/85">
                  <span>Chapter {ch.number}</span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/25 text-white">
                      <CheckCircle2 className="w-3 h-3" /> Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {ch.readMinutes}m
                    </span>
                  )}
                </div>
                <div className="text-lg font-extrabold leading-tight tracking-tight">
                  {ch.title}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    {ch.category}
                  </span>
                  <p className="text-xs muted mt-1 leading-relaxed">{ch.subtitle}</p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
                  <span>{done ? 'Read again' : 'Open chapter'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Pre-Trade Safety Checklist */}
      <section className="glass-card p-5 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold">Pre-Trade Safety Checklist</h2>
          </div>
          <span
            className={`text-xs font-bold tabular-nums px-2.5 py-1 rounded-full ${
              checkedItems.length === SAFETY_CHECKLIST.length ? 'badge-ok' : 'badge-caution'
            }`}
          >
            Readiness: {checkedItems.length} / {SAFETY_CHECKLIST.length}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {SAFETY_CHECKLIST.map((item, idx) => {
            const checked = checkedItems.includes(idx);
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  const next = checkedItems.includes(idx)
                    ? checkedItems.filter((x) => x !== idx)
                    : [...checkedItems, idx];
                  onChecklistChange(next);
                }}
                className={`text-left px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 cursor-pointer transition-all ${
                  checked
                    ? 'badge-ok font-medium'
                    : 'bg-black/[0.02] dark:bg-white/[0.04] border-[var(--glass-outline)] hover:border-[var(--accent)]'
                }`}
                aria-pressed={checked}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${checked ? '' : 'opacity-35'}`}
                />
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Searchable 108-Term Quick Forex Glossary */}
      <section className="glass-card p-5 flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <BookMarked className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold">Quick Forex Glossary</h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-[var(--glass-outline)] tabular-nums">
              {FOREX_GLOSSARY.length} terms
            </span>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 z-10" />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search 108 terms..."
              className="glass-input text-xs min-h-[38px]"
              style={{ paddingLeft: '2.4rem' }}
              aria-label="Search glossary"
            />
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Glossary categories">
          {GLOSSARY_CATEGORIES.map((gc) => {
            const active = glossaryCat === gc;
            return (
              <button
                key={gc}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGlossaryCat(gc)}
                className={`min-h-[32px] px-3 rounded-full text-[11px] font-medium border cursor-pointer transition-all ${
                  active
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] hover:border-[var(--accent)]'
                }`}
              >
                {gc}
              </button>
            );
          })}
        </div>

        {(() => {
          const q = glossaryQuery.trim().toLowerCase();
          const filtered = FOREX_GLOSSARY.filter((g) => {
            const matchCat = glossaryCat === 'All' || g.category === glossaryCat;
            const matchQuery =
              !q ||
              g.term.toLowerCase().includes(q) ||
              g.definition.toLowerCase().includes(q) ||
              g.category.toLowerCase().includes(q);
            return matchCat && matchQuery;
          });
          const isSearching = Boolean(q) || glossaryCat !== 'All' || showAllGlossary;
          const visibleTerms = isSearching ? filtered : filtered.slice(0, 18);

          return (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {visibleTerms.map((g) => (
                  <div
                    key={g.term}
                    className="rounded-2xl p-3.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-[var(--accent)] leading-snug">{g.term}</div>
                      <span className="text-[10px] muted shrink-0">{g.category}</span>
                    </div>
                    <p className="text-xs muted mt-1 leading-relaxed">{g.definition}</p>
                  </div>
                ))}
              </div>
              {filtered.length === 0 && (
                <div className="text-xs muted text-center py-4">
                  No glossary terms match “{glossaryQuery}”.
                </div>
              )}
              {!q && glossaryCat === 'All' && filtered.length > 18 && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAllGlossary((v) => !v)}
                    className="btn-ghost text-xs px-5"
                  >
                    {showAllGlossary
                      ? 'Show fewer terms'
                      : `Show all ${filtered.length} terms`}
                  </button>
                </div>
              )}
            </>
          );
        })()}
      </section>

      {/* Official Reference Library (18 Verified Official Sources) */}
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Official Reference Library</h2>
            <p className="text-xs muted mt-0.5">
              Verified regulatory, exchange, benchmark, and educational portals (no broker or promo links).
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-[var(--glass-outline)] tabular-nums">
            {OFFICIAL_RESOURCES.length} sources
          </span>
        </div>

        {(['RBI & FEMA', 'SEBI & NISM', 'Exchanges & Benchmarks', 'Global & Education'] as const).map(
          (group) => {
            const items = OFFICIAL_RESOURCES.filter((r) => r.group === group);
            return (
              <div key={group} className="flex flex-col gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] px-1">
                  {group}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {items.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-2xl p-3.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] hover:border-[var(--accent)] transition-colors flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-snug">{res.label}</div>
                        <div className="text-xs muted mt-1 leading-relaxed">{res.note}</div>
                      </div>
                      <ExternalLink className="w-4 h-4 shrink-0 muted mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            );
          },
        )}
      </section>
    </div>
  );
};
