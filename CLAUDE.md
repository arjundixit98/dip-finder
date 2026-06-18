# Dip Finder — Claude Code Context

## What this app does

Personal stock watchlist tool that shows which stocks in a user's universe are at the biggest discounts from their recent peaks, across multiple time periods simultaneously. Helps make fast capital allocation decisions without switching between charts.

## Stack

- Next.js (App Router) + TypeScript
- Recharts for visualisations
- Tailwind CSS
- Yahoo Finance (unofficial API) for price data
- localStorage for persistence — no backend, no auth

## Key files

| File | Purpose |
|------|---------|
| `app/page.tsx` | Entry point |
| `components/DipFinderApp.tsx` | Root app component — state, data fetching |
| `components/MarketSection.tsx` | Per-market section (US / IN) |
| `components/DrawdownChart.tsx` | Recharts horizontal bar chart |
| `components/WatchlistEditor.tsx` | Modal for adding/removing tickers |
| `components/PeriodSlider.tsx` | Period selector |
| `components/StatsBar.tsx` | Summary stats above each chart |
| `lib/types.ts` | Shared types and constants |
| `lib/calculations.ts` | Drawdown calculation logic |
| `lib/storage.ts` | localStorage read/write |
| `lib/defaults.ts` | Default watchlist |

## Active branch

`feature/dip-matrix-redesign` — full UI redesign replacing the period-slider + bar chart with a dip matrix (all periods as columns) and a composite opportunity score. See [`SCORING_STRATEGY.md`](./SCORING_STRATEGY.md) for the full strategy, scoring formula, weights, and research basis before touching any calculation logic.

## Scoring strategy (summary)

Composite dip score weights drawdown at each period by signal reliability per academic research:

| Period | Weight | Note |
|--------|--------|------|
| 1W | 5% | Noise — short-term reversal zone |
| 1M | 15% | Weak signal |
| 3M | 20% | Quarter boundary |
| 6M | 25% | Strong momentum zone |
| 1Y | 35% | Strongest — 52-week high effect (George & Hwang 2004) |
| 3Y | 0% | Display-only context column |

Full rationale, formula, and research citations: [`SCORING_STRATEGY.md`](./SCORING_STRATEGY.md)

## Indian tickers

Indian stocks use `.NS` suffix (NSE) appended automatically. `.BO` (BSE) supported as manual override. Yahoo Finance is unreliable for some Indian tickers — known limitation.

## Running locally

```bash
npm install
npm run dev
# http://localhost:3000
```
