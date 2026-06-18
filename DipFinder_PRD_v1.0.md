# Dip Finder — Product Requirements Document
**Version:** 1.0 | **Date:** June 2025 | **Status:** Draft | **Platform:** Desktop Web App

---

## Document Information

| Field | Value |
|---|---|
| Product Name | Dip Finder |
| Document Version | 1.0 — Initial Draft |
| Author | Product Owner |
| Date | June 2025 |
| Target Platform | Desktop Web App (Browser-based) |
| Markets | Indian Equities (NSE/BSE) & US Equities (NYSE/NASDAQ) |
| Status | Draft — Awaiting Review |

---

## 1. Executive Summary

Dip Finder is a personal portfolio monitoring tool designed for a retail investor who maintains a focused watchlist of equities across Indian and US markets. The core job of the product is simple: at a glance, show which stocks in the user's universe have fallen the most from their recent peaks, and by how much.

The investment thesis behind the tool is straightforward — stocks that have pulled back significantly from highs may represent attractive entry opportunities. Rather than manually computing percentage drawdowns across 25–40 tickers each time capital is available to deploy, Dip Finder automates this calculation and surfaces it visually, making the decision of where to look first faster and more systematic.

---

## 2. Problem Statement

### The Current Pain

Every time the user adds funds to their trading wallet (Indian or US account), they manually research which of their tracked stocks have drawn down the most. This process is:

- **Time-consuming** — requires checking each ticker individually across multiple platforms
- **Error-prone** — mental arithmetic or ad-hoc spreadsheet comparisons
- **Inconsistent** — the time period for comparison varies and is hard to replicate
- **Fragmented** — Indian and US stocks live in separate platforms with no unified view; a single tool must surface both markets clearly without conflating them

### The Ideal State

A single, always-available dashboard that shows, within seconds, a ranked visual of all tracked stocks sorted by drawdown across a selectable time window — with no external data entry required.

---

## 3. Goals & Success Metrics

### Primary Goals

- Reduce time-to-decision from capital availability to stock selection to under 60 seconds
- Provide accurate percentage drawdown data across configurable lookback windows
- Support a personal watchlist that is easy to update without developer intervention
- Deliver a clear, uncluttered visual comparison of drawdowns across the full universe

### Non-Goals (Out of Scope — v1.0)

- Not a trading execution platform — no buy/sell orders
- Not a full portfolio tracker — no holdings quantities, P&L, or cost-basis tracking
- No price alerts or push notifications in v1.0
- No social or sharing features
- No mobile-first design requirement (desktop is primary)

---

## 4. User Persona

**The Focused Value Investor** — A self-directed retail investor who maintains a concentrated watchlist across Indian and US markets. Checks markets periodically (not daily trading). Deploys capital opportunistically when quality names are on sale.

**Key Behaviours:**
- Loads capital in batches, then scans for best entry
- Tracks ~15 US stocks and ~25 Indian stocks
- Values speed of decision over depth of analysis
- Wants to own the tool and customise it freely

---

## 5. Functional Requirements

> **Priority legend:** P0 = Must have for launch | P1 = Should have | P2 = Nice to have

### 5.1 Watchlist Management

| ID | Feature | Description | Priority |
|---|---|---|---|
| F-01 | Add Stock | User can add a ticker symbol with market designation (IN/US) and a display name. Changes persist across sessions via localStorage. | P0 |
| F-02 | Remove Stock | User can delete a stock from the watchlist. Deletion takes effect immediately and is reflected in the chart. | P0 |
| F-03 | Edit Stock | User can rename or change the ticker of an existing entry without deleting and re-adding. | P1 |
| F-04 | Market Tagging | Each stock is tagged as either `IN` (Indian) or `US`. The tag is visually distinct in the chart and list views. | P0 |
| F-05 | Bulk Import | User can paste a list of tickers (comma-separated or one per line) to add multiple stocks at once. | P2 |
| F-06 | Persistence | The watchlist persists in the browser's `localStorage` so it survives page refreshes and session restarts. | P0 |

### 5.2 Data Fetching & Drawdown Calculation

| ID | Feature | Description | Priority |
|---|---|---|---|
| F-07 | Price Data Source | Fetch OHLC price data from a free/low-cost API. Recommended: Yahoo Finance (yfinance-compatible endpoints) for both IN (`.NS`/`.BO` suffix) and US tickers. | P0 |
| F-08 | Drawdown Calculation | `Drawdown = ((Current Price − Period High) / Period High) × 100`. Period high = highest closing price within the selected lookback window. | P0 |
| F-09 | Lookback Windows | Support five discrete periods: 1 Week, 1 Month, 3 Months, 1 Year, 3 Years. | P0 |
| F-10 | Refresh | Manual refresh button to re-fetch prices. Data timestamp is displayed so user knows how fresh the data is. | P0 |
| F-11 | Auto-Refresh | Optional: auto-refresh every N minutes (configurable, default off) during market hours. | P2 |
| F-12 | Error Handling | If a ticker fails to fetch (delisted, typo, API down), show a clear error state for that specific stock without breaking the rest of the dashboard. | P0 |

### 5.3 Visualisation & UI

| ID | Feature | Description | Priority |
|---|---|---|---|
| F-13 | Dual Bar Charts | Two horizontal bar charts on the same page, stacked vertically — **US Equities on top, Indian Equities below**. Each chart is fully independent: it has its own time-period slider, its own sort order (largest drawdown first), and changing one chart's slider has zero effect on the other. Both charts are always visible simultaneously; there are no tabs or toggles. | P0 |
| F-14 | Colour Coding | Bars are coloured by drawdown severity: 0–5% (light red), 5–20% (red), >20% (deep red). Stocks at or above their period high are shown in green. Colour scale is consistent across both charts so they remain directly comparable. | P0 |
| F-15 | Chart Headers | Each chart has a clear header: "🇺🇸 US Equities" and "🇮🇳 Indian Equities", with a live count of stocks tracked and the average drawdown for that market shown as a sub-label. | P0 |
| F-16 | Drawdown Labels | Percentage value is displayed at the end of each bar (e.g. −14.3%). | P0 |
| F-17 | Time Slider (per chart) | Each chart has its own dedicated slider with 5 discrete stops: `1W — 1M — 3M — 1Y — 3Y`. Default position: 1W. The two sliders are completely independent — moving one has no effect on the other. Sliding recalculates drawdown using cached data; no new API call is triggered. | P0 |
| F-18 | Sort Toggle | Default sort: largest drawdown first. Option to sort alphabetically or by ticker. | P1 |
| F-19 | Hover Tooltip | On hover over a bar: Company name, Ticker, Period High, Current Price, Drawdown %. | P1 |
| F-20 | Per-Market Summary | Above each chart, show that market's stats independently: stocks tracked, average drawdown, biggest dip, and count of stocks near their high (≤2% from peak). Lets the user compare Indian vs US market health at a glance. | P1 |

---

## 6. Non-Functional Requirements

| Attribute | Requirement |
|---|---|
| Performance | Initial data load for 40 tickers should complete in under 10 seconds on a standard broadband connection. |
| Platform | Runs in a desktop browser (Chrome / Edge / Firefox). No installation required. No mobile optimisation in v1.0. |
| Offline Mode | App should display cached data if network is unavailable, with a clear stale-data warning. |
| Data Privacy | No user data leaves the browser. All watchlist config stored in `localStorage`. No server, no account, no cloud sync. |
| Accessibility | Chart must have accessible text alternatives (ARIA labels on bars). Keyboard navigation for sliders. |
| Portability | The app should be a single self-contained HTML file (or minimal file bundle) that can be opened by double-clicking. No server required. |

---

## 7. UX & Interaction Design

### 7.1 Layout

Single-page application. No navigation menu. Three vertical zones — both charts always visible on the page:

1. **Header Zone** — App name, last-refresh timestamp, manual refresh button
2. **US Equities Chart Block** — Chart header ("🇺🇸 US Equities" with stock count and avg drawdown), its own independent 5-stop time slider (1W / 1M / 3M / 1Y / 3Y), and the horizontal bar chart below it. Watchlist edit icon in the block header.
3. **Indian Equities Chart Block** — Identical structure to the US block but for Indian stocks ("🇮🇳 Indian Equities"). Sits directly below the US block. Has its own independent slider with no linkage to the US slider whatsoever.

> The two sliders are mutually exclusive — moving one never affects the other. A user can, for example, view US stocks on a 1-month lookback while simultaneously viewing Indian stocks on a 3-year lookback.

### 7.2 Time Slider Behaviour

- Each chart has its own dedicated slider — **two sliders total on the page**, one per market
- 5 discrete snap positions per slider: `1W | 1M | 3M | 1Y | 3Y`
- Default on load: both sliders default to `1W` independently
- Moving one slider has **absolutely no effect** on the other slider or chart
- Changing a slider recalculates drawdown for that chart only using already-fetched data — no new API call
- Each slider's last-used position is stored in `localStorage` separately (`us_period` and `in_period`) and restored on next load

### 7.3 Watchlist Editor

- Accessible via a pencil/edit icon button — opens an inline panel or modal
- Shows existing stocks in a simple list with a delete (trash) icon per row
- At the bottom: text input for ticker symbol, dropdown for market (IN/US), text input for display name, and an Add button
- Changes are applied immediately; the relevant chart updates on close of the panel

### 7.4 Empty & Error States

- **Empty watchlist:** Show a friendly onboarding message with a prompt to add the first stock
- **API fetch failure (specific ticker):** Show the stock row with a red warning icon and "Data unavailable" instead of a bar
- **Total API failure:** Show a banner error with a retry button

---

## 8. Data Model

### Watchlist Entry (stored in `localStorage` as JSON array)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | UUID generated on add. Used as stable key. |
| `ticker` | `string` | Exchange-native ticker (e.g. `RELIANCE.NS`, `AAPL`). `.NS` or `.BO` appended automatically for Indian stocks. |
| `displayName` | `string` | User-friendly label shown on chart (e.g. "Reliance", "Apple") |
| `market` | `"IN" \| "US"` | Determines which chart the stock appears in |
| `addedAt` | ISO date string | Timestamp of when the stock was added |

### localStorage Keys

| Key | Value |
|---|---|
| `dipfinder_watchlist` | JSON array of all watchlist entries |
| `us_period` | Last selected period index for US chart (0–4) |
| `in_period` | Last selected period index for Indian chart (0–4) |

---

## 9. Technical Architecture

### 9.1 Recommended Stack

| Layer | Choice |
|---|---|
| Frontend | React (preferred) or plain HTML/JS for zero-build option. Single-file deployable strongly preferred. |
| Charts | Recharts or Chart.js — both support horizontal bar charts and are well-maintained. |
| Price Data API | Yahoo Finance via unofficial API (free, no key required). Endpoint: `query1.finance.yahoo.com`. Backup: Alpha Vantage free tier (requires API key, 25 req/day limit). |
| State Persistence | Browser `localStorage`. No backend, no database, no account system. |
| Deployment | Static host (GitHub Pages, Netlify, Vercel) or opened locally as a `file://` URL. |
| Build | Optional: Vite for dev convenience. Goal is a single compiled HTML file for portability. |

### 9.2 Indian Stock Ticker Conventions

- NSE stocks: append `.NS` to ticker (e.g. `RELIANCE` → `RELIANCE.NS`)
- BSE stocks: append `.BO` to ticker (e.g. `RELIANCE` → `RELIANCE.BO`)
- App should auto-suggest `.NS` first as NSE is more liquid
- User can override to `.BO` if needed

### 9.3 Drawdown Formula

```
drawdown_pct = ((current_price − period_high) / period_high) × 100

where:
  period_high = max(close_prices[ -lookback_days : today ])
  current_price = latest available closing price
```

- A result of **0%** means the stock is at its period high (no drawdown)
- **Negative values** indicate drawdown from the period high
- **Positive values** indicate the stock has made a new high within the period

### 9.4 Lookback Day Mapping

| Slider Label | Trading Days (approx) | Calendar Days (approx) |
|---|---|---|
| 1W | 5 | 7 |
| 1M | 21 | 30 |
| 3M | 63 | 90 |
| 1Y | 252 | 365 |
| 3Y | 756 | 1095 |

---

## 10. Release Plan

### v1.0 — MVP (Target: 2–3 weeks build)

- Watchlist management (add / delete / persist in localStorage)
- Yahoo Finance data fetch for both IN and US tickers
- Two independent horizontal bar charts (US on top, India below)
- Each chart has its own 5-position time slider (default 1W)
- Colour-coded bars by drawdown severity
- Drawdown % label at end of each bar
- Chart headers with market flag, stock count, avg drawdown
- Manual refresh with last-updated timestamp
- Per-ticker error state for failed fetches

### v1.1 — Polish (4–6 weeks after v1.0)

- Hover tooltips (period high, current price, drawdown %)
- Sort toggle (by drawdown, alphabetically)
- Edit stock entry (rename, change ticker)
- Per-market summary stats strip above each chart

### v2.0 — Future Consideration

- Auto-refresh during market hours
- Bulk ticker import (paste comma-separated list)
- Export watchlist + drawdown snapshot to CSV
- Price alert triggers (notify when drawdown exceeds threshold)
- Historical drawdown comparison (how does today's dip compare to past dips for this stock)

---

## 11. Open Questions

| # | Question | Notes |
|---|---|---|
| 1 | Should "current price" be the latest close or live intraday price? | Using latest close is simpler and avoids real-time API complexity. Recommend close for v1.0. |
| 2 | Yahoo Finance unofficial API has no SLA. Is a fallback (Alpha Vantage, Twelve Data) required for v1.0? | Decide based on reliability tolerance. |
| 3 | Should the 3Y window be available for recently-listed stocks? | Handle gracefully: show available history with a note if < 3 years of data exist. |
| 4 | Are preferred browser and OS requirements defined? | Currently assuming modern Chromium-based desktop browser. |
| 5 | Should the app support dark mode? | Dark mode is a common desktop preference; easy to add in v1.0 if desired. |

---

## 12. Appendix — Sample Drawdown Calculations

To validate the formula, here are three example calculations using a 1-month lookback:

| Stock | 1M High | Current Price | Drawdown | Interpretation |
|---|---|---|---|---|
| `RELIANCE.NS` | ₹2,850 | ₹2,280 | **−20.0%** | Significant dip — high attention |
| `AAPL` | $198 | $195 | **−1.5%** | Minimal pullback — near highs |
| `HDFCBANK.NS` | ₹1,720 | ₹1,650 | **−4.1%** | Mild correction — monitor |

---

*End of Document — Dip Finder PRD v1.0*
