'use client';

import { DipMatrixRow, Period, SCORE_PERIODS } from '@/lib/types';

const DISPLAY_PERIODS: Period[] = ['1W', '1M', '3M', '6M', '1Y', '3Y'];

// ── colour helpers ────────────────────────────────────────────────────────────

function getCellStyle(drawdown: number | undefined): React.CSSProperties {
  if (drawdown === undefined) return { color: '#4b5563' };
  if (drawdown >= 0) return { color: '#6b7280' };           // at/above high
  if (drawdown > -5)  return { color: '#fca5a5' };          // 0–5%
  if (drawdown > -10) return { color: '#f87171' };          // 5–10%
  if (drawdown > -20) return { color: '#ef4444' };          // 10–20%
  return { color: '#dc2626', fontWeight: 700 };              // >20%
}

function getCellBg(drawdown: number | undefined): string {
  if (drawdown === undefined) return 'transparent';
  if (drawdown >= 0)  return 'transparent';
  if (drawdown > -5)  return 'rgba(252,165,165,0.06)';
  if (drawdown > -10) return 'rgba(248,113,113,0.08)';
  if (drawdown > -20) return 'rgba(239,68,68,0.10)';
  return 'rgba(220,38,38,0.14)';
}

function formatDrawdown(d: number | undefined): string {
  if (d === undefined) return '—';
  if (d >= 0) return `+${d.toFixed(1)}%`;
  return `${d.toFixed(1)}%`;
}

function formatPrice(price: number, market: 'US' | 'IN'): string {
  if (price === 0) return '—';
  const symbol = market === 'US' ? '$' : '₹';
  return price >= 1000
    ? `${symbol}${price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
    : `${symbol}${price.toFixed(2)}`;
}

// ── score dots ────────────────────────────────────────────────────────────────

function scoreToDots(score: number): number {
  if (score >= 25) return 5;
  if (score >= 17) return 4;
  if (score >= 10) return 3;
  if (score >= 5)  return 2;
  if (score >= 2)  return 1;
  return 0;
}

function ScoreDots({ score }: { score: number }) {
  const filled = scoreToDots(score);
  return (
    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          style={{
            width: 7, height: 7, borderRadius: '50%',
            background: i <= filled ? '#ef4444' : '#2a2a2a',
            border: `1px solid ${i <= filled ? '#ef4444' : '#333'}`,
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      ))}
    </span>
  );
}

// ── skeleton ──────────────────────────────────────────────────────────────────

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: '10px 12px' }}>
          <div style={{
            height: 14, borderRadius: 3,
            background: '#1f1f1f',
            width: i === 0 ? 100 : i === 1 ? 60 : 50,
            animation: 'pulse 1.5s ease-in-out infinite',
          }} />
        </td>
      ))}
    </tr>
  );
}

// ── main component ────────────────────────────────────────────────────────────

interface Props {
  rows: DipMatrixRow[];
  market: 'US' | 'IN';
  loading: boolean;
  stockCount: number;
}

const TH: React.CSSProperties = {
  padding: '8px 12px',
  fontSize: 11,
  fontWeight: 600,
  color: '#6b7280',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  textAlign: 'right',
  whiteSpace: 'nowrap',
  borderBottom: '1px solid #1f1f1f',
};

const TD_BASE: React.CSSProperties = {
  padding: '10px 12px',
  fontSize: 13,
  textAlign: 'right',
  whiteSpace: 'nowrap',
  borderBottom: '1px solid #1a1a1a',
};

const SCORE_PERIOD_SET = new Set<string>(SCORE_PERIODS);

export default function DipMatrix({ rows, market, loading, stockCount }: Props) {
  const sorted = [...rows].sort((a, b) => {
    if (a.dataError && !b.dataError) return 1;
    if (!a.dataError && b.dataError) return -1;
    return b.compositeScore - a.compositeScore;
  });

  const totalCols = 2 + DISPLAY_PERIODS.length + 1; // name + price + periods + score

  return (
    <div style={{ overflowX: 'auto', marginTop: 4 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
        <thead>
          <tr>
            <th style={{ ...TH, textAlign: 'left', minWidth: 130 }}>Stock</th>
            <th style={{ ...TH, minWidth: 80 }}>Price</th>
            {DISPLAY_PERIODS.map((p) => (
              <th key={p} style={{
                ...TH,
                minWidth: 68,
                color: SCORE_PERIOD_SET.has(p) ? '#9ca3af' : '#4b5563',
              }}>
                {p}
                {!SCORE_PERIOD_SET.has(p) && (
                  <span style={{ display: 'block', fontSize: 9, color: '#4b5563', fontWeight: 400, letterSpacing: 0 }}>
                    context
                  </span>
                )}
              </th>
            ))}
            <th style={{ ...TH, minWidth: 80, textAlign: 'center' }}>Score</th>
          </tr>
        </thead>
        <tbody>
          {loading && rows.length === 0
            ? Array.from({ length: stockCount }).map((_, i) => (
                <SkeletonRow key={i} cols={totalCols} />
              ))
            : sorted.map((row) => (
                <tr
                  key={row.id}
                  style={{ transition: 'background 0.1s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#161616')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* Stock name */}
                  <td style={{ ...TD_BASE, textAlign: 'left' }}>
                    <span style={{ color: '#e5e7eb', fontWeight: 500 }}>{row.displayName}</span>
                    <span style={{ color: '#4b5563', fontSize: 11, marginLeft: 6 }}>{row.ticker}</span>
                    {row.hasLimitedHistory && (
                      <span style={{ color: '#6b7280', fontSize: 10, marginLeft: 4 }}>⚠</span>
                    )}
                  </td>

                  {/* Price */}
                  <td style={{ ...TD_BASE, color: '#9ca3af' }}>
                    {row.dataError ? '—' : formatPrice(row.currentPrice, market)}
                  </td>

                  {/* Period drawdown cells */}
                  {DISPLAY_PERIODS.map((p) => {
                    const d = row.drawdowns[p];
                    return (
                      <td
                        key={p}
                        style={{
                          ...TD_BASE,
                          ...getCellStyle(row.dataError ? undefined : d),
                          background: row.dataError ? 'transparent' : getCellBg(d),
                          borderRadius: 4,
                        }}
                      >
                        {row.dataError ? (
                          <span style={{ color: '#374151', fontSize: 12 }}>err</span>
                        ) : (
                          formatDrawdown(d)
                        )}
                      </td>
                    );
                  })}

                  {/* Score */}
                  <td style={{ ...TD_BASE, textAlign: 'center' }}>
                    {row.dataError
                      ? <span style={{ color: '#374151', fontSize: 12 }}>—</span>
                      : <ScoreDots score={row.compositeScore} />
                    }
                  </td>
                </tr>
              ))
          }
        </tbody>
      </table>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap', rowGap: 6, paddingLeft: 2 }}>
        {[
          { color: '#dc2626', label: '>20% dip' },
          { color: '#ef4444', label: '10–20%' },
          { color: '#f87171', label: '5–10%' },
          { color: '#fca5a5', label: '0–5%' },
          { color: '#6b7280', label: 'At high' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: color, display: 'inline-block' }} />
            <span style={{ color: '#4b5563', fontSize: 11 }}>{label}</span>
          </div>
        ))}
        <span style={{ color: '#374151', fontSize: 11, marginLeft: 8 }}>
          · Score weights 1Y most (George &amp; Hwang 2004) · 3Y is context only
        </span>
      </div>
    </div>
  );
}
