import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Check,
  ChevronDown,
  FileCheck2,
  Info,
  Minus,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_DEMO_TRADE,
  INSTRUMENT_LIST,
  INSTRUMENTS,
} from '../config/instruments';
import type {
  Direction,
  EmotionTag,
  InstrumentCode,
  Receipt,
  UserSettings,
} from '../types/trade';
import { calculateMaxSafeLots, calculateTradeRisk, formatInr, formatPrice } from '../lib/calc';
import { evaluateBehaviourFlags } from '../lib/behaviour';
import { generateRiskExplanation } from '../lib/ai';
import { FlagList } from '../components/FlagList';
import { PriceRiskChart } from '../components/PriceRiskChart';
import { RingMeter } from '../components/RingMeter';
import { AiStatusBar } from '../components/AiStatusBar';

interface CheckScreenProps {
  history: Receipt[];
  settings: UserSettings;
  initialInstrument: InstrumentCode;
  initialLots: number;
  isDemoMode: boolean;
  onInstrumentOrLotsChange: (instrument: InstrumentCode, lots: number) => void;
  onSaveReceipt: (receipt: Receipt) => Promise<void>;
}

const EMOTIONS: Array<{ id: EmotionTag; label: string }> = [
  { id: 'calm', label: 'Calm' },
  { id: 'confident', label: 'Confident' },
  { id: 'anxious', label: 'Anxious' },
  { id: 'urgent', label: 'Urgent' },
  { id: 'fomo', label: 'FOMO' },
];

const LOT_PRESETS = [1, 2, 5];

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export const CheckScreen: React.FC<CheckScreenProps> = ({
  history,
  settings,
  initialInstrument,
  initialLots,
  isDemoMode,
  onInstrumentOrLotsChange,
  onSaveReceipt,
}) => {
  const startSpec = INSTRUMENTS[initialInstrument] ?? INSTRUMENTS['USD/INR'];
  const [instrument, setInstrument] = useState<InstrumentCode>(startSpec.code);
  const [direction, setDirection] = useState<Direction>('BUY');

  // Normal mode starts completely blank — zero fake pre-filled numbers!
  // Only Judge Demo mode starts pre-filled so reviewers can test instantly.
  const [entryStr, setEntryStr] = useState<string>(
    isDemoMode ? formatPrice(DEFAULT_DEMO_TRADE.entry, startSpec.priceDecimals) : '',
  );
  const [stopStr, setStopStr] = useState<string>(
    isDemoMode ? formatPrice(DEFAULT_DEMO_TRADE.stop, startSpec.priceDecimals) : '',
  );
  const [targetStr, setTargetStr] = useState<string>(
    isDemoMode ? formatPrice(DEFAULT_DEMO_TRADE.target, startSpec.priceDecimals) : '',
  );
  const [lotsStr, setLotsStr] = useState<string>(
    isDemoMode ? String(DEFAULT_DEMO_TRADE.lots) : initialLots > 0 ? String(initialLots) : '',
  );
  const [costsStr, setCostsStr] = useState<string>(
    isDemoMode ? String(DEFAULT_DEMO_TRADE.costsInr) : '',
  );
  const [emotion, setEmotion] = useState<EmotionTag>(isDemoMode ? DEFAULT_DEMO_TRADE.emotion : 'calm');
  const [rationale, setRationale] = useState<string>(isDemoMode ? DEFAULT_DEMO_TRADE.rationale : '');
  const [acknowledged, setAcknowledged] = useState<boolean>(isDemoMode);
  const [saving, setSaving] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiMeta, setAiMeta] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [riskBudgetStr, setRiskBudgetStr] = useState<string>('');

  const spec = INSTRUMENTS[instrument];

  const parseNum = (s: string): number | null => {
    const trimmed = s.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  const tradeInput = useMemo(
    () => ({
      instrument,
      direction,
      entry: parseNum(entryStr),
      stop: parseNum(stopStr),
      target: parseNum(targetStr),
      lots: parseNum(lotsStr),
      costsInr: parseNum(costsStr),
      fxRateToInr: spec.sampleFxToInr,
      emotion,
      rationale,
    }),
    [instrument, direction, entryStr, stopStr, targetStr, lotsStr, costsStr, spec.sampleFxToInr, emotion, rationale],
  );

  const calc = useMemo(() => calculateTradeRisk(tradeInput), [tradeInput]);

  const reverseSize = useMemo(() => {
    const budget = parseNum(riskBudgetStr);
    const lotsVal = parseNum(lotsStr);
    const costsVal = parseNum(costsStr);
    const costPerLotInr =
      costsVal !== null && lotsVal !== null && lotsVal > 0 ? costsVal / lotsVal : spec.defaultCostInrPerLot;
    return calculateMaxSafeLots({
      instrument,
      entry: parseNum(entryStr),
      stop: parseNum(stopStr),
      riskBudgetInr: budget,
      costPerLotInr,
      fxRateToInr: spec.sampleFxToInr,
    });
  }, [riskBudgetStr, lotsStr, costsStr, instrument, entryStr, stopStr, spec.defaultCostInrPerLot, spec.sampleFxToInr]);

  const flags = useMemo(() => {
    if (!calc.ok || tradeInput.lots === null) return [];
    return evaluateBehaviourFlags({
      proposedLots: tradeInput.lots,
      proposedPlannedLossInr: calc.plannedLossInr,
      proposedNotionalInr: calc.notionalInr,
      emotion,
      history,
      settings,
    });
  }, [calc, tradeInput.lots, emotion, history, settings]);

  // Daily limit usage meters
  const limitUsage = useMemo(() => {
    const now = new Date();
    const realizedLossToday = history
      .filter((r) => isSameLocalDay(new Date(r.timestamp), now))
      .reduce((sum, r) => {
        if (r.realizedPnlInr !== null && r.realizedPnlInr < 0) return sum + Math.abs(r.realizedPnlInr);
        if (r.outcome === 'loss' && r.realizedPnlInr === null) return sum + r.plannedLossInr;
        return sum;
      }, 0);
    const openExposure = history
      .filter((r) => r.outcome === 'open')
      .reduce((sum, r) => sum + r.notionalInr, 0);
    const projectedLoss = realizedLossToday + (calc.ok ? calc.plannedLossInr : 0);
    const projectedExposure = openExposure + (calc.ok ? calc.notionalInr : 0);
    return {
      projectedLoss,
      lossPct: settings.dailyLossLimitInr > 0 ? Math.min(100, (projectedLoss / settings.dailyLossLimitInr) * 100) : 0,
      lossBreach: settings.dailyLossLimitInr > 0 && projectedLoss > settings.dailyLossLimitInr,
      projectedExposure,
      exposurePct: settings.maxExposureInr > 0 ? Math.min(100, (projectedExposure / settings.maxExposureInr) * 100) : 0,
      exposureBreach: settings.maxExposureInr > 0 && projectedExposure > settings.maxExposureInr,
    };
  }, [history, calc, settings.dailyLossLimitInr, settings.maxExposureInr]);

  const handleInstrumentChange = (nextCode: InstrumentCode) => {
    const lotsVal = parseNum(lotsStr) ?? 1;
    setInstrument(nextCode);
    setAiText(null);
    setAiMeta(null);
    onInstrumentOrLotsChange(nextCode, lotsVal > 0 ? lotsVal : 1);
  };

  const handleDirectionChange = (nextDir: Direction) => {
    if (nextDir === direction) return;
    setDirection(nextDir);
    setAiText(null);
    setAiMeta(null);
  };

  const handleLotsChange = (val: string) => {
    setLotsStr(val);
    const n = parseNum(val);
    if (n !== null && n > 0) {
      onInstrumentOrLotsChange(instrument, n);
    }
  };

  const stepLots = (delta: number) => {
    const current = parseNum(lotsStr) ?? 0;
    const next = Math.max(1, Math.round((current + delta) * 100) / 100);
    handleLotsChange(String(next));
  };

  const handleDemoTrade = () => {
    const demo = DEFAULT_DEMO_TRADE;
    const demoSpec = INSTRUMENTS[demo.instrument];
    setInstrument(demo.instrument);
    setDirection(demo.direction);
    setEntryStr(formatPrice(demo.entry, demoSpec.priceDecimals));
    setStopStr(formatPrice(demo.stop, demoSpec.priceDecimals));
    setTargetStr(formatPrice(demo.target, demoSpec.priceDecimals));
    setLotsStr(String(demo.lots));
    setCostsStr(String(demo.costsInr));
    setEmotion(demo.emotion);
    setRationale(demo.rationale);
    setAcknowledged(true);
    setAiText(null);
    setAiMeta(null);
    setSavedNotice(null);
    onInstrumentOrLotsChange(demo.instrument, demo.lots);
  };

  const handleExplain = async () => {
    if (!calc.ok) return;
    setAiLoading(true);
    try {
      const res = await generateRiskExplanation(tradeInput, spec, calc, flags, settings.aiEnabled);
      setAiText(res.text);
      setAiMeta(res.note ?? (res.source === 'ai' ? 'Generated via Firebase AI Logic (Gemini)' : 'Built-in deterministic summary'));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async () => {
    if (!calc.ok || tradeInput.entry === null || tradeInput.stop === null || tradeInput.target === null || tradeInput.lots === null) {
      return;
    }
    setSaving(true);
    try {
      const receipt: Receipt = {
        id: `rcp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        instrument,
        direction,
        entry: tradeInput.entry,
        stop: tradeInput.stop,
        target: tradeInput.target,
        lots: tradeInput.lots,
        costsInr: calc.costsInr,
        fxRateToInr: calc.fxRateToInr,
        dataStatus: isDemoMode ? 'simulated' : 'sample',
        rationale: rationale.trim() || 'No written rationale entered.',
        assumptions: calc.assumptions,
        plannedLossInr: calc.plannedLossInr,
        plannedRewardInr: calc.plannedRewardInr,
        notionalInr: calc.notionalInr,
        riskReward: calc.riskReward,
        warnings: flags,
        acknowledged,
        emotion,
        outcome: 'open',
        realizedPnlInr: null,
        planFollowed: null,
        source: isDemoMode ? 'demo' : 'check',
      };
      await onSaveReceipt(receipt);
      setJustSaved(true);
      setSavedNotice(`Saved receipt for ${direction} ${instrument}.`);
      setTimeout(() => setJustSaved(false), 2200);
      setTimeout(() => setSavedNotice(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  // Risk:Reward visual bar proportions
  const rrBar = useMemo(() => {
    if (!calc.ok) return { riskPct: 50, rewardPct: 50 };
    const total = calc.entryStopDistance + calc.targetEntryDistance;
    if (total <= 0) return { riskPct: 50, rewardPct: 50 };
    const riskPct = Math.max(12, Math.min(88, (calc.entryStopDistance / total) * 100));
    return { riskPct, rewardPct: 100 - riskPct };
  }, [calc]);

  return (
    <div className="flex flex-col gap-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Risk &amp; Behaviour Check</h1>
          <p className="text-xs sm:text-sm muted mt-1 flex items-center gap-1.5 flex-wrap">
            {isDemoMode ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide badge-caution">
                  <span className="micro-beacon text-[#D97706] dark:text-[#FCD34D]" aria-hidden="true" />
                  <span>Judge Demo</span>
                </span>
                <span>Temporary preview session — does not affect real accounts.</span>
              </>
            ) : (
              <span>Enter your own prices, stop-loss, target, and lots to calculate exact INR risk.</span>
            )}
          </p>
        </div>
        {isDemoMode && (
          <button type="button" onClick={handleDemoTrade} className="btn-ghost self-start sm:self-auto">
            <Zap className="w-4 h-4 text-[var(--accent)]" />
            Refill demo values
          </button>
        )}
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Trade Setup Form */}
        <section className="glass-card p-4 sm:p-5 lg:col-span-7 flex flex-col gap-4" aria-label="Trade setup inputs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Instrument (paper simulation)</span>
              <div className="relative">
                <select
                  className="glass-input cursor-pointer"
                  style={{
                    paddingRight: '2.5rem',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                    appearance: 'none',
                  }}
                  value={instrument}
                  onChange={(e) => handleInstrumentChange(e.target.value as InstrumentCode)}
                  aria-label="Instrument"
                >
                  {INSTRUMENT_LIST.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} — {item.category === 'inr-pair' ? 'INR pair' : 'Cross'}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
              <span className="text-[11px] muted font-normal">{spec.note}</span>
            </label>

            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Direction</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDirectionChange('BUY')}
                  className={`min-h-[44px] rounded-full font-semibold text-sm flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                    direction === 'BUY'
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-[0_6px_18px_rgba(10,108,255,0.35)]'
                      : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                  aria-pressed={direction === 'BUY'}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => handleDirectionChange('SELL')}
                  className={`min-h-[44px] rounded-full font-semibold text-sm flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                    direction === 'SELL'
                      ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-[0_6px_18px_rgba(220,38,38,0.35)]'
                      : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] text-[var(--text)] hover:border-[#DC2626]'
                  }`}
                  aria-pressed={direction === 'SELL'}
                >
                  <ArrowDownRight className="w-4 h-4" />
                  SELL
                </button>
              </div>
              <span className="text-[11px] muted font-normal">
                Tick: {spec.tickSize} · Hours: {spec.tradingHoursIst}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              <span>Entry ({spec.quote})</span>
              <input
                type="number"
                step={spec.tickSize}
                value={entryStr}
                onChange={(e) => setEntryStr(e.target.value)}
                placeholder="Enter price"
                className="glass-input tabular-nums"
                inputMode="decimal"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              <span>Stop-loss ({spec.quote})</span>
              <input
                type="number"
                step={spec.tickSize}
                value={stopStr}
                onChange={(e) => setStopStr(e.target.value)}
                placeholder="Enter stop"
                className="glass-input tabular-nums"
                inputMode="decimal"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium col-span-2 sm:col-span-1">
              <span>Target ({spec.quote})</span>
              <input
                type="number"
                step={spec.tickSize}
                value={targetStr}
                onChange={(e) => setTargetStr(e.target.value)}
                placeholder="Enter target"
                className="glass-input tabular-nums"
                inputMode="decimal"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <div className="flex items-center justify-between gap-2">
                <span>Lots</span>
                <div className="flex items-center gap-1">
                  {LOT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleLotsChange(String(preset))}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        parseNum(lotsStr) === preset
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'border-[var(--glass-outline)] muted hover:border-[var(--accent)]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepLots(-1)}
                  className="min-w-[44px] min-h-[44px] rounded-full border border-[var(--glass-outline)] bg-[var(--glass-bg-strong)] flex items-center justify-center cursor-pointer hover:border-[var(--accent)]"
                  aria-label="Decrease lots"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min="0.01"
                  step="1"
                  value={lotsStr}
                  onChange={(e) => handleLotsChange(e.target.value)}
                  placeholder="e.g. 1"
                  className="glass-input tabular-nums text-center"
                  inputMode="decimal"
                  aria-label="Lots"
                />
                <button
                  type="button"
                  onClick={() => stepLots(1)}
                  className="min-w-[44px] min-h-[44px] rounded-full border border-[var(--glass-outline)] bg-[var(--glass-bg-strong)] flex items-center justify-center cursor-pointer hover:border-[var(--accent)]"
                  aria-label="Increase lots"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Est. costs (₹, optional)</span>
              <input
                type="number"
                min="0"
                step="5"
                value={costsStr}
                onChange={(e) => setCostsStr(e.target.value)}
                placeholder="0"
                className="glass-input tabular-nums"
                inputMode="decimal"
              />
            </label>
          </div>

          {/* Emotion pills */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">How are you feeling about this check?</span>
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((e) => {
                const active = emotion === e.id;
                const isRisky = e.id === 'urgent' || e.id === 'fomo';
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setEmotion(e.id)}
                    className={`min-h-[40px] px-4 rounded-full text-sm font-medium border cursor-pointer transition-all ${
                      active
                        ? isRisky
                          ? 'badge-caution font-semibold shadow-sm'
                          : 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-[0_4px_14px_rgba(10,108,255,0.3)]'
                        : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)] text-[var(--text)] hover:border-[var(--accent)]'
                    }`}
                    aria-pressed={active}
                  >
                    {e.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-sm font-medium">
            <span>Written rationale (why this setup?)</span>
            <textarea
              rows={2}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Write your exit plan and reasoning before saving a receipt."
              className="glass-input resize-none"
              maxLength={600}
            />
          </label>

          {/* Interactive Reverse Position Size Calculator */}
          <div className="rounded-2xl p-3.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
              <Calculator className="w-3.5 h-3.5" />
              <span>Reverse Position Sizer (Risk → Safe Lots)</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <input
                type="number"
                min="0"
                step="50"
                value={riskBudgetStr}
                onChange={(e) => setRiskBudgetStr(e.target.value)}
                placeholder="Max loss budget (₹) e.g. 500"
                className="glass-input tabular-nums text-sm flex-1"
                inputMode="decimal"
                aria-label="Maximum risk budget in INR"
              />
              {reverseSize && (
                <button
                  type="button"
                  disabled={reverseSize.safeLots <= 0}
                  onClick={() => handleLotsChange(String(reverseSize.safeLots))}
                  className="btn-primary min-h-[42px] px-4 text-xs whitespace-nowrap shrink-0"
                >
                  Apply {reverseSize.safeLots} lot{reverseSize.safeLots === 1 ? '' : 's'}
                </button>
              )}
            </div>
            {reverseSize ? (
              <div className="text-[11px] muted tabular-nums">
                Loss/lot: <strong>{formatInr(reverseSize.lossPerLotInr)}</strong> → Safe max:{' '}
                <strong className={reverseSize.safeLots > 0 ? 'text-[#15803D] dark:text-[#86EFAC]' : 'text-[#B91C1C] dark:text-[#FCA5A5]'}>
                  {reverseSize.safeLots} lot{reverseSize.safeLots === 1 ? '' : 's'}
                </strong>{' '}
                (Math.floor · est. {formatInr(reverseSize.projectedLossInr)})
              </div>
            ) : (
              <div className="text-[11px] muted">
                Enter entry, stop-loss, and a rupee risk budget to calculate safe whole lots automatically.
              </div>
            )}
          </div>
        </section>

        {/* Right: Compact Live Results & Sticky Save Receipt CTA */}
        <section
          className="glass-card p-4 sm:p-5 lg:col-span-5 lg:sticky lg:top-4 flex flex-col gap-3.5"
          aria-label="Live calculation results"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <svg width="26" height="16" viewBox="0 0 28 16" fill="none" className="shrink-0 text-[var(--accent)]" aria-hidden="true">
                <path
                  d="M1 8H7L9.5 3L13 13L16 6L18 10L20.5 8H27"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="micro-ecg-path"
                />
              </svg>
              <h2 className="text-base sm:text-lg font-bold leading-tight">Live Risk Summary</h2>
            </div>
            <span className="text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full border border-[var(--glass-outline)] muted shrink-0">
              Deterministic
            </span>
          </div>

          {!calc.ok ? (
            <div
              key={calc.error.code}
              className="micro-shake rounded-2xl p-4 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] flex items-start gap-2.5 text-sm"
              role="status"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 muted" />
              <div>
                <div className="font-semibold">Insufficient data</div>
                <div className="text-xs muted mt-1">{calc.error.message}</div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
                  <div className="text-[11px] muted">Planned Loss</div>
                  <div
                    key={calc.plannedLossInr}
                    className="micro-num-roll text-xl font-bold tabular-nums mt-0.5 text-[#B91C1C] dark:text-[#FCA5A5]"
                  >
                    {formatInr(calc.plannedLossInr)}
                  </div>
                  <div className="text-[10px] muted">incl. {formatInr(calc.costsInr)} costs</div>
                </div>
                <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
                  <div className="text-[11px] muted">Potential Reward</div>
                  <div
                    key={calc.plannedRewardInr}
                    className="micro-num-roll text-xl font-bold tabular-nums mt-0.5 text-[#15803D] dark:text-[#86EFAC]"
                  >
                    {formatInr(calc.plannedRewardInr)}
                  </div>
                  <div className="text-[10px] muted">after costs</div>
                </div>
                <div className="rounded-2xl p-2.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
                  <div className="text-[11px] muted">Reward : Risk</div>
                  <div className="text-base font-bold tabular-nums">{calc.riskReward.toFixed(2)} : 1</div>
                </div>
                <div className="rounded-2xl p-2.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
                  <div className="text-[11px] muted">Notional Exposure</div>
                  <div className="text-base font-bold tabular-nums">{formatInr(calc.notionalInr)}</div>
                </div>
              </div>

              {/* Visual Risk : Reward Gauge */}
              <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span className="text-[#B91C1C] dark:text-[#FCA5A5]">Stop</span>
                  <span className="muted tabular-nums">Entry {tradeInput.entry}</span>
                  <span className="text-[#15803D] dark:text-[#86EFAC]">Target</span>
                </div>
                <div className="relative h-2.5 w-full rounded-full overflow-hidden flex bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#DC2626] to-[#F87171] transition-all duration-200"
                    style={{ width: `${rrBar.riskPct}%` }}
                  />
                  <div
                    className="h-full bg-gradient-to-r from-[#4ADE80] to-[#16A34A] transition-all duration-200"
                    style={{ width: `${rrBar.rewardPct}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                    style={{ left: `${rrBar.riskPct}%` }}
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Animated Circular Ring Meters (#14 Ring Meter) */}
              <div className="grid grid-cols-2 gap-2.5">
                <RingMeter
                  label="Daily loss used"
                  percent={limitUsage.lossPct}
                  breach={limitUsage.lossBreach}
                />
                <RingMeter
                  label="Exposure used"
                  percent={limitUsage.exposurePct}
                  breach={limitUsage.exposureBreach}
                />
              </div>

              {/* Sticky Primary Save Receipt CTA — always visible above the fold */}
              <div className="flex flex-col gap-2 pt-1">
                <label className="flex items-start gap-2 text-[11px] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[var(--accent)] shrink-0"
                  />
                  <span className="muted">
                    Paper-trading check for education only, not financial advice or a real order.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!calc.ok || saving || !acknowledged}
                  className={`btn-primary w-full ${justSaved ? 'micro-pop' : ''}`}
                >
                  {justSaved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Saved to Journal!</span>
                    </>
                  ) : (
                    <>
                      <FileCheck2 className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save receipt'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className={flags.length > 0 ? 'micro-pop' : ''}>
                <FlagList flags={flags} />
              </div>

              <button
                type="button"
                onClick={handleExplain}
                disabled={aiLoading}
                className="btn-ghost w-full text-xs"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                {aiLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span>Thinking</span>
                    <span className="typing-dots inline-flex items-center gap-1" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  </span>
                ) : settings.aiEnabled ? (
                  'Explain this risk summary'
                ) : (
                  'Show built-in summary (AI off)'
                )}
              </button>
              {aiLoading && <AiStatusBar />}

              {aiText && !aiLoading && (
                <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.03] dark:bg-white/[0.05] text-xs leading-relaxed micro-pop">
                  <div className="font-semibold text-[10px] uppercase tracking-wide muted mb-1">
                    {aiMeta}
                  </div>
                  <p>{aiText}</p>
                </div>
              )}

              {/* Compact expandable slippage & margin details */}
              <details className="rounded-2xl px-3 py-2 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04] text-[11px] muted">
                <summary className="cursor-pointer flex items-center gap-1.5 font-medium select-none">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>Margin, spread &amp; slippage notes</span>
                </summary>
                <div className="mt-2 space-y-1 tabular-nums">
                  <div>Est. margin (illustrative): {formatInr(calc.estimatedMarginInr)} · Spread impact: {formatInr(calc.spreadImpactInr)}</div>
                  <div>{calc.slippageDisclaimer}</div>
                </div>
              </details>
            </>
          )}
        </section>
      </div>

      {/* Interactive Simulated / Historical Trading Chart with Live Entry/Stop/Target Lines */}
      <PriceRiskChart
        spec={spec}
        entry={tradeInput.entry}
        stop={tradeInput.stop}
        target={tradeInput.target}
      />

      {/* Floating Save Success Toast (#41 Toast) */}
      {savedNotice && (
        <div
          className="micro-toast rounded-full px-4 py-2.5 bg-[#0F172A] text-white text-xs font-semibold shadow-2xl border border-white/15 inline-flex items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <span className="w-5 h-5 rounded-full bg-[#16A34A] inline-flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8.5L6.5 12L13 4.5"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="micro-check-draw"
              />
            </svg>
          </span>
          <span>{savedNotice}</span>
        </div>
      )}
    </div>
  );
};
