import React, { useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Upload } from 'lucide-react';
import type { InstrumentConfig } from '../types/trade';

interface PricePoint {
  time: string;
  price: number;
}

interface PriceRiskChartProps {
  spec: InstrumentConfig;
  entry: number | null;
  stop: number | null;
  target: number | null;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h) + 17;
}

function generateSimulatedSeries(spec: InstrumentConfig, anchorPrice: number): PricePoint[] {
  const rand = seededRandom(hashCode(spec.code));
  const points: PricePoint[] = [];
  const count = 36;
  const stepVol =
    spec.code === 'EUR/USD' || spec.code === 'GBP/USD'
      ? 0.0014
      : spec.code === 'USD/JPY'
        ? 0.16
        : 0.065;

  let price = anchorPrice - stepVol * 1.4;
  for (let i = 0; i < count; i++) {
    const hour = 9 + Math.floor((i * 10) / 60);
    const min = (i * 10) % 60;
    const label = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    const drift = (anchorPrice - price) * 0.08;
    price += (rand() - 0.48) * stepVol + drift;
    const rounded = Number(price.toFixed(spec.priceDecimals));
    points.push({ time: label, price: rounded });
  }
  // Ensure last simulated bar finishes right near anchor for clean visual context
  points[points.length - 1] = {
    time: points[points.length - 1].time,
    price: Number(anchorPrice.toFixed(spec.priceDecimals)),
  };
  return points;
}

function parsePriceCsv(text: string): PricePoint[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const out: PricePoint[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < 2) continue;
    const price = Number(cols[1]);
    if (!Number.isFinite(price) || price <= 0) continue;
    out.push({ time: cols[0].slice(0, 12), price });
  }
  return out;
}

export const PriceRiskChart: React.FC<PriceRiskChartProps> = ({
  spec,
  entry,
  stop,
  target,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [csvSeries, setCsvSeries] = useState<{ code: string; data: PricePoint[] } | null>(null);

  const activeCsv = csvSeries && csvSeries.code === spec.code ? csvSeries.data : null;
  const isHistorical = Boolean(activeCsv && activeCsv.length >= 2);
  const anchor = entry && entry > 0 ? entry : spec.samplePrice;

  const data = useMemo(() => {
    if (activeCsv && activeCsv.length >= 2) return activeCsv;
    return generateSimulatedSeries(spec, anchor);
  }, [activeCsv, spec, anchor]);

  const domain = useMemo<[number, number]>(() => {
    const vals = data.map((d) => d.price);
    if (entry && entry > 0) vals.push(entry);
    if (stop && stop > 0) vals.push(stop);
    if (target && target > 0) vals.push(target);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max((max - min) * 0.14, spec.tickSize * 12);
    return [Number((min - pad).toFixed(spec.priceDecimals)), Number((max + pad).toFixed(spec.priceDecimals))];
  }, [data, entry, stop, target, spec.tickSize, spec.priceDecimals]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const parsed = parsePriceCsv(text);
    if (parsed.length >= 2) {
      setCsvSeries({ code: spec.code, data: parsed });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <section className="glass-card p-4 sm:p-5 flex flex-col gap-3" aria-label="Interactive learning price chart">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-[var(--accent)] shrink-0" />
          <h2 className="text-sm sm:text-base font-bold truncate">
            {spec.code} Price &amp; Levels Chart
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full badge-caution shrink-0">
            {isHistorical ? 'Historical CSV' : 'Simulated'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isHistorical && (
            <button
              type="button"
              onClick={() => setCsvSeries(null)}
              className="text-xs font-medium muted hover:text-[var(--text)] cursor-pointer"
            >
              Reset
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
            aria-label="Upload historical price CSV"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-ghost min-h-[34px] px-3 py-1 text-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <div className="h-52 sm:h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`price-grad-${spec.code.replace('/', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0A6CFF" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#0A6CFF" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
            <XAxis dataKey="time" tick={{ fontSize: 10 }} minTickGap={24} />
            <YAxis
              domain={domain}
              tick={{ fontSize: 10 }}
              width={62}
              tickFormatter={(v: number) => v.toFixed(spec.priceDecimals)}
            />
            <Tooltip
              formatter={(v: number) => [v.toFixed(spec.priceDecimals), isHistorical ? 'Historical' : 'Simulated']}
              contentStyle={{
                borderRadius: '12px',
                fontSize: '12px',
                border: '1px solid rgba(148,163,184,0.35)',
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke="#0A6CFF"
              strokeWidth={2}
              fill={`url(#price-grad-${spec.code.replace('/', '')})`}
              isAnimationActive={false}
            />
            {entry !== null && entry > 0 && (
              <ReferenceLine
                y={entry}
                stroke="#0A6CFF"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Entry ${entry.toFixed(spec.priceDecimals)}`,
                  position: 'insideTopRight',
                  fill: '#0A6CFF',
                  fontSize: 10,
                }}
              />
            )}
            {stop !== null && stop > 0 && (
              <ReferenceLine
                y={stop}
                stroke="#DC2626"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Stop ${stop.toFixed(spec.priceDecimals)}`,
                  position: 'insideBottomRight',
                  fill: '#DC2626',
                  fontSize: 10,
                }}
              />
            )}
            {target !== null && target > 0 && (
              <ReferenceLine
                y={target}
                stroke="#16A34A"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Target ${target.toFixed(spec.priceDecimals)}`,
                  position: 'insideTopLeft',
                  fill: '#16A34A',
                  fontSize: 10,
                }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#0A6CFF] inline-block" /> Entry
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#DC2626] inline-block" /> Stop-loss
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-[#16A34A] inline-block" /> Target
          </span>
        </div>
        <span>
          {isHistorical
            ? 'User-uploaded historical series · Education only'
            : 'Simulated learning chart — not live market prices'}
        </span>
      </div>
    </section>
  );
};
