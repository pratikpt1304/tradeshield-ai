import type {
  BehaviourFlag,
  EmotionTag,
  Receipt,
  UserSettings,
} from '../types/trade';
import { formatInr } from './calc';

export interface BehaviourCheckInput {
  now?: Date;
  proposedLots: number;
  proposedPlannedLossInr: number;
  proposedNotionalInr: number;
  emotion: EmotionTag;
  history: Receipt[];
  settings: UserSettings;
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Deterministic behavioural indicator engine.
 * All flags present factual evidence as indicators, NOT clinical diagnoses.
 */
export function evaluateBehaviourFlags(input: BehaviourCheckInput): BehaviourFlag[] {
  const now = input.now ?? new Date();
  const flags: BehaviourFlag[] = [];
  const sorted = [...input.history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  // 1. User marked trade urgent or FOMO
  if (input.emotion === 'urgent' || input.emotion === 'fomo') {
    flags.push({
      id: 'URGENT_OR_FOMO',
      severity: 'caution',
      title: input.emotion === 'fomo' ? 'Possible FOMO indicator' : 'Urgency indicator',
      evidence: `You marked this check as "${input.emotion.toUpperCase()}".`,
      suggestion: 'Take 2 minutes to verify your rationale and confirm you are not chasing a move.',
    });
  }

  // 2. Size up after a loss
  const lastClosed = sorted.find((r) => r.outcome === 'loss' || r.outcome === 'win' || r.outcome === 'breakeven');
  if (lastClosed && lastClosed.outcome === 'loss' && input.proposedLots > lastClosed.lots) {
    flags.push({
      id: 'SIZE_UP_AFTER_LOSS',
      severity: 'caution',
      title: 'Position size increased after a loss',
      evidence: `Previous completed trade (${lastClosed.instrument}) ended in a loss at ${lastClosed.lots} lot(s); proposed size is ${input.proposedLots} lot(s).`,
      suggestion: 'Increasing size immediately after a loss can amplify drawdowns. Review your written plan before proceeding.',
    });
  }

  // 3. New entry within cooling-off period
  const latestReceipt = sorted[0];
  if (latestReceipt && input.settings.coolingOffMinutes > 0) {
    const elapsedMs = now.getTime() - new Date(latestReceipt.timestamp).getTime();
    const elapsedMin = elapsedMs / 60000;
    if (elapsedMin >= 0 && elapsedMin < input.settings.coolingOffMinutes) {
      const remaining = Math.ceil(input.settings.coolingOffMinutes - elapsedMin);
      flags.push({
        id: 'COOLING_OFF_ACTIVE',
        severity: 'caution',
        title: 'Within cooling-off period',
        evidence: `Last receipt (${latestReceipt.instrument}) was ${Math.floor(elapsedMin)} min ago; your cooling-off rule is ${input.settings.coolingOffMinutes} min (${remaining} min remaining).`,
        suggestion: 'Pause until the cooling-off window finishes to avoid impulsive back-to-back entries.',
      });
    }
  }

  // 4. More trades today than user's limit
  const todaysTrades = sorted.filter((r) => isSameLocalDay(new Date(r.timestamp), now));
  const projectedTradeCount = todaysTrades.length + 1;
  if (input.settings.maxTradesPerDay > 0 && projectedTradeCount > input.settings.maxTradesPerDay) {
    flags.push({
      id: 'TRADE_LIMIT_EXCEEDED',
      severity: 'breach',
      title: 'Daily trade limit exceeded',
      evidence: `You already logged ${todaysTrades.length} check(s) today; this would be #${projectedTradeCount} against your limit of ${input.settings.maxTradesPerDay}.`,
      suggestion: 'Stop logging new setups for today and review your journal instead.',
    });
  }

  // 5. Daily loss limit breached
  const realizedLossToday = todaysTrades.reduce((sum, r) => {
    if (r.realizedPnlInr !== null && r.realizedPnlInr < 0) {
      return sum + Math.abs(r.realizedPnlInr);
    }
    if (r.outcome === 'loss' && r.realizedPnlInr === null) {
      return sum + r.plannedLossInr;
    }
    return sum;
  }, 0);
  const projectedLossToday = realizedLossToday + input.proposedPlannedLossInr;
  if (input.settings.dailyLossLimitInr > 0 && projectedLossToday > input.settings.dailyLossLimitInr) {
    flags.push({
      id: 'DAILY_LOSS_LIMIT_BREACHED',
      severity: 'breach',
      title: 'Daily loss limit breached',
      evidence: `Today's recorded loss (${formatInr(realizedLossToday)}) + proposed planned loss (${formatInr(input.proposedPlannedLossInr)}) = ${formatInr(projectedLossToday)}, above your ${formatInr(input.settings.dailyLossLimitInr)} limit.`,
      suggestion: 'Reduce position size or pause paper trading for the day to respect your limit.',
    });
  }

  // 6. Exposure limit breached
  const openExposure = sorted
    .filter((r) => r.outcome === 'open')
    .reduce((sum, r) => sum + r.notionalInr, 0);
  const projectedExposure = openExposure + input.proposedNotionalInr;
  if (input.settings.maxExposureInr > 0 && projectedExposure > input.settings.maxExposureInr) {
    flags.push({
      id: 'EXPOSURE_LIMIT_BREACHED',
      severity: 'breach',
      title: 'Exposure limit breached',
      evidence: `Open notional (${formatInr(openExposure)}) + proposed notional (${formatInr(input.proposedNotionalInr)}) = ${formatInr(projectedExposure)}, above your ${formatInr(input.settings.maxExposureInr)} limit.`,
      suggestion: 'Consider lowering lot size or closing open paper positions before adding correlated currency risk.',
    });
  }

  return flags;
}
