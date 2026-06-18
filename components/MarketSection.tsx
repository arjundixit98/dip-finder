'use client';

import { useMemo } from 'react';
import { WatchlistEntry, StockPriceData, DipMatrixRow } from '@/lib/types';
import { calculateDipMatrixRow } from '@/lib/calculations';
import DipMatrix from './DipMatrix';
import TopOpportunities from './TopOpportunities';

interface Props {
  market: 'US' | 'IN';
  stocks: WatchlistEntry[];
  stockData: Record<string, StockPriceData>;
  onEditWatchlist: () => void;
  loading: boolean;
}

const MARKET_META = {
  US: { flag: '🇺🇸', label: 'US Equities' },
  IN: { flag: '🇮🇳', label: 'Indian Equities' },
};

export default function MarketSection({ market, stocks, stockData, onEditWatchlist, loading }: Props) {
  const { flag, label } = MARKET_META[market];

  const rows: DipMatrixRow[] = useMemo(() => {
    return stocks.map((stock) => {
      const data = stockData[stock.ticker];
      if (!data) {
        return {
          id: stock.id,
          ticker: stock.ticker,
          displayName: stock.displayName,
          market: stock.market,
          currentPrice: 0,
          drawdowns: {},
          compositeScore: 0,
          dataError: loading ? 'loading' : 'No data',
          hasLimitedHistory: false,
        } as DipMatrixRow;
      }
      return calculateDipMatrixRow(stock, data);
    });
  }, [stocks, stockData, loading]);

  const displayRows = rows.filter((r) => r.dataError !== 'loading');
  const isInitialLoad = loading && displayRows.length === 0;

  return (
    <section style={{
      background: '#161616',
      border: '1px solid #222',
      borderRadius: 12,
      padding: '24px 28px',
      marginBottom: 24,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f9fafb' }}>
            {flag} {label}
          </h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 3 }}>
            {stocks.length} stock{stocks.length !== 1 ? 's' : ''} tracked
          </p>
        </div>
        <button
          onClick={onEditWatchlist}
          style={{
            background: '#1f1f1f',
            border: '1px solid #333',
            borderRadius: 8,
            color: '#9ca3af',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: 'inherit',
          }}
        >
          ✏️ Edit
        </button>
      </div>

      {stocks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280' }}>
          <p style={{ fontSize: 32, marginBottom: 12 }}>{flag}</p>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#9ca3af', marginBottom: 6 }}>No {label} yet</p>
          <p style={{ fontSize: 13 }}>Click Edit to add your first stock.</p>
        </div>
      ) : (
        <>
          <TopOpportunities rows={displayRows} market={market} loading={isInitialLoad} />
          <DipMatrix rows={displayRows} market={market} loading={isInitialLoad} stockCount={stocks.length} />
        </>
      )}
    </section>
  );
}
