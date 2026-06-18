'use client';

import { DipMatrixRow, Period, SCORE_PERIODS } from '@/lib/types';

function bestDip(row: DipMatrixRow): { period: Period; drawdown: number } | null {
  let best: { period: Period; drawdown: number } | null = null;
  for (const p of SCORE_PERIODS) {
    const d = row.drawdowns[p];
    if (d === undefined || d >= 0) continue;
    if (!best || d < best.drawdown) best = { period: p, drawdown: d };
  }
  return best;
}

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
    <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          style={{
            width: 6, height: 6, borderRadius: '50%',
            background: i <= filled ? '#ef4444' : '#2a2a2a',
            border: `1px solid ${i <= filled ? '#ef4444' : '#333'}`,
            display: 'inline-block',
          }}
        />
      ))}
    </span>
  );
}

interface Props {
  rows: DipMatrixRow[];
  market: 'US' | 'IN';
  loading: boolean;
}

const MARKET_LABEL = { US: '🇺🇸 Top US Opportunities', IN: '🇮🇳 Top Indian Opportunities' };

export default function TopOpportunities({ rows, market, loading }: Props) {
  const eligible = rows
    .filter((r) => !r.dataError && r.compositeScore > 0)
    .sort((a, b) => b.compositeScore - a.compositeScore)
    .slice(0, 3);

  return (
    <div style={{
      background: '#0f0f0f',
      border: '1px solid #1f1f1f',
      borderRadius: 10,
      padding: '16px 20px',
      marginBottom: 16,
    }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>
        ⚡ {MARKET_LABEL[market]}
      </p>

      {loading && eligible.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ height: 16, background: '#1a1a1a', borderRadius: 4, width: `${70 - i * 10}%`, animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
        </div>
      ) : eligible.length === 0 ? (
        <p style={{ color: '#374151', fontSize: 13 }}>No dips to surface yet — add stocks or refresh.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {eligible.map((row, i) => {
            const best = bestDip(row);
            return (
              <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ color: '#374151', fontSize: 12, width: 20, textAlign: 'right', flexShrink: 0 }}>
                  #{i + 1}
                </span>
                <span style={{ color: '#e5e7eb', fontSize: 13, fontWeight: 600, minWidth: 90 }}>
                  {row.displayName}
                </span>
                {best ? (
                  <span style={{ color: '#dc2626', fontSize: 13, fontWeight: 500 }}>
                    {best.drawdown.toFixed(1)}% from {best.period} high
                  </span>
                ) : (
                  <span style={{ color: '#4b5563', fontSize: 13 }}>no meaningful dip</span>
                )}
                <ScoreDots score={row.compositeScore} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
