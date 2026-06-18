import { MarketStats } from '@/lib/types';

interface Props {
  stats: MarketStats;
  loading?: boolean;
}

function StatCell({
  label,
  value,
  valueColor,
  loading,
}: {
  label: string;
  value: string;
  valueColor?: string;
  loading?: boolean;
}) {
  return (
    <div
      style={{
        background: '#1a1a1a',
        border: '1px solid #222',
        borderRadius: 8,
        padding: '12px 20px',
        minWidth: 120,
      }}
    >
      <p style={{ color: '#6b7280', fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
        {label}
      </p>
      {loading ? (
        <div style={{ height: 28, background: '#2a2a2a', borderRadius: 4, width: '60%', animation: 'pulse 1.5s infinite' }} />
      ) : (
        <p style={{ color: valueColor ?? '#f9fafb', fontSize: 24, fontWeight: 700, lineHeight: 1 }}>
          {value}
        </p>
      )}
    </div>
  );
}

export default function StatsBar({ stats, loading }: Props) {
  const { count, avgDrawdown, biggestDip, nearHighCount } = stats;

  const fmtPct = (v: number) =>
    `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
      <StatCell label="Stocks Tracked" value={String(count)} loading={loading} />
      <StatCell
        label="Avg Drawdown"
        value={loading ? '—' : fmtPct(avgDrawdown)}
        valueColor={loading ? undefined : avgDrawdown < 0 ? '#f87171' : '#4ade80'}
        loading={loading}
      />
      <StatCell
        label="Biggest Dip"
        value={loading ? '—' : fmtPct(biggestDip)}
        valueColor={loading ? undefined : '#f87171'}
        loading={loading}
      />
      <StatCell
        label="Near High (≤2%)"
        value={loading ? '—' : String(nearHighCount)}
        valueColor="#4ade80"
        loading={loading}
      />
    </div>
  );
}
