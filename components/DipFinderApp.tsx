'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { WatchlistEntry, Period, StockPriceData } from '@/lib/types';
import { loadWatchlist, saveWatchlist, loadPeriod, savePeriod } from '@/lib/storage';
import MarketSection from './MarketSection';
import WatchlistEditor from './WatchlistEditor';

function formatRelativeTime(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 10) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function DipFinderApp() {
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [stockData, setStockData] = useState<Record<string, StockPriceData>>({});
  const [usPeriod, setUsPeriod] = useState<Period>('1W');
  const [inPeriod, setInPeriod] = useState<Period>('1W');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [now, setNow] = useState(Date.now());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMarket, setEditorMarket] = useState<'US' | 'IN'>('US');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  // Hydrate from localStorage
  useEffect(() => {
    setWatchlist(loadWatchlist());
    setUsPeriod(loadPeriod('US'));
    setInPeriod(loadPeriod('IN'));
  }, []);

  // Keep relative time display fresh
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const fetchData = useCallback(async (list: WatchlistEntry[]) => {
    if (list.length === 0) return;
    setFetchError(null);
    setLoading(true);
    fetchIdRef.current += 1;
    const fetchId = fetchIdRef.current;

    try {
      const tickers = list.map((w) => w.ticker);
      const res = await fetch('/api/stock-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tickers }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);

      const data: Array<{
        ticker: string;
        timestamps?: number[];
        closes?: number[];
        currentPrice?: number;
        error?: string;
      }> = await res.json();

      if (fetchId !== fetchIdRef.current) return; // stale fetch

      const dataMap: Record<string, StockPriceData> = {};
      data.forEach((d) => {
        dataMap[d.ticker] = {
          ticker: d.ticker,
          timestamps: d.timestamps ?? [],
          closes: d.closes ?? [],
          currentPrice: d.currentPrice ?? 0,
          error: d.error,
        };
      });

      setStockData(dataMap);
      setLastUpdated(new Date());
    } catch (e) {
      if (fetchId !== fetchIdRef.current) return;
      setFetchError((e as Error).message);
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, []);

  // Fetch whenever watchlist changes (after hydration)
  useEffect(() => {
    if (watchlist.length > 0) fetchData(watchlist);
  }, [watchlist, fetchData]);

  const handleUsPeriod = (p: Period) => {
    setUsPeriod(p);
    savePeriod('US', p);
  };

  const handleInPeriod = (p: Period) => {
    setInPeriod(p);
    savePeriod('IN', p);
  };

  const handleWatchlistSave = (updated: WatchlistEntry[]) => {
    setEditorOpen(false);
    setWatchlist(updated);
    saveWatchlist(updated);
    fetchData(updated);
  };

  const openEditor = (market: 'US' | 'IN') => {
    setEditorMarket(market);
    setEditorOpen(true);
  };

  const usStocks = watchlist.filter((w) => w.market === 'US');
  const inStocks = watchlist.filter((w) => w.market === 'IN');

  return (
    <div style={{ minHeight: '100vh', background: '#111', padding: '24px 32px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 32,
          paddingBottom: 20,
          borderBottom: '1px solid #1f1f1f',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: '#ef4444', fontSize: 24, lineHeight: 1 }}>〜</span>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#f9fafb', letterSpacing: '-0.02em' }}>
            Dip Finder
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {fetchError && (
            <span style={{ color: '#f87171', fontSize: 13 }}>⚠ {fetchError}</span>
          )}
          {lastUpdated && (
            <span style={{ color: '#6b7280', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ opacity: 0.5 }}>⏱</span>
              Last updated: {formatRelativeTime(lastUpdated)}
            </span>
          )}
          <button
            onClick={() => fetchData(watchlist)}
            disabled={loading}
            style={{
              background: loading ? '#1f1f1f' : '#1a1a1a',
              border: '1px solid #333',
              borderRadius: 8,
              color: loading ? '#4b5563' : '#d1d5db',
              padding: '8px 16px',
              fontSize: 13,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.15s',
            }}
          >
            {loading ? (
              <>
                <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>↻</span>
                Refreshing…
              </>
            ) : (
              <>↻ Refresh</>
            )}
          </button>
        </div>
      </header>

      {/* US chart */}
      <MarketSection
        market="US"
        stocks={usStocks}
        stockData={stockData}
        period={usPeriod}
        onPeriodChange={handleUsPeriod}
        onEditWatchlist={() => openEditor('US')}
        loading={loading}
      />

      {/* IN chart */}
      <MarketSection
        market="IN"
        stocks={inStocks}
        stockData={stockData}
        period={inPeriod}
        onPeriodChange={handleInPeriod}
        onEditWatchlist={() => openEditor('IN')}
        loading={loading}
      />

      {/* Footer */}
      <footer style={{ textAlign: 'center', color: '#374151', fontSize: 12, paddingTop: 16, paddingBottom: 8 }}>
        Data via Yahoo Finance · Prices are end-of-day closes · No financial advice
      </footer>

      {/* Watchlist editor modal */}
      {editorOpen && (
        <WatchlistEditor
          market={editorMarket}
          watchlist={watchlist}
          onSave={handleWatchlistSave}
          onClose={() => setEditorOpen(false)}
        />
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}
