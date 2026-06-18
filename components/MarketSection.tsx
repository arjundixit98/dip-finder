'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { WatchlistEntry, Period, StockPriceData, DrawdownResult, MarketStats } from '@/lib/types';
import { calculateDrawdown, calculateMarketStats } from '@/lib/calculations';
import PeriodSlider from './PeriodSlider';
import StatsBar from './StatsBar';

const DrawdownChart = dynamic(() => import('./DrawdownChart'), { ssr: false });

interface Props {
  market: 'US' | 'IN';
  stocks: WatchlistEntry[];
  stockData: Record<string, StockPriceData>;
  period: Period;
  onPeriodChange: (p: Period) => void;
  onEditWatchlist: () => void;
  loading: boolean;
}

const MARKET_META = {
  US: { flag: '🇺🇸', label: 'US Equities' },
  IN: { flag: '🇮🇳', label: 'Indian Equities' },
};

function SkeletonBar() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
      <div style={{ width: 130, height: 16, background: '#1f1f1f', borderRadius: 4 }} />
      <div
        style={{
          height: 24,
          background: '#1f1f1f',
          borderRadius: 4,
          flex: 1,
          maxWidth: `${30 + Math.random() * 50}%`,
          animation: 'pulse 1.5s ease-in-out infinite',
        }}
      />
    </div>
  );
}

export default function MarketSection({
  market,
  stocks,
  stockData,
  period,
  onPeriodChange,
  onEditWatchlist,
  loading,
}: Props) {
  const { flag, label } = MARKET_META[market];

  const results: DrawdownResult[] = useMemo(() => {
    return stocks.map((stock) => {
      const data = stockData[stock.ticker];
      if (!data) {
        return {
          id: stock.id,
          ticker: stock.ticker,
          displayName: stock.displayName,
          market: stock.market,
          drawdown: 0,
          currentPrice: 0,
          periodHigh: 0,
          hasLimitedHistory: false,
          error: loading ? 'loading' : 'No data',
        } as DrawdownResult;
      }
      return calculateDrawdown(stock, data, period);
    });
  }, [stocks, stockData, period, loading]);

  const stats: MarketStats = useMemo(() => {
    const valid = results.filter((r) => r.error !== 'loading' && !r.error);
    if (valid.length === 0) {
      return { count: stocks.length, avgDrawdown: 0, biggestDip: 0, nearHighCount: 0 };
    }
    return calculateMarketStats(valid);
  }, [results, stocks.length]);

  const displayResults = results.filter((r) => r.error !== 'loading');
  const isDataLoading = loading && displayResults.length === 0;

  return (
    <section
      style={{
        background: '#161616',
        border: '1px solid #222',
        borderRadius: 12,
        padding: '24px 28px',
        marginBottom: 24,
      }}
    >
      {/* Section header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f9fafb' }}>
            {flag} {label}
          </h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>
            {stocks.length} stock{stocks.length !== 1 ? 's' : ''} tracked
            {!loading && stats.avgDrawdown !== 0 && (
              <> · avg {stats.avgDrawdown >= 0 ? '+' : ''}{stats.avgDrawdown.toFixed(1)}% from period high</>
            )}
          </p>
        </div>
        <button
          onClick={onEditWatchlist}
          title="Edit watchlist"
          style={{
            background: '#1f1f1f',
            border: '1px solid #333',
            borderRadius: 8,
            color: '#9ca3af',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          ✏️ <span style={{ fontSize: 13, color: '#9ca3af' }}>Edit</span>
        </button>
      </div>

      {/* Stats bar */}
      <StatsBar stats={stats} loading={loading && displayResults.length === 0} />

      {/* Period slider */}
      <PeriodSlider
        value={period}
        onChange={onPeriodChange}
        label="Lookback period"
      />

      {/* Chart or empty state */}
      {stocks.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 0',
            color: '#6b7280',
          }}
        >
          <p style={{ fontSize: 32, marginBottom: 12 }}>{flag}</p>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#9ca3af', marginBottom: 6 }}>
            No {label} yet
          </p>
          <p style={{ fontSize: 13 }}>Click Edit to add your first stock.</p>
        </div>
      ) : isDataLoading ? (
        <div style={{ padding: '16px 0' }}>
          {Array.from({ length: stocks.length }).map((_, i) => (
            <SkeletonBar key={i} />
          ))}
        </div>
      ) : (
        <DrawdownChart data={displayResults} market={market} />
      )}

      {/* Subtext */}
      <p style={{ color: '#374151', fontSize: 11, marginTop: 12 }}>
        % drawdown from period high · sorted largest dip first
      </p>
    </section>
  );
}
