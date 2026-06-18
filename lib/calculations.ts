import {
  Period,
  PERIODS,
  PERIOD_CALENDAR_DAYS,
  SCORE_PERIODS,
  SCORE_WEIGHTS,
  DrawdownResult,
  DipMatrixRow,
  WatchlistEntry,
  StockPriceData,
  MarketStats,
} from './types';

export function calculateDrawdown(
  entry: WatchlistEntry,
  priceData: StockPriceData,
  period: Period
): DrawdownResult {
  const { id, ticker, displayName, market } = entry;

  const empty = (error: string): DrawdownResult => ({
    id, ticker, displayName, market,
    drawdown: 0, currentPrice: 0, periodHigh: 0,
    priceAtPeriodStart: 0, periodStartDrawdown: 0, pointToPointReturn: 0,
    hasLimitedHistory: false, error,
  });

  if (priceData.error) return empty(priceData.error);

  const { timestamps, closes, currentPrice } = priceData;
  if (!timestamps.length || !closes.length) return empty('No price data');

  // Yahoo Finance timestamps are Unix seconds
  const lookbackSec = PERIOD_CALENDAR_DAYS[period] * 24 * 60 * 60;
  const cutoff = Math.floor(Date.now() / 1000) - lookbackSec;

  const periodIndices = timestamps
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t >= cutoff);

  const hasLimitedHistory = periodIndices.length === 0;

  const relevantCloses =
    periodIndices.length > 0
      ? periodIndices.map(({ i }) => closes[i]).filter((v) => v > 0)
      : closes.filter((v) => v > 0);

  if (relevantCloses.length === 0) return empty('No valid prices for period');

  // Max-high drawdown
  const periodHigh = Math.max(...relevantCloses, currentPrice);
  const drawdown = ((currentPrice - periodHigh) / periodHigh) * 100;

  // Point-to-point: price at start of period (oldest close in window)
  const priceAtPeriodStart = relevantCloses[0];
  const periodStartDrawdown = ((priceAtPeriodStart - periodHigh) / periodHigh) * 100;
  const pointToPointReturn = ((currentPrice - priceAtPeriodStart) / priceAtPeriodStart) * 100;

  return {
    id, ticker, displayName, market,
    drawdown, currentPrice, periodHigh,
    priceAtPeriodStart, periodStartDrawdown, pointToPointReturn,
    hasLimitedHistory,
  };
}

export function calculateMarketStats(results: DrawdownResult[]): MarketStats {
  const valid = results.filter((r) => !r.error);
  if (valid.length === 0) {
    return { count: results.length, avgDrawdown: 0, biggestDip: 0, nearHighCount: 0 };
  }

  const drawdowns = valid.map((r) => r.drawdown);
  const avgDrawdown = drawdowns.reduce((a, b) => a + b, 0) / drawdowns.length;
  const biggestDip = Math.min(...drawdowns);
  const nearHighCount = valid.filter((r) => r.drawdown >= -2).length;

  return { count: results.length, avgDrawdown, biggestDip, nearHighCount };
}

// Compute drawdown % for a single period from raw price data.
// Returns undefined if data is insufficient.
function drawdownForPeriod(
  timestamps: number[],
  closes: number[],
  currentPrice: number,
  period: Period,
): number | undefined {
  const lookbackSec = PERIOD_CALENDAR_DAYS[period] * 24 * 60 * 60;
  const cutoff = Math.floor(Date.now() / 1000) - lookbackSec;

  const periodCloses = timestamps
    .map((t, i) => ({ t, c: closes[i] }))
    .filter(({ t, c }) => t >= cutoff && c > 0)
    .map(({ c }) => c);

  const relevant = periodCloses.length > 0 ? periodCloses : closes.filter((c) => c > 0);
  if (relevant.length === 0) return undefined;

  const high = Math.max(...relevant, currentPrice);
  return ((currentPrice - high) / high) * 100;
}

// Composite score: weighted sum of dips across scored periods.
// Only negative drawdowns contribute (gains = 0 opportunity).
export function calculateCompositeScore(drawdowns: Partial<Record<Period, number>>): number {
  let score = 0;
  for (const period of SCORE_PERIODS) {
    const d = drawdowns[period];
    if (d === undefined) continue;
    const dip = Math.max(-d, 0); // convert negative drawdown to positive dip magnitude
    score += SCORE_WEIGHTS[period] * dip;
  }
  return score;
}

// Build a DipMatrixRow for one stock — computes drawdown across all periods in one pass.
export function calculateDipMatrixRow(
  entry: WatchlistEntry,
  priceData: StockPriceData,
): DipMatrixRow {
  const { id, ticker, displayName, market } = entry;

  if (priceData.error) {
    return {
      id, ticker, displayName, market,
      currentPrice: 0,
      drawdowns: {},
      compositeScore: 0,
      dataError: priceData.error,
      hasLimitedHistory: false,
    };
  }

  const { timestamps, closes, currentPrice } = priceData;
  if (!timestamps.length || !closes.length) {
    return {
      id, ticker, displayName, market,
      currentPrice: 0,
      drawdowns: {},
      compositeScore: 0,
      dataError: 'No price data',
      hasLimitedHistory: false,
    };
  }

  const drawdowns: Partial<Record<Period, number>> = {};
  for (const period of PERIODS) {
    const d = drawdownForPeriod(timestamps, closes, currentPrice, period);
    if (d !== undefined) drawdowns[period] = d;
  }

  // hasLimitedHistory: true if 1Y data is shorter than expected
  const oneYearCutoff = Math.floor(Date.now() / 1000) - PERIOD_CALENDAR_DAYS['1Y'] * 24 * 60 * 60;
  const hasLimitedHistory = !timestamps.some((t) => t < oneYearCutoff);

  return {
    id, ticker, displayName, market,
    currentPrice,
    drawdowns,
    compositeScore: calculateCompositeScore(drawdowns),
    hasLimitedHistory,
  };
}
