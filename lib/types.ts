export type Market = 'US' | 'IN';

export interface WatchlistEntry {
  id: string;
  ticker: string;
  displayName: string;
  market: Market;
  addedAt: string;
}

export const PERIODS = ['1W', '1M', '3M', '1Y', '3Y'] as const;
export type Period = (typeof PERIODS)[number];

export const PERIOD_CALENDAR_DAYS: Record<Period, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '1Y': 365,
  '3Y': 1095,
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
