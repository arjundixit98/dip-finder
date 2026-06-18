# Dip Finder — Composite Dip Score Strategy

**Status:** Agreed, pre-implementation  
**Branch:** feature/dip-matrix-redesign

---

## Problem This Solves

The original app required picking one time period at a time (via a slider) and reading a bar chart to find discounted stocks. The redesign shows all periods simultaneously in a matrix, ranked by a single composite score — so you can make an allocation decision in seconds without switching between views.

---

## Period Set

| Period | Role |
|--------|------|
| 1W | Noise / short-term reversal zone |
| 1M | Weak signal, still reversal-prone |
| 3M | Quarter boundary — where reversal ends and momentum begins |
| 6M | Strong momentum zone |
| 1Y | 52-week high distance — strongest single signal |
| 3Y | Context only — not included in score |

**Why 3M was added:** Jegadeesh & Titman (1993) found 3M is the transition point from short-term reversal to momentum. It also maps naturally to an earnings quarter, which is a useful mental anchor.

**Why 3Y is display-only:** DeBondt & Thaler's long-term reversal effect plays out over 3–5 year *holding* periods, not as a short-term entry signal. Including it in a composite score for quick capital deployment is not well-supported by research. It is shown in the matrix as context — useful to eyeball whether a dip is structural or temporary — but carries zero weight in the score.

**Why 9M was skipped:** It sits between 6M and 1Y, is highly correlated with both, and doesn't map to a natural business cycle unit. Practitioners (including the Momentum Composite, Quant Investing) dropped it despite J&T testing it academically.

---

## Composite Score Formula

The score measures how deeply a stock is discounted, weighted by how reliable each period's signal is according to academic research.

```
dip(p) = max(drawdown_at_period_p, 0)   // clamp: only dips contribute, not gains

score = (w_1W  × dip(1W))
      + (w_1M  × dip(1M))
      + (w_3M  × dip(3M))
      + (w_6M  × dip(6M))
      + (w_1Y  × dip(1Y))
```

### Weights

| Period | Weight | Rationale |
|--------|--------|-----------|
| 1W | **5%** | Short-term reversal zone — often snaps back, treated as noise |
| 1M | **15%** | Weak signal, reversal-prone |
| 3M | **20%** | Quarter boundary, meaningful but not dominant |
| 6M | **25%** | Strong momentum zone per Jegadeesh & Titman |
| 1Y | **35%** | Strongest signal — the George & Hwang 52-week high effect |
| **Total** | **100%** | |

Weights sum to 1. A higher score = deeper/broader discount = higher ranked buying opportunity.

### Example

```
Stock A:  1W=-25%, 1M=-20%, 3M=-12%, 6M=-8%, 1Y=-4%, 3Y=+15%

score = 0.05×25 + 0.15×20 + 0.20×12 + 0.25×8 + 0.35×4
      = 1.25 + 3.0 + 2.4 + 2.0 + 1.4
      = 10.05
```

The 3Y drawdown (+15% — above 3Y high) contributes nothing to the score.

---

## Research Basis

### Jegadeesh & Titman (1993) — "Returns to Buying Winners and Selling Losers"
*Journal of Finance*

- Tested 3, 6, 9, and 12-month lookback × holding period combinations
- **12-month lookback is the strongest signal** (1.31% avg monthly return for winner-minus-loser)
- 6-month is the most widely used in practice
- Standard practice: **skip the most recent month** to avoid short-term reversal contaminating the momentum signal — this informed treating 1W as noise
- Does **not** cover 3Y

### George & Hwang (2004) — "The 52-Week High and Momentum Investing"
*Journal of Finance*

- "Nearness to the 52-week high" is a **stronger predictor of future returns than raw past return**
- Stocks far from their 1Y high are the best candidates for future outperformance
- Crucially: **these signals do not reverse long-term** — unlike short-term dips
- Directly maps to our drawdown-from-1Y-high calculation
- Does **not** cover 3Y

### Momentum Composite Indicator — Quant Investing
*Practitioner implementation*

- Equally weights 3M, 6M, and 9M price momentum into a single ranked score
- Informed our inclusion of 3M
- We diverged by dropping 9M (redundant) and adding 1Y per the academic evidence above

### DeBondt & Thaler (1985) — "Does the Stock Market Overreact?"
*Journal of Finance*

- Long-term losers (3–5 years) tend to outperform over the subsequent 3–5 years
- This is the contrarian/value effect — a different signal from the momentum effect above
- Requires a long holding period to play out — **not an entry signal for short-term capital deployment**
- Reason 3Y is display-only rather than scored

---

## UI Layout (agreed design)

### Page structure

1. **Header** — app name, refresh, last updated
2. **⚡ Top US Opportunities** — top 3 US stocks by composite score, one-line each showing deepest period dip and score dots
3. **⚡ Top Indian Opportunities** — same for IN
4. **US Equities matrix** — rows = US stocks, columns = 1W · 1M · 3M · 6M · 1Y · 3Y · Score, sorted by score descending
5. **Indian Equities matrix** — same for IN

### Matrix cell colour coding

| Drawdown | Colour |
|----------|--------|
| > 20% | Deep red |
| 10–20% | Red |
| 5–10% | Moderate red |
| 0–5% | Light red |
| 0% (at or above high) | Neutral / grey dash |

### Score dots

Score expressed as filled dots (●) 1–5 so it's scannable without reading a number. Based on score thresholds to be calibrated once real data is available.

---

## Open Questions

- [ ] Score dot thresholds — to be calibrated on real watchlist data during implementation
- [ ] Whether to expose weight sliders in the UI for user tuning, or keep weights fixed

---

*Sources linked above are the primary academic references. No financial advice implied.*
