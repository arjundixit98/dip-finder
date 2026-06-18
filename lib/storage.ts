import { WatchlistEntry, Period, PERIODS } from './types';
import { DEFAULT_WATCHLIST } from './defaults';

const WATCHLIST_KEY = 'dipfinder_watchlist';
const US_PERIOD_KEY = 'us_period';
const IN_PERIOD_KEY = 'in_period';

export function loadWatchlist(): WatchlistEntry[] {
  if (typeof window === 'undefined') return DEFAULT_WATCHLIST;
  try {
    const raw = localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return DEFAULT_WATCHLIST;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_WATCHLIST;
    return parsed as WatchlistEntry[];
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

export function saveWatchlist(watchlist: WatchlistEntry[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
}

export function loadPeriod(market: 'US' | 'IN'): Period {
  if (typeof window === 'undefined') return '1W';
  try {
    const key = market === 'US' ? US_PERIOD_KEY : IN_PERIOD_KEY;
    const raw = localStorage.getItem(key);
    if (!raw) return '1W';
    const idx = parseInt(raw, 10);
    if (Number.isInteger(idx) && idx >= 0 && idx < PERIODS.length) {
      return PERIODS[idx];
    }
    return '1W';
  } catch {
    return '1W';
  }
}

export function savePeriod(market: 'US' | 'IN', period: Period): void {
  if (typeof window === 'undefined') return;
  const key = market === 'US' ? US_PERIOD_KEY : IN_PERIOD_KEY;
  const idx = PERIODS.indexOf(period);
  localStorage.setItem(key, String(idx));
}
