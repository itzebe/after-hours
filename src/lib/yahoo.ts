export interface YahooQuote {
  price: number | null;
  previousClose: number | null;
  currency: string;
  marketTime: number | null;
  exchange: string | null;
  isOpen: boolean;
}

interface YahooChartResponse {
  chart: {
    result?: Array<{
      meta: {
        currency?: string;
        symbol?: string;
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        regularMarketTime?: number;
        fullExchangeName?: string;
        currentTradingPeriod?: {
          regular?: { start?: number; end?: number };
        };
      };
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: Array<number | null> }> };
    }>;
    error?: unknown;
  };
}

const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; AfterHours/1.0)" };

async function chart(symbol: string, range: string, interval: string): Promise<YahooChartResponse | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`,
      { headers: HEADERS, signal: AbortSignal.timeout(8000), next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    return (await res.json()) as YahooChartResponse;
  } catch {
    return null;
  }
}

export async function getQuote(symbol: string): Promise<YahooQuote | null> {
  const data = await chart(symbol, "1d", "1d");
  const meta = data?.chart?.result?.[0]?.meta;
  if (!meta) return null;
  const now = Math.floor(Date.now() / 1000);
  const regular = meta.currentTradingPeriod?.regular;
  const isOpen = Boolean(regular?.start && regular?.end && now >= regular.start && now <= regular.end);
  return {
    price: meta.regularMarketPrice ?? null,
    previousClose: meta.chartPreviousClose ?? null,
    currency: meta.currency ?? "USD",
    marketTime: meta.regularMarketTime ? meta.regularMarketTime * 1000 : null,
    exchange: meta.fullExchangeName ?? null,
    isOpen,
  };
}

export interface DailyClose {
  t: number;
  p: number;
}

export async function getDailyCloses(symbol: string, range = "3mo"): Promise<DailyClose[]> {
  const data = await chart(symbol, range, "1d");
  const result = data?.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];
  const out: DailyClose[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const p = closes[i];
    if (typeof p === "number" && Number.isFinite(p)) out.push({ t: timestamps[i] * 1000, p });
  }
  return out;
}
