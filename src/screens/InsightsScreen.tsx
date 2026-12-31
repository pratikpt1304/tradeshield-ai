import React, { useMemo } from 'react';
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
import { AlertTriangle, TrendingDown } from 'lucide-react';
import type { Receipt } from '../types/trade';
import { formatInr, round2 } from '../lib/calc';

interface InsightsScreenProps {
  receipts: Receipt[];
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({ receipts }) => {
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

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Insights</h1>
        <p className="text-xs sm:text-sm muted mt-1">
          Simulated paper-trade exposure, behaviour indicators, and historical drawdown. Not performance promises.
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
          <div className="text-xl font-bold tabular-nums mt-1 text-[#DC2626] dark:text-[#FCA5A5]">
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
