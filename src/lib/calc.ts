import { INSTRUMENTS } from '../config/instruments';
import type { CalcResult, TradeInput } from '../types/trade';

export const SLIPPAGE_DISCLAIMER =
  'Slippage, market gaps, spread widening, financing, and exchange-rate changes can make your actual loss larger than the planned stop-loss estimate.';

/**
 * Deterministic risk and exposure calculator.
 * Formulas follow docs/SPEC.md strictly:
 * - units = lots × (contractSize / quoteUnit)
 * - planned loss = |entry - stop| × units × FX rate to INR + costs
 * - reward = |target - entry| × units × FX rate to INR - costs
 * - risk:reward = reward / planned loss
 * - notional = entry × units × FX rate to INR
 */
export function calculateTradeRisk(input: TradeInput): CalcResult {
  const spec = INSTRUMENTS[input.instrument];
  if (!spec) {
    return {
      ok: false,
      error: {
        code: 'INSUFFICIENT_DATA',
        message: 'Insufficient data: unknown instrument selected.',
      },
    };
  }

  const { entry, stop, target, lots, direction } = input;
  const fxRateToInr =
    input.fxRateToInr !== null && Number.isFinite(input.fxRateToInr) && input.fxRateToInr > 0
      ? input.fxRateToInr
      : spec.sampleFxToInr;

  if (
    entry === null ||
    stop === null ||
    target === null ||
    lots === null ||
    !Number.isFinite(entry) ||
    !Number.isFinite(stop) ||
    !Number.isFinite(target) ||
    !Number.isFinite(lots)
  ) {
    return {
      ok: false,
      error: {
        code: 'INSUFFICIENT_DATA',
        message: 'Insufficient data: enter valid entry, stop, target, and lot size.',
      },
    };
  }

  if (entry <= 0 || stop <= 0 || target <= 0) {
    return {
      ok: false,
      error: {
        code: 'INVALID_PRICE',
        message: 'Insufficient data: entry, stop, and target prices must be greater than zero.',
      },
    };
  }

  if (lots <= 0) {
    return {
      ok: false,
      error: {
        code: 'INVALID_LOTS',
        message: 'Insufficient data: lot size must be greater than zero.',
      },
    };
  }

  if (direction === 'BUY') {
    if (stop >= entry) {
      return {
        ok: false,
        error: {
          code: 'STOP_WRONG_SIDE',
          message: 'For a BUY trade, the stop-loss must be strictly below the entry price.',
        },
      };
    }
    if (target <= entry) {
      return {
        ok: false,
        error: {
          code: 'TARGET_WRONG_SIDE',
          message: 'For a BUY trade, the target price must be strictly above the entry price.',
        },
      };
    }
  } else {
    if (stop <= entry) {
      return {
        ok: false,
        error: {
          code: 'STOP_WRONG_SIDE',
          message: 'For a SELL trade, the stop-loss must be strictly above the entry price.',
        },
      };
    }
    if (target >= entry) {
      return {
        ok: false,
        error: {
          code: 'TARGET_WRONG_SIDE',
          message: 'For a SELL trade, the target price must be strictly below the entry price.',
        },
      };
    }
  }

  const costsInr =
    input.costsInr !== null && Number.isFinite(input.costsInr) && input.costsInr >= 0
      ? input.costsInr
      : round2(spec.defaultCostInrPerLot * lots);

  const units = lots * (spec.contractSize / spec.quoteUnit);
  const rawBaseUnits = lots * spec.contractSize;
  const entryStopDistance = Math.abs(entry - stop);
  const targetEntryDistance = Math.abs(target - entry);

  const plannedLossInr = entryStopDistance * units * fxRateToInr + costsInr;
  const plannedRewardInr = targetEntryDistance * units * fxRateToInr - costsInr;
  const notionalInr = entry * units * fxRateToInr;
  const spreadImpactInr = spec.sampleSpread * units * fxRateToInr;
  const estimatedMarginInr = notionalInr * (spec.category === 'inr-pair' ? 0.03 : 0.04);

  if (plannedLossInr <= 0) {
    return {
      ok: false,
      error: {
        code: 'ZERO_RISK',
        message: 'Insufficient data: planned loss must be greater than zero.',
      },
    };
  }

  const riskReward = plannedRewardInr / plannedLossInr;

  const assumptions = [
    `Contract size: ${spec.contractSize.toLocaleString('en-IN')} ${spec.base}/lot, quoted per ${spec.quoteUnit} ${spec.base}.`,
    `Effective units: ${lots} × (${spec.contractSize.toLocaleString('en-IN')} ÷ ${spec.quoteUnit}) = ${units.toLocaleString('en-IN')}.`,
    `FX rate to INR (${spec.quote}→INR): ${fxRateToInr.toFixed(spec.quote === 'JPY' ? 4 : 2)} (${spec.dataStatus}).`,
    `Estimated round-trip costs: ₹${round2(costsInr).toLocaleString('en-IN')} (simulated).`,
    `Illustrative margin (~${spec.category === 'inr-pair' ? '3%' : '4%'}) is NOT maximum possible loss.`,
  ];

  return {
    ok: true,
    units,
    rawBaseUnits,
    quoteUnit: spec.quoteUnit,
    fxRateToInr,
    costsInr: round2(costsInr),
    entryStopDistance,
    targetEntryDistance,
    plannedLossInr: round2(plannedLossInr),
    plannedRewardInr: round2(plannedRewardInr),
    riskReward: round2(riskReward),
    notionalInr: round2(notionalInr),
    estimatedMarginInr: round2(estimatedMarginInr),
    spreadImpactInr: round2(spreadImpactInr),
    slippageDisclaimer: SLIPPAGE_DISCLAIMER,
    assumptions,
  };
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatInr(value: number, showSign = false): string {
  const abs = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-₹${abs}`;
  if (showSign && value > 0) return `+₹${abs}`;
  return `₹${abs}`;
}

export function formatPrice(value: number, decimals: number): string {
  return value.toFixed(decimals);
}

export interface ReverseSizeInput {
  instrument: TradeInput['instrument'];
  entry: number | null;
  stop: number | null;
  riskBudgetInr: number | null;
  costPerLotInr: number | null;
  fxRateToInr: number | null;
}

export interface ReverseSizeResult {
  safeLots: number;
  lossPerLotInr: number;
  projectedLossInr: number;
  effectiveUnitsPerLot: number;
}

/**
 * Reverse position size calculator:
 * Computes maximum safe whole lot count using Math.floor so planned loss
 * (including estimated per-lot costs) stays within the user's risk budget.
 */
export function calculateMaxSafeLots(input: ReverseSizeInput): ReverseSizeResult | null {
  const spec = INSTRUMENTS[input.instrument];
  if (!spec) return null;
  const { entry, stop, riskBudgetInr } = input;
  if (
    entry === null ||
    stop === null ||
    riskBudgetInr === null ||
    !Number.isFinite(entry) ||
    !Number.isFinite(stop) ||
    !Number.isFinite(riskBudgetInr) ||
    entry <= 0 ||
    stop <= 0 ||
    riskBudgetInr <= 0
  ) {
    return null;
  }

  const dist = Math.abs(entry - stop);
  if (dist <= 0) return null;

  const fx =
    input.fxRateToInr !== null && Number.isFinite(input.fxRateToInr) && input.fxRateToInr > 0
      ? input.fxRateToInr
      : spec.sampleFxToInr;
  const costPerLot =
    input.costPerLotInr !== null && Number.isFinite(input.costPerLotInr) && input.costPerLotInr >= 0
      ? input.costPerLotInr
      : spec.defaultCostInrPerLot;

  const effectiveUnitsPerLot = spec.contractSize / spec.quoteUnit;
  const lossPerLotInr = round2(dist * effectiveUnitsPerLot * fx + costPerLot);
  if (lossPerLotInr <= 0) return null;

  const safeLots = Math.floor(riskBudgetInr / lossPerLotInr);
  return {
    safeLots,
    lossPerLotInr,
    projectedLossInr: round2(safeLots * lossPerLotInr),
    effectiveUnitsPerLot,
  };
}
