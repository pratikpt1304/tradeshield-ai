export type InstrumentCode =
  | 'USD/INR'
  | 'EUR/INR'
  | 'GBP/INR'
  | 'JPY/INR'
  | 'EUR/USD'
  | 'GBP/USD'
  | 'USD/JPY';

export type Direction = 'BUY' | 'SELL';

export type DataStatus = 'sample' | 'historical' | 'simulated';

export type EmotionTag = 'calm' | 'confident' | 'anxious' | 'urgent' | 'fomo';

export type TradeOutcome = 'open' | 'win' | 'loss' | 'breakeven' | 'skipped';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface InstrumentConfig {
  code: InstrumentCode;
  base: string;
  quote: string;
  displayName: string;
  category: 'inr-pair' | 'cross-currency';
  contractSize: number; // units of base currency per lot (e.g. 1000 USD, or 100000 JPY)
  quoteUnit: number; // price is quoted per N units of base currency (100 for JPY/INR, 1 otherwise)
  tickSize: number;
  priceDecimals: number;
  samplePrice: number;
  sampleSpread: number;
  sampleFxToInr: number; // converts 1 unit of quote currency to INR
  defaultCostInrPerLot: number; // simulated round-trip brokerage + statutory + spread estimate
  dataStatus: DataStatus;
  sourceName: string;
  sourceUrl: string;
  verifiedDate: string;
  tradingHoursIst: string;
  note: string;
}

export interface TradeInput {
  instrument: InstrumentCode;
  direction: Direction;
  entry: number | null;
  stop: number | null;
  target: number | null;
  lots: number | null;
  costsInr: number | null;
  fxRateToInr: number | null; // optional override; defaults to sampleFxToInr
  emotion: EmotionTag;
  rationale: string;
}

export interface CalcError {
  code:
    | 'INSUFFICIENT_DATA'
    | 'INVALID_LOTS'
    | 'INVALID_PRICE'
    | 'STOP_WRONG_SIDE'
    | 'TARGET_WRONG_SIDE'
    | 'ZERO_RISK';
  message: string;
}

export interface CalcSuccess {
  ok: true;
  units: number; // effective pricing units = lots * (contractSize / quoteUnit)
  rawBaseUnits: number; // lots * contractSize
  quoteUnit: number;
  fxRateToInr: number;
  costsInr: number;
  entryStopDistance: number;
  targetEntryDistance: number;
  plannedLossInr: number;
  plannedRewardInr: number;
  riskReward: number;
  notionalInr: number;
  estimatedMarginInr: number; // illustrative ~3% margin for INR pairs / ~4% for cross pairs
  spreadImpactInr: number;
  slippageDisclaimer: string;
  assumptions: string[];
}

export interface CalcFailure {
  ok: false;
  error: CalcError;
}

export type CalcResult = CalcSuccess | CalcFailure;

export type BehaviourFlagId =
  | 'SIZE_UP_AFTER_LOSS'
  | 'TRADE_LIMIT_EXCEEDED'
  | 'COOLING_OFF_ACTIVE'
  | 'DAILY_LOSS_LIMIT_BREACHED'
  | 'EXPOSURE_LIMIT_BREACHED'
  | 'URGENT_OR_FOMO';

export type FlagSeverity = 'caution' | 'breach';

export interface BehaviourFlag {
  id: BehaviourFlagId;
  severity: FlagSeverity;
  title: string;
  evidence: string;
  suggestion: string;
}

export interface UserSettings {
  theme: ThemeMode;
  dailyLossLimitInr: number;
  maxExposureInr: number;
  maxTradesPerDay: number;
  coolingOffMinutes: number;
  aiEnabled: boolean;
  updatedAt: string;
}

export interface Receipt {
  id: string;
  timestamp: string; // ISO string
  instrument: InstrumentCode;
  direction: Direction;
  entry: number;
  stop: number;
  target: number;
  lots: number;
  costsInr: number;
  fxRateToInr: number;
  dataStatus: DataStatus;
  rationale: string;
  assumptions: string[];
  plannedLossInr: number;
  plannedRewardInr: number;
  notionalInr: number;
  riskReward: number;
  warnings: BehaviourFlag[];
  acknowledged: boolean;
  emotion: EmotionTag;
  outcome: TradeOutcome;
  realizedPnlInr: number | null;
  planFollowed: boolean | null;
  source: 'check' | 'csv' | 'demo';
}

export interface UserProfileMeta {
  lastInstrument: InstrumentCode;
  lastLots: number;
  completedChapters?: string[];
  checklistItems?: number[];
  updatedAt: string;
}

export type AppRoute = 'check' | 'journal' | 'insights' | 'learn' | 'settings';
