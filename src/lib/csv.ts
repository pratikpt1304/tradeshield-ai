import { INSTRUMENTS } from '../config/instruments';
import type {
  Direction,
  EmotionTag,
  InstrumentCode,
  Receipt,
  TradeOutcome,
} from '../types/trade';
import { calculateTradeRisk } from './calc';

export interface CsvImportResult {
  imported: Receipt[];
  skipped: number;
  errors: string[];
}

const VALID_INSTRUMENTS = new Set<string>(Object.keys(INSTRUMENTS));
const VALID_EMOTIONS = new Set<EmotionTag>(['calm', 'confident', 'anxious', 'urgent', 'fomo']);
const VALID_OUTCOMES = new Set<TradeOutcome>(['open', 'win', 'loss', 'breakeven', 'skipped']);

export function parseJournalCsv(csvText: string): CsvImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      imported: [],
      skipped: 0,
      errors: ['CSV must include a header row and at least one trade row.'],
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idx = (name: string) => headers.indexOf(name);

  const imported: Receipt[] = [];
  const errors: string[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const get = (name: string) => {
      const k = idx(name);
      return k >= 0 ? (cols[k] ?? '').trim() : '';
    };

    const rawInst = get('instrument').toUpperCase();
    if (!VALID_INSTRUMENTS.has(rawInst)) {
      skipped++;
      errors.push(`Row ${i + 1}: unsupported instrument "${rawInst || '(empty)'}".`);
      continue;
    }
    const instrument = rawInst as InstrumentCode;

    const rawDir = get('direction').toUpperCase();
    if (rawDir !== 'BUY' && rawDir !== 'SELL') {
      skipped++;
      errors.push(`Row ${i + 1}: direction must be BUY or SELL.`);
      continue;
    }
    const direction = rawDir as Direction;

    const entry = Number(get('entry'));
    const stop = Number(get('stop'));
    const target = Number(get('target'));
    const lots = Number(get('lots'));
    const rawCosts = get('costsinr') || get('costs');
    const costsInr = rawCosts === '' ? null : Number(rawCosts);

    const calc = calculateTradeRisk({
      instrument,
      direction,
      entry: Number.isFinite(entry) ? entry : null,
      stop: Number.isFinite(stop) ? stop : null,
      target: Number.isFinite(target) ? target : null,
      lots: Number.isFinite(lots) ? lots : null,
      costsInr: costsInr !== null && Number.isFinite(costsInr) ? costsInr : null,
      fxRateToInr: null,
      emotion: 'calm',
      rationale: '',
    });

    if (!calc.ok) {
      skipped++;
      errors.push(`Row ${i + 1}: ${calc.error.message}`);
      continue;
    }

    const rawEmotion = get('emotion').toLowerCase() as EmotionTag;
    const emotion: EmotionTag = VALID_EMOTIONS.has(rawEmotion) ? rawEmotion : 'calm';

    const rawOutcome = get('outcome').toLowerCase() as TradeOutcome;
    const outcome: TradeOutcome = VALID_OUTCOMES.has(rawOutcome) ? rawOutcome : 'open';

    const rawPnl = get('realizedpnlinr') || get('pnl');
    const parsedPnl = rawPnl === '' ? null : Number(rawPnl);
    const realizedPnlInr = parsedPnl !== null && Number.isFinite(parsedPnl) ? parsedPnl : null;

    const rawTs = get('timestamp') || get('date');
    const parsedDate = rawTs ? new Date(rawTs) : new Date();
    const timestamp = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    imported.push({
      id: `csv-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp,
      instrument,
      direction,
      entry,
      stop,
      target,
      lots,
      costsInr: calc.costsInr,
      fxRateToInr: calc.fxRateToInr,
      dataStatus: 'historical',
      rationale: get('rationale') || 'Imported from CSV journal.',
      assumptions: calc.assumptions,
      plannedLossInr: calc.plannedLossInr,
      plannedRewardInr: calc.plannedRewardInr,
      notionalInr: calc.notionalInr,
      riskReward: calc.riskReward,
      warnings: [],
      acknowledged: true,
      emotion,
      outcome,
      realizedPnlInr,
      planFollowed: null,
      source: 'csv',
    });
  }

  return { imported, skipped, errors };
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export const SAMPLE_CSV_TEMPLATE = `timestamp,instrument,direction,entry,stop,target,lots,costsInr,emotion,outcome,realizedPnlInr,rationale
2026-12-28T09:30:00Z,USD/INR,BUY,86.10,85.85,86.60,1,45,calm,win,455,Sample breakout setup
2026-12-29T11:15:00Z,EUR/INR,SELL,92.90,93.20,92.30,1,55,anxious,loss,-355,Stopped out before reversal
2026-12-30T14:00:00Z,JPY/INR,BUY,56.20,55.90,56.80,1,50,calm,open,,Watching BOJ commentary`;
