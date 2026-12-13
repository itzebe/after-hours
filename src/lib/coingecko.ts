function baseUrl(): string {
  const plan = (process.env.COINGECKO_API_PLAN || "demo").toLowerCase();
  return plan === "pro" ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
}

type CacheEntry = { at: number; value: unknown };
const memory = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();

export class CoinGeckoError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function authHeaders(): Record<string, string> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) return {};
  const plan = (process.env.COINGECKO_API_PLAN || "demo").toLowerCase();
  return plan === "pro" ? { "x-cg-pro-api-key": key } : { "x-cg-demo-api-key": key };
}

export async function cgFetch<T>(path: string, revalidate = 60): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    headers: { accept: "application/json", ...authHeaders() },
    signal: AbortSignal.timeout(8000),
    next: { revalidate },
  });
  if (!res.ok) {
    throw new CoinGeckoError(res.status, `CoinGecko ${res.status} for ${path}`);
  }
  return (await res.json()) as T;
}

export async function memo<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const promise = fn()
    .then((value) => {
      memory.set(key, { at: Date.now(), value });
      return value;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

export interface SimplePrice {
  usd?: number;
  usd_24h_vol?: number;
  usd_market_cap?: number;
  usd_24h_change?: number;
}

export async function getSimplePrices(ids: string[]): Promise<Record<string, SimplePrice>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  return memo(`simple:${unique.sort().join(",")}`, 45_000, async () => {
    const out: Record<string, SimplePrice> = {};
    for (let i = 0; i < unique.length; i += 200) {
      const chunk = unique.slice(i, i + 200);
      const data = await cgFetch<Record<string, SimplePrice>>(
        `/simple/price?ids=${encodeURIComponent(chunk.join(","))}&vs_currencies=usd&include_24hr_vol=true&include_market_cap=true&include_24hr_change=true`,
        45
      );
      Object.assign(out, data);
    }
    return out;
  });
}

export async function getMarketChart(id: string, days: number): Promise<{ prices: [number, number][] }> {
  return memo(`chart:${id}:${days}`, 5 * 60_000, () =>
    cgFetch<{ prices: [number, number][] }>(
      `/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}${days > 1 ? "&interval=daily" : ""}`,
      300
    )
  );
}

export interface ExchangeRates {
  rates: Record<string, { name: string; unit: string; value: number; type: string }>;
}

export async function getExchangeRates(): Promise<ExchangeRates> {
  return memo("exchange_rates", 10 * 60_000, () => cgFetch<ExchangeRates>("/exchange_rates", 600));
}
