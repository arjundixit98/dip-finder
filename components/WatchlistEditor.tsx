'use client';

import { useState } from 'react';
import { WatchlistEntry, Market } from '@/lib/types';

interface Props {
  market: Market;
  watchlist: WatchlistEntry[];
  onSave: (updated: WatchlistEntry[]) => void;
  onClose: () => void;
}

const MARKET_LABEL: Record<Market, string> = { US: '🇺🇸 US Equities', IN: '🇮🇳 Indian Equities' };

export default function WatchlistEditor({ market, watchlist, onSave, onClose }: Props) {
  const [entries, setEntries] = useState<WatchlistEntry[]>(watchlist);
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [addError, setAddError] = useState('');

  const marketEntries = entries.filter((e) => e.market === market);
  const otherEntries = entries.filter((e) => e.market !== market);

  const handleDelete = (id: string) => {
    setEntries(entries.filter((e) => e.id !== id));
  };

  const handleAdd = () => {
    setAddError('');
    const rawTicker = ticker.trim().toUpperCase();
    const displayName = name.trim() || rawTicker;

    if (!rawTicker) {
      setAddError('Ticker is required.');
      return;
    }

    let finalTicker = rawTicker;
    if (market === 'IN' && !rawTicker.includes('.')) {
      finalTicker = `${rawTicker}.NS`;
    }

    const duplicate = entries.find(
      (e) => e.market === market && e.ticker.toUpperCase() === finalTicker.toUpperCase()
    );
    if (duplicate) {
      setAddError('This ticker is already in your watchlist.');
      return;
    }

    const newEntry: WatchlistEntry = {
      id: crypto.randomUUID(),
      ticker: finalTicker,
      displayName,
      market,
      addedAt: new Date().toISOString(),
    };

    setEntries([...otherEntries, ...marketEntries, newEntry]);
    setTicker('');
    setName('');
  };

  const handleSave = () => {
    onSave([...otherEntries, ...marketEntries]);
  };

  const inputStyle: React.CSSProperties = {
    background: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: 6,
    color: '#f9fafb',
    padding: '8px 12px',
    fontSize: 13,
    fontFamily: 'inherit',
    outline: 'none',
    width: '100%',
  };

  const btnStyle = (primary?: boolean): React.CSSProperties => ({
    background: primary ? '#dc2626' : '#1f1f1f',
    border: `1px solid ${primary ? '#dc2626' : '#333'}`,
    borderRadius: 6,
    color: '#fff',
    padding: '8px 16px',
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontWeight: primary ? 600 : 400,
    transition: 'opacity 0.15s',
  });

  return (
    /* Backdrop */
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      {/* Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#111',
          border: '1px solid #222',
          borderRadius: 12,
          padding: 28,
          width: '100%',
          maxWidth: 480,
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          gap: 0,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            {MARKET_LABEL[market]} — Watchlist
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: 20, cursor: 'pointer' }}>
            ✕
          </button>
        </div>

        {/* Existing entries */}
        <div style={{ overflowY: 'auto', flex: 1, marginBottom: 20, minHeight: 0 }}>
          {marketEntries.length === 0 ? (
            <p style={{ color: '#6b7280', fontSize: 13, padding: '12px 0' }}>No stocks yet. Add one below.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {marketEntries.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#1a1a1a',
                    border: '1px solid #222',
                    borderRadius: 8,
                    padding: '10px 14px',
                  }}
                >
                  <div>
                    <p style={{ color: '#f3f4f6', fontSize: 14, fontWeight: 500 }}>{entry.displayName}</p>
                    <p style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{entry.ticker}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '4px 8px', fontSize: 16, borderRadius: 4 }}
                    title="Remove"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add form */}
        <div style={{ borderTop: '1px solid #222', paddingTop: 20 }}>
          <p style={{ color: '#9ca3af', fontSize: 12, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Add Stock
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div>
              <label style={{ color: '#6b7280', fontSize: 11, display: 'block', marginBottom: 4 }}>
                Ticker {market === 'IN' ? '(auto-adds .NS)' : ''}
              </label>
              <input
                style={inputStyle}
                placeholder={market === 'US' ? 'AAPL' : 'RELIANCE'}
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
            </div>
            <div>
              <label style={{ color: '#6b7280', fontSize: 11, display: 'block', marginBottom: 4 }}>
                Display Name (optional)
              </label>
              <input
                style={inputStyle}
                placeholder={market === 'US' ? 'Apple' : 'Reliance'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              />
            </div>
          </div>
          {addError && (
            <p style={{ color: '#f87171', fontSize: 12, marginBottom: 10 }}>{addError}</p>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button style={btnStyle()} onClick={onClose}>Cancel</button>
            <button style={btnStyle()} onClick={handleAdd}>+ Add</button>
            <button style={btnStyle(true)} onClick={handleSave}>Save & Refresh</button>
          </div>
        </div>
      </div>
    </div>
  );
}
