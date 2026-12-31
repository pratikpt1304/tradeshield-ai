import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, FlaskConical, TrendingDown } from 'lucide-react';
import type { Receipt } from '../types/trade';
import { formatInr, round2 } from '../lib/calc';

interface InsightsScreenProps {
  receipts: Receipt[];
  dailyLossLimitInr: number;
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  receipts,
  dailyLossLimitInr,
}) => {
  // What-If Gap / Losing-Streak Simulator state (pure paper simulation)
  const [simStreak, setSimStreak] = useState(3);
  const [simStopDist, setSimStopDist] = useState(0.25);
  const [simSlippage, setSimSlippage] = useState(0.25);
  const [simLots, setSimLots] = useState(2);
  const [simCostPerLot, setSimCostPerLot] = useState(45);

  const analytics = useMemo(() => {
    const exposureByPair = new Map<string, number>();
    const flagCounts = new Map<string, { title: string; count: number; severity: string }>();

    const chronological = [...receipts].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );

    let equity = 0;
    let peak = 0;
    const drawdownData: Array<{ label: string; equity: number; drawdown: number }> = [];

    for (const r of chronological) {
      if (r.outcome === 'open') {
        exposureByPair.set(r.instrument, round2((exposureByPair.get(r.instrument) ?? 0) + r.notionalInr));
      }

      for (const w of r.warnings) {
        const existing = flagCounts.get(w.id);
        if (existing) {
          existing.count += 1;
        } else {
          flagCounts.set(w.id, { title: w.title, count: 1, severity: w.severity });
        }
      }

      if (r.realizedPnlInr !== null && r.outcome !== 'open' && r.outcome !== 'skipped') {
        equity = round2(equity + r.realizedPnlInr);
        if (equity > peak) peak = equity;
        const drawdown = round2(equity - peak);
        drawdownData.push({
          label: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          equity,
          drawdown,
        });
      }
    }

    const exposureData = Array.from(exposureByPair.entries()).map(([pair, notional]) => ({
      pair,
      notional,
    }));

    const totalOpenExposure = exposureData.reduce((s, d) => s + d.notional, 0);
    const totalClosed = receipts.filter((r) => r.outcome === 'win' || r.outcome === 'loss' || r.outcome === 'breakeven');
    const wins = totalClosed.filter((r) => r.outcome === 'win').length;
    const maxDrawdown = drawdownData.reduce((min, d) => Math.min(min, d.drawdown), 0);

    return {
      exposureData,
      flagSummary: Array.from(flagCounts.values()).sort((a, b) => b.count - a.count),
      drawdownData,
      totalOpenExposure,
      totalClosedCount: totalClosed.length,
      winCount: wins,
      maxDrawdown,
      totalFlags: receipts.reduce((s, r) => s + r.warnings.length, 0),
    };
  }, [receipts]);

  // USD/INR basis (1 lot = 1,000 units)
  const simulation = useMemo(() => {
    const units = simLots * 1000;
    const plannedPerTrade = round2(simStopDist * units + simLots * simCostPerLot);
    const slippagePerTrade = round2(simSlippage * units);
    const totalPerTrade = round2(plannedPerTrade + slippagePerTrade);
    const points = Array.from({ length: simStreak }, (_, i) => ({
      trade: `Loss #${i + 1}`,
      plannedCum: round2(plannedPerTrade * (i + 1)),
      slippageCum: round2(slippagePerTrade * (i + 1)),
      totalCum: round2(totalPerTrade * (i + 1)),
    }));
    const cumulativeTotal = round2(totalPerTrade * simStreak);
    const exceedsDailyLimit = dailyLossLimitInr > 0 && cumulativeTotal > dailyLossLimitInr;
    return { plannedPerTrade, slippagePerTrade, totalPerTrade, points, cumulativeTotal, exceedsDailyLimit };
  }, [simStreak, simStopDist, simSlippage, simLots, simCostPerLot, dailyLossLimitInr]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Insights</h1>
        <p className="text-xs sm:text-sm muted mt-1">
          Simulated paper-trade exposure, behaviour indicators, historical drawdown, and stress scenarios.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-card p-4">
          <div className="text-xs muted">Open Notional Exposure</div>
          <div className="text-xl font-bold tabular-nums mt-1">{formatInr(analytics.totalOpenExposure)}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs muted">Saved Checks</div>
          <div className="text-xl font-bold tabular-nums mt-1">{receipts.length}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs muted">Behaviour Indicators</div>
          <div className="text-xl font-bold tabular-nums mt-1">{analytics.totalFlags}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs muted">Max Paper Drawdown</div>
          <div className="text-xl font-bold tabular-nums mt-1 text-[#B91C1C] dark:text-[#FCA5A5]">
            {formatInr(analytics.maxDrawdown)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Exposure by Currency Pair */}
        <section className="glass-card p-4 sm:p-5 flex flex-col gap-3">
          <h2 className="text-base font-bold">Open Exposure by Pair (INR)</h2>
          {analytics.exposureData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm muted text-center px-4">
              No open paper positions yet. Save a check on the Check screen to see currency exposure.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.exposureData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="pair" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} width={68} />
                  <Tooltip formatter={(val: number) => [formatInr(val), 'Notional']} />
                  <Bar dataKey="notional" fill="#0A6CFF" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Drawdown Chart */}
        <section className="glass-card p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-base font-bold">Paper Drawdown History (INR)</h2>
          </div>
          {analytics.drawdownData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm muted text-center px-4">
              Mark saved receipts as Win, Loss, or Breakeven in Journal (or import your own CSV) to plot drawdown.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.drawdownData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={68} />
                  <Tooltip formatter={(val: number) => formatInr(val)} />
                  <Line type="monotone" dataKey="drawdown" name="Drawdown" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="equity" name="Cumulative P&L" stroke="#0A6CFF" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* What-If Gap / Losing-Streak Simulator */}
      <section className="glass-card p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-bold">What-If Gap &amp; Losing-Streak Simulator</h2>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full badge-caution">
              Simulated
            </span>
          </div>
          <span className="text-xs muted">USD/INR basis (1 lot = 1,000 units)</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-medium">
          <label className="flex flex-col gap-1">
            <span>Losing streak: {simStreak}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={simStreak}
              onChange={(e) => setSimStreak(Number(e.target.value))}
              className="accent-[var(--accent)]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Lots: {simLots}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={simLots}
              onChange={(e) => setSimLots(Number(e.target.value))}
              className="accent-[var(--accent)]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Stop dist. (₹)</span>
            <input
              type="number"
              min={0.05}
              step={0.05}
              value={simStopDist}
              onChange={(e) => setSimStopDist(Math.max(0.01, Number(e.target.value) || 0.25))}
              className="glass-input tabular-nums min-h-[38px] text-xs"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Extra gap/slip (₹)</span>
            <input
              type="number"
              min={0}
              step={0.05}
              value={simSlippage}
              onChange={(e) => setSimSlippage(Math.max(0, Number(e.target.value) || 0))}
              className="glass-input tabular-nums min-h-[38px] text-xs"
            />
          </label>
          <label className="flex flex-col gap-1 col-span-2 lg:col-span-1">
            <span>Cost/lot (₹)</span>
            <input
              type="number"
              min={0}
              step={5}
              value={simCostPerLot}
              onChange={(e) => setSimCostPerLot(Math.max(0, Number(e.target.value) || 0))}
              className="glass-input tabular-nums min-h-[38px] text-xs"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={simulation.points}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="trade" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={64} />
                <Tooltip formatter={(val: number) => formatInr(val)} />
                <Bar dataKey="plannedCum" name="Planned loss" stackId="a" fill="#0A6CFF" />
                <Bar dataKey="slippageCum" name="Extra gap/slippage" stackId="a" fill="#DC2626" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-2.5 text-sm">
            <div className="rounded-2xl p-3.5 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
              <div className="text-xs muted">Cumulative Loss ({simStreak} losses)</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#B91C1C] dark:text-[#FCA5A5] mt-0.5">
                {formatInr(simulation.cumulativeTotal)}
              </div>
              <div className="text-[11px] muted mt-1 tabular-nums">
                Planned {formatInr(simulation.plannedPerTrade)} + Slippage {formatInr(simulation.slippagePerTrade)} per trade
              </div>
            </div>
            <div
              className={`rounded-2xl p-3 text-xs font-medium ${
                simulation.exceedsDailyLimit ? 'badge-breach' : 'badge-ok'
              }`}
            >
              {simulation.exceedsDailyLimit
                ? `Breaches your ${formatInr(dailyLossLimitInr)} daily loss limit by ${formatInr(simulation.cumulativeTotal - dailyLossLimitInr)}.`
                : `Stays within your ${formatInr(dailyLossLimitInr)} daily loss limit.`}
            </div>
          </div>
        </div>
      </section>

      {/* Behaviour Flag Summary */}
      <section className="glass-card p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#D97706]" />
          <h2 className="text-base font-bold">Behaviour Flags Triggered</h2>
        </div>
        <p className="text-xs muted">
          These are rule-based indicators from your own journal history and limits — not diagnoses.
        </p>
        {analytics.flagSummary.length === 0 ? (
          <div className="text-sm muted py-4">
            No behaviour flags recorded yet. That can mean calm discipline or limited journal history.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analytics.flagSummary.map((item) => (
              <div
                key={item.title}
                className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
                  item.severity === 'breach' ? 'badge-breach' : 'badge-caution'
                }`}
              >
                <span className="text-sm font-medium">{item.title}</span>
                <span className="text-lg font-bold tabular-nums">{item.count}×</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
