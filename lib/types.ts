export type Market = 'US' | 'IN';

export interface WatchlistEntry {
  id: string;
  ticker: string;
  displayName: string;
  market: Market;
  addedAt: string;
}

export const PERIODS = ['1W', '1M', '3M', '6M', '1Y', '3Y'] as const;
export type Period = (typeof PERIODS)[number];

export const PERIOD_CALENDAR_DAYS: Record<Period, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '6M': 180,
  '1Y': 365,
  '3Y': 1095,
};

// Periods that contribute to the composite score (3Y is display-only)
export const SCORE_PERIODS: readonly Period[] = ['1W', '1M', '3M', '6M', '1Y'] as const;

// Weights per Jegadeesh & Titman (1993) and George & Hwang (2004)
// 1Y is strongest (52-week high effect), 1W is noise
export const SCORE_WEIGHTS: Record<string, number> = {
  '1W': 0.05,
  '1M': 0.15,
  '3M': 0.20,
  '6M': 0.25,
  '1Y': 0.35,
};

export interface StockPriceData {
  ticker: string;
  timestamps: number[];
  closes: number[];
  currentPrice: number;
  error?: string;
}

export interface DrawdownResult {
  id: string;
  ticker: string;
  displayName: string;
  market: Market;
  drawdown: number;           // ((current - periodHigh) / periodHigh) * 100
  currentPrice: number;
  periodHigh: number;
  priceAtPeriodStart: number;
  periodStartDrawdown: number; // ((periodStartPrice - periodHigh) / periodHigh) * 100
  pointToPointReturn: number;  // ((current - periodStartPrice) / periodStartPrice) * 100
  hasLimitedHistory: boolean;
  error?: string;
}

export interface MarketStats {
  count: number;
  avgDrawdown: number;
  biggestDip: number;
  nearHighCount: number;
}

export interface DipMatrixRow {
  id: string;
  ticker: string;
  displayName: string;
  market: Market;
  currentPrice: number;
  // drawdown % per period — undefined means data unavailable for that period
  drawdowns: Partial<Record<Period, number>>;
  compositeScore: number;
  dataError?: string;   // top-level fetch error
  hasLimitedHistory: boolean;
}
