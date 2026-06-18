'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  ReferenceDot,
  Cell,
  LabelList,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DrawdownResult } from '@/lib/types';

function getBarColor(drawdown: number): string {
  if (drawdown >= 0) return '#22c55e';
  if (drawdown > -5) return '#fca5a5';
  if (drawdown > -20) return '#ef4444';
  return '#991b1b';
}

interface ChartRow {
  displayName: string;
  ticker: string;
  drawdown: number;
  periodStartDrawdown: number;
  pointToPointReturn: number;
  currentPrice: number;
  periodHigh: number;
  priceAtPeriodStart: number;
  hasLimitedHistory: boolean;
  error?: string;
}

const CustomYTick = ({
  x, y, payload, market,
}: {
  x?: number; y?: number;
  payload?: { value: string };
  market: 'US' | 'IN';
}) => {
  const flag = market === 'US' ? '🇺🇸' : '🇮🇳';
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-8} y={0} dy="0.35em"
        textAnchor="end"
        fill="#d1d5db" fontSize={13} fontFamily="inherit"
      >
        {flag} {payload?.value}
      </text>
    </g>
  );
};

const CustomTooltip = ({
  active, payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartRow }>;
}) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;

  if (d.error) {
    return (
      <div style={{ background: '#1f1f1f', border: '1px solid #333', borderRadius: 8, padding: '10px 14px' }}>
        <p style={{ color: '#f87171', fontSize: 13 }}>{d.displayName}</p>
        <p style={{ color: '#6b7280', fontSize: 12 }}>Data unavailable</p>
      </div>
    );
  }

  const p2pColor = d.pointToPointReturn >= 0 ? '#4ade80' : '#fbbf24';

  return (
    <div style={{ background: '#1f1f1f', border: '1px solid #333', borderRadius: 8, padding: '10px 14px', minWidth: 210 }}>
      <p style={{ color: '#fff', fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{d.displayName}</p>
      <p style={{ color: '#6b7280', fontSize: 12, marginBottom: 10 }}>{d.ticker}</p>
      <div style={{ borderTop: '1px solid #2a2a2a', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <TRow label="Current price"      value={d.currentPrice > 0 ? d.currentPrice.toFixed(2) : '—'} />
        <TRow label="Period start price" value={d.priceAtPeriodStart > 0 ? d.priceAtPeriodStart.toFixed(2) : '—'} />
        <TRow label="Period high"        value={d.periodHigh > 0 ? d.periodHigh.toFixed(2) : '—'} />
      </div>
      <div style={{ borderTop: '1px solid #2a2a2a', marginTop: 8, paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <TRow
          label="↓ from period high"
          value={`${d.drawdown >= 0 ? '+' : ''}${d.drawdown.toFixed(2)}%`}
          valueColor={getBarColor(d.drawdown)}
        />
        <TRow
          label="vs period start"
          value={`${d.pointToPointReturn >= 0 ? '+' : ''}${d.pointToPointReturn.toFixed(2)}%`}
          valueColor={p2pColor}
        />
      </div>
      {d.hasLimitedHistory && (
        <p style={{ color: '#6b7280', fontSize: 11, marginTop: 6 }}>⚠ Limited history available</p>
      )}
    </div>
  );
};

const TRow = ({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
    <span style={{ color: '#9ca3af', fontSize: 12 }}>{label}</span>
    <span style={{ color: valueColor ?? '#e5e7eb', fontSize: 12, fontWeight: 500 }}>{value}</span>
  </div>
);

interface Props {
  data: DrawdownResult[];
  market: 'US' | 'IN';
}

export default function DrawdownChart({ data, market }: Props) {
  if (data.length === 0) return null;

  const sorted = [...data].sort((a, b) => {
    if (a.error && !b.error) return 1;
    if (!a.error && b.error) return -1;
    return a.drawdown - b.drawdown;
  });

  const validDrawdowns = sorted.filter((d) => !d.error).map((d) => d.drawdown);
  const minVal = validDrawdowns.length > 0 ? Math.min(...validDrawdowns) : -10;
  const minDomain = Math.min(Math.floor(minVal - 3), -5);

  const chartData: ChartRow[] = sorted.map((d) => ({
    displayName: d.displayName,
    ticker: d.ticker,
    drawdown: d.error ? 0 : d.drawdown,
    periodStartDrawdown: d.error ? 0 : d.periodStartDrawdown,
    pointToPointReturn: d.error ? 0 : d.pointToPointReturn,
    currentPrice: d.currentPrice,
    periodHigh: d.periodHigh,
    priceAtPeriodStart: d.priceAtPeriodStart,
    hasLimitedHistory: d.hasLimitedHistory,
    error: d.error,
  }));

  const BAR_H = 44;
  const chartHeight = sorted.length * BAR_H + 40;

  // Period-start markers: one ReferenceDot per stock at its period-start x position
  const markers = chartData
    .filter((d) => !d.error && Math.abs(d.drawdown) > 0.05)
    .map((d) => ({
      displayName: d.displayName,
      x: d.periodStartDrawdown,
      color: d.pointToPointReturn >= 0 ? '#4ade80' : '#fbbf24',
    }));

  return (
    <div style={{ width: '100%' }}>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 12, justifyContent: 'flex-end', flexWrap: 'wrap', rowGap: 6 }}>
        {[
          { color: '#fca5a5', label: '0–5%', shape: 'square' },
          { color: '#ef4444', label: '5–20%', shape: 'square' },
          { color: '#991b1b', label: '>20%', shape: 'square' },
          { color: '#22c55e', label: 'At high', shape: 'square' },
          { color: '#4ade80', label: 'Period start ↑', shape: 'circle' },
          { color: '#fbbf24', label: 'Period start ↓', shape: 'circle' },
        ].map(({ color, label, shape }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{
              width: 10, height: 10,
              borderRadius: shape === 'circle' ? '50%' : 2,
              background: color,
              display: 'inline-block',
              border: shape === 'circle' ? '1px solid #555' : 'none',
            }} />
            <span style={{ color: '#9ca3af', fontSize: 12 }}>{label}</span>
          </div>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={chartHeight}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 100, left: 0, bottom: 20 }}
          barCategoryGap="22%"
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1f1f1f" />
          <XAxis
            type="number"
            domain={[minDomain, 5]}
            tickFormatter={(v: number) => `${v}%`}
            stroke="#2a2a2a"
            tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'inherit' }}
            tickLine={false}
            axisLine={{ stroke: '#2a2a2a' }}
          />
          <YAxis
            type="category"
            dataKey="displayName"
            width={140}
            tick={(props) => <CustomYTick {...props} market={market} />}
            stroke="none"
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
          />
          <ReferenceLine x={0} stroke="#374151" strokeWidth={1} />

          <Bar dataKey="drawdown" radius={[0, 3, 3, 0]} maxBarSize={30} isAnimationActive={true}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.error ? '#374151' : getBarColor(entry.drawdown)}
                opacity={entry.error ? 0.4 : 1}
              />
            ))}
            <LabelList
              dataKey="drawdown"
              content={(props: any) => {
                const { x, y, width, height, index } = props;
                const entry = chartData[index];
                if (!entry) return null;

                const { drawdown, pointToPointReturn, error } = entry;

                if (error) {
                  return (
                    <text
                      x={(x as number) + (width as number) + 8}
                      y={(y as number) + (height as number) / 2}
                      dominantBaseline="middle"
                      fill="#6b7280" fontSize={12}
                    >
                      unavailable
                    </text>
                  );
                }

                const isPositive = drawdown >= 0;
                const labelX = isPositive
                  ? (x as number) + (width as number) + 8
                  : (x as number) + 6;
                const midY = (y as number) + (height as number) / 2;
                const p2pColor = pointToPointReturn >= 0 ? '#4ade80' : '#fbbf24';
                const p2pArrow = pointToPointReturn >= 0 ? '↑' : '↓';

                return (
                  <g>
                    {/* Primary: from period high */}
                    <text
                      x={labelX} y={midY - 7}
                      dominantBaseline="middle"
                      fill={isPositive ? '#4ade80' : '#e5e7eb'}
                      fontSize={12} fontWeight={600} fontFamily="inherit"
                    >
                      {drawdown >= 0 ? '+' : ''}{drawdown.toFixed(1)}%
                    </text>
                    {/* Secondary: point-to-point vs period start */}
                    <text
                      x={labelX} y={midY + 7}
                      dominantBaseline="middle"
                      fill={p2pColor}
                      fontSize={10} fontFamily="inherit"
                    >
                      {p2pArrow}{Math.abs(pointToPointReturn).toFixed(1)}% p2p
                    </text>
                  </g>
                );
              }}
            />
          </Bar>

          {/* Period-start markers rendered after bars so they appear on top */}
          {markers.map((m) => (
            <ReferenceDot
              key={m.displayName}
              x={m.x}
              y={m.displayName}
              r={5}
              fill={m.color}
              stroke="#111"
              strokeWidth={1.5}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
