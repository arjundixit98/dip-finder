import { NextRequest, NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

interface TickerResult {
  ticker: string;
  timestamps?: number[];
  closes?: number[];
  currentPrice?: number;
  error?: string;
}

async function fetchTicker(ticker: string): Promise<TickerResult> {
  try {
    const period1 = new Date();
    period1.setFullYear(period1.getFullYear() - 3);

    const result = await yahooFinance.chart(
      ticker,
      { period1: period1.toISOString().split('T')[0], interval: '1d' },
      { validateResult: false }
    );

    if (!result || !result.quotes || result.quotes.length === 0) {
      return { ticker, error: 'No data returned' };
    }

    const validQuotes = result.quotes.filter((q) => q.close != null && q.close > 0);

    const timestamps = validQuotes.map((q) => Math.floor(new Date(q.date).getTime() / 1000));
    const closes = validQuotes.map((q) => q.adjclose ?? q.close ?? 0);
    const currentPrice = result.meta?.regularMarketPrice ?? closes[closes.length - 1] ?? 0;

    return { ticker, timestamps, closes, currentPrice };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ticker, error: msg };
  }
}

export async function POST(req: NextRequest) {
  let tickers: string[];

  try {
    const body = await req.json();
    tickers = body.tickers;
    if (!Array.isArray(tickers) || tickers.length === 0) {
      return NextResponse.json({ error: 'Invalid tickers' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const BATCH = 4;
  const results: TickerResult[] = [];

  for (let i = 0; i < tickers.length; i += BATCH) {
    const batch = tickers.slice(i, i + BATCH);
    const batchResults = await Promise.all(batch.map(fetchTicker));
    results.push(...batchResults);
    if (i + BATCH < tickers.length) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  return NextResponse.json(results);
}
