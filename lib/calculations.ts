import {
  Period,
  PERIOD_CALENDAR_DAYS,
  DrawdownResult,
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
