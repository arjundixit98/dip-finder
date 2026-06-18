'use client';

import { PERIODS, Period } from '@/lib/types';

interface Props {
  value: Period;
  onChange: (p: Period) => void;
  label?: string;
}

export default function PeriodSlider({ value, onChange, label }: Props) {
  const activeIdx = PERIODS.indexOf(value);

  return (
    <div style={{ padding: '4px 0 16px' }}>
      {label && (
        <p style={{ color: '#9ca3af', fontSize: 12, marginBottom: 12 }}>{label}</p>
      )}
      <div style={{ position: 'relative', paddingBottom: 24 }}>
        {/* Track */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 10,
            right: 10,
            height: 2,
            background: '#2a2a2a',
            borderRadius: 1,
          }}
        />
        {/* Active fill */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 10,
            width: `calc(${(activeIdx / (PERIODS.length - 1)) * 100}% - ${(activeIdx / (PERIODS.length - 1)) * 20}px)`,
            height: 2,
            background: '#ef4444',
            borderRadius: 1,
            transition: 'width 0.2s ease',
          }}
        />

        {/* Stops */}
        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
          {PERIODS.map((p, idx) => {
            const isActive = p === value;
            return (
              <button
                key={p}
                onClick={() => onChange(p)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  minWidth: 32,
                }}
              >
                {/* Dot */}
                <div
                  style={{
                    width: isActive ? 14 : 10,
                    height: isActive ? 14 : 10,
                    borderRadius: '50%',
                    background: isActive ? '#ef4444' : '#374151',
                    border: isActive ? '2px solid #fca5a5' : '2px solid #374151',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive ? '0 0 8px rgba(239,68,68,0.5)' : 'none',
                    marginTop: isActive ? -2 : 0,
                  }}
                />
                {/* Label */}
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#f3f4f6' : '#6b7280',
                    transition: 'color 0.15s ease',
                    fontFamily: 'inherit',
                  }}
                >
                  {p}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
