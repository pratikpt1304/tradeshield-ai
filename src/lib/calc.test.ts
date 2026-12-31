import { describe, expect, it } from 'vitest';
import { evaluateBehaviourFlags } from './behaviour';
import { calculateMaxSafeLots, calculateTradeRisk } from './calc';
import { parseJournalCsv, SAMPLE_CSV_TEMPLATE } from './csv';
import type { Receipt, UserSettings } from '../types/trade';

const defaultSettings: UserSettings = {
  theme: 'system',
  dailyLossLimitInr: 2000,
  maxExposureInr: 500000,
  maxTradesPerDay: 3,
  coolingOffMinutes: 30,
  aiEnabled: true,
  updatedAt: '2026-12-31T00:00:00.000Z',
};

describe('calculateTradeRisk', () => {
  it('calculates USD/INR BUY correctly', () => {
    const res = calculateTradeRisk({
      instrument: 'USD/INR',
      direction: 'BUY',
      entry: 86.25,
      stop: 86.0,
      target: 86.75,
      lots: 2,
      costsInr: 90,
      fxRateToInr: 1,
      emotion: 'calm',
      rationale: 'test',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // units = 2 * 1000 = 2000
    expect(res.units).toBe(2000);
    // planned loss = 0.25 * 2000 * 1 + 90 = 590
    expect(res.plannedLossInr).toBe(590);
    // reward = 0.50 * 2000 * 1 - 90 = 910
    expect(res.plannedRewardInr).toBe(910);
    // R:R = 910 / 590 = 1.54
    expect(res.riskReward).toBeCloseTo(1.54, 2);
    // notional = 86.25 * 2000 * 1 = 172500
    expect(res.notionalInr).toBe(172500);
    expect(res.slippageDisclaimer).toMatch(/slippage/i);
  });

  it('adjusts JPY/INR for quote unit of 100 JPY', () => {
    const res = calculateTradeRisk({
      instrument: 'JPY/INR',
      direction: 'BUY',
      entry: 56.5,
      stop: 56.0,
      target: 57.5,
      lots: 1,
      costsInr: 50,
      fxRateToInr: 1,
      emotion: 'calm',
      rationale: 'jpy test',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // 1 lot = 100,000 JPY, quoted per 100 JPY => 1,000 effective units
    expect(res.rawBaseUnits).toBe(100000);
    expect(res.units).toBe(1000);
    expect(res.plannedLossInr).toBe(550);
    expect(res.plannedRewardInr).toBe(950);
    expect(res.notionalInr).toBe(56500);
  });

  it('converts cross-currency pair (EUR/USD) to INR using FX rate', () => {
    const res = calculateTradeRisk({
      instrument: 'EUR/USD',
      direction: 'SELL',
      entry: 1.08,
      stop: 1.09,
      target: 1.06,
      lots: 1,
      costsInr: 65,
      fxRateToInr: 86,
      emotion: 'calm',
      rationale: 'cross',
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    // distance 0.01 * 1000 * 86 + 65 = 860 + 65 = 925
    expect(res.plannedLossInr).toBe(925);
    // reward 0.02 * 1000 * 86 - 65 = 1720 - 65 = 1655
    expect(res.plannedRewardInr).toBe(1655);
  });

  it('rejects stop on the wrong side of entry for BUY', () => {
    const res = calculateTradeRisk({
      instrument: 'USD/INR',
      direction: 'BUY',
      entry: 86.25,
      stop: 86.5,
      target: 87.0,
      lots: 1,
      costsInr: 45,
      fxRateToInr: 1,
      emotion: 'calm',
      rationale: '',
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('STOP_WRONG_SIDE');
  });

  it('rejects target on the wrong side of entry for SELL', () => {
    const res = calculateTradeRisk({
      instrument: 'EUR/INR',
      direction: 'SELL',
      entry: 92.8,
      stop: 93.2,
      target: 93.0,
      lots: 1,
      costsInr: 55,
      fxRateToInr: 1,
      emotion: 'calm',
      rationale: '',
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('TARGET_WRONG_SIDE');
  });

  it('returns Insufficient data when required inputs are missing', () => {
    const res = calculateTradeRisk({
      instrument: 'USD/INR',
      direction: 'BUY',
      entry: null,
      stop: 86.0,
      target: 86.75,
      lots: 1,
      costsInr: null,
      fxRateToInr: null,
      emotion: 'calm',
      rationale: '',
    });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('INSUFFICIENT_DATA');
    expect(res.error.message).toMatch(/Insufficient data/i);
  });
});

describe('evaluateBehaviourFlags', () => {
  const now = new Date('2026-12-31T10:00:00.000Z');
  const makeReceipt = (overrides: Partial<Receipt>): Receipt => ({
    id: 'r1',
    timestamp: '2026-12-31T09:50:00.000Z',
    instrument: 'USD/INR',
    direction: 'BUY',
    entry: 86.25,
    stop: 86.0,
    target: 86.75,
    lots: 1,
    costsInr: 45,
    fxRateToInr: 1,
    dataStatus: 'sample',
    rationale: 'test',
    assumptions: [],
    plannedLossInr: 295,
    plannedRewardInr: 455,
    notionalInr: 86250,
    riskReward: 1.54,
    warnings: [],
    acknowledged: true,
    emotion: 'calm',
    outcome: 'loss',
    realizedPnlInr: -500,
    planFollowed: false,
    source: 'check',
    ...overrides,
  });

  it('triggers size-up, cooling-off, and FOMO flags with evidence', () => {
    const flags = evaluateBehaviourFlags({
      now,
      proposedLots: 3,
      proposedPlannedLossInr: 800,
      proposedNotionalInr: 250000,
      emotion: 'fomo',
      history: [makeReceipt({ lots: 1, outcome: 'loss' })],
      settings: defaultSettings,
    });
    const ids = flags.map((f) => f.id);
    expect(ids).toContain('URGENT_OR_FOMO');
    expect(ids).toContain('SIZE_UP_AFTER_LOSS');
    expect(ids).toContain('COOLING_OFF_ACTIVE');
  });

  it('triggers trade limit, daily loss limit, and exposure limit breaches', () => {
    const history = [
      makeReceipt({ id: 'r1', timestamp: '2026-12-31T06:00:00.000Z', outcome: 'loss', realizedPnlInr: -1200 }),
      makeReceipt({ id: 'r2', timestamp: '2026-12-31T07:00:00.000Z', outcome: 'open', realizedPnlInr: null, notionalInr: 300000 }),
      makeReceipt({ id: 'r3', timestamp: '2026-12-31T08:00:00.000Z', outcome: 'open', realizedPnlInr: null, notionalInr: 150000 }),
    ];
    const flags = evaluateBehaviourFlags({
      now,
      proposedLots: 2,
      proposedPlannedLossInr: 1000,
      proposedNotionalInr: 100000,
      emotion: 'calm',
      history,
      settings: defaultSettings,
    });
    const ids = flags.map((f) => f.id);
    expect(ids).toContain('TRADE_LIMIT_EXCEEDED');
    expect(ids).toContain('DAILY_LOSS_LIMIT_BREACHED');
    expect(ids).toContain('EXPOSURE_LIMIT_BREACHED');
  });
});

describe('parseJournalCsv', () => {
  it('parses the sample CSV template cleanly', () => {
    const res = parseJournalCsv(SAMPLE_CSV_TEMPLATE);
    expect(res.imported).toHaveLength(3);
    expect(res.skipped).toBe(0);
    expect(res.imported[0].instrument).toBe('USD/INR');
    expect(res.imported[2].instrument).toBe('JPY/INR');
    expect(res.imported[2].dataStatus).toBe('historical');
  });
});

describe('calculateMaxSafeLots', () => {
  it('computes safe whole lot count using Math.floor within risk budget', () => {
    const res = calculateMaxSafeLots({
      instrument: 'USD/INR',
      entry: 86.25,
      stop: 86.0,
      riskBudgetInr: 1000,
      costPerLotInr: 45,
      fxRateToInr: 1,
    });
    expect(res).not.toBeNull();
    if (!res) return;
    // loss per lot = 0.25 * 1000 + 45 = 295 => floor(1000 / 295) = 3 lots
    expect(res.lossPerLotInr).toBe(295);
    expect(res.safeLots).toBe(3);
    expect(res.projectedLossInr).toBe(885);
  });

  it('returns 0 safe lots when budget is smaller than 1 lot risk', () => {
    const res = calculateMaxSafeLots({
      instrument: 'USD/INR',
      entry: 86.25,
      stop: 85.75,
      riskBudgetInr: 200,
      costPerLotInr: 45,
      fxRateToInr: 1,
    });
    expect(res?.safeLots).toBe(0);
  });

  it('returns null when required inputs are missing', () => {
    expect(
      calculateMaxSafeLots({
        instrument: 'USD/INR',
        entry: null,
        stop: 86.0,
        riskBudgetInr: 500,
        costPerLotInr: 45,
        fxRateToInr: 1,
      }),
    ).toBeNull();
  });
});
