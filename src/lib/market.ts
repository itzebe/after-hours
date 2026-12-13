import { getDailyCloses, getQuote } from "./yahoo";
import { getMarketChart, getSimplePrices, memo } from "./coingecko";
import { getFx } from "./fx";
import { bestVenue, cheapestVenue, premiumPct, isTradeable } from "./premium";
import { universe } from "./universe";
import type {
  ChartPoint,
  CompanySnapshot,
  CompanyView,
  FxRates,
  MarketResponse,
  ReferenceView,
  StockDetail,
  VenueView,
} from "./types";

function referenceFor(company: CompanySnapshot, live: Awaited<ReturnType<typeof getQuote>>): ReferenceView {
  if (live?.price != null) {
    return {
      price: live.price,
      previousClose: live.previousClose,
      currency: live.currency,
      marketTime: live.marketTime,
      exchange: live.exchange,
      isOpen: live.isOpen,
      source: "live",
    };
  }
  if (company.reference?.price != null) {
    return {
      price: company.reference.price,
      previousClose: company.reference.previousClose,
      currency: company.reference.currency || "USD",
      marketTime: company.reference.marketTime ?? null,
      exchange: company.reference.exchange ?? null,
      isOpen: false,
      source: "snapshot",
    };
  }
  return { price: null, previousClose: null, currency: "USD", marketTime: null, exchange: null, isOpen: false, source: "none" };
}

function buildCompany(
  company: CompanySnapshot,
  prices: Record<string, { usd?: number; usd_24h_vol?: number; usd_market_cap?: number; usd_24h_change?: number }>,
  liveRef: Awaited<ReturnType<typeof getQuote>>
): CompanyView {
  const reference = referenceFor(company, liveRef);
  const venues: VenueView[] = company.venues.map((v) => {
    const live = prices[v.cgId];
    const livePrice = live?.usd != null && live.usd > 0 ? live.usd : null;
    const price = livePrice ?? v.price;
    const premium = premiumPct(price, reference.price);
    return {
      ...v,
      price,
      livePrice: price,
      premium,
      priceSource: livePrice != null ? "live" : "snapshot",
      tradeable: isTradeable(v.liquidity),
      volume: live?.usd_24h_vol ?? v.volume,
      marketCap: live?.usd_market_cap ?? v.marketCap,
      change24h: live?.usd_24h_change ?? v.change24h,
    };
  });

  const best =
    company.kind === "private"
      ? [...venues].sort((a, b) => b.liquidity - a.liquidity)[0] ?? null
      : bestVenue(venues);
  const cheapest = company.kind === "private" ? best : cheapestVenue(venues);
  const change24h = best?.change24h ?? venues[0]?.change24h ?? null;

  return {
    ...company,
    reference,
    venues,
    best,
    cheapest,
    bestPremium: best?.premium ?? null,
    change24h,
  };
}

async function computeMarket(): Promise<MarketResponse> {
  const ids = [...new Set(universe.companies.flatMap((c) => c.venues.map((v) => v.cgId)))];
  const [pricesResult, fxResult] = await Promise.allSettled([getSimplePrices(ids), getFx()]);
  const prices = pricesResult.status === "fulfilled" ? pricesResult.value : {};
  const fx: FxRates =
    fxResult.status === "fulfilled"
      ? fxResult.value
      : { base: "USD", rates: { USD: 1 }, asOf: new Date().toISOString(), source: "fallback" };

  const refs = await Promise.all(
    universe.companies.map(async (c) => {
      if (!c.yahoo) return [c.ticker, null] as const;
      try {
        return [c.ticker, await getQuote(c.yahoo)] as const;
      } catch {
        return [c.ticker, null] as const;
      }
    })
  );
  const refMap = new Map(refs);

  const companies = universe.companies.map((c) => buildCompany(c, prices, refMap.get(c.ticker) ?? null));
  const totalVenues = companies.reduce((n, c) => n + c.venues.length, 0);
  const liveVenues = companies.reduce((n, c) => n + c.venues.filter((v) => v.priceSource === "live").length, 0);
  const source = liveVenues === 0 ? "snapshot" : liveVenues === totalVenues ? "live" : "mixed";

  return { asOf: new Date().toISOString(), source, fx, companies };
}

export function buildMarket(): Promise<MarketResponse> {
  return memo("market:v1", 30_000, computeMarket);
}

export function snapshotMarket(): MarketResponse {
  const companies = universe.companies.map((c) => buildCompany(c, {}, null));
  return {
    asOf: new Date().toISOString(),
    source: "snapshot",
    fx: { base: "USD", rates: { USD: 1 }, asOf: "", source: "fallback" },
    companies,
  };
}

function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

async function computeStockDetail(ticker: string, days: number): Promise<StockDetail | null> {
  const market = await buildMarket();
  const company = market.companies.find((c) => c.ticker.toUpperCase() === ticker.toUpperCase());
  if (!company) return null;

  const chartVenue = company.best ?? company.venues[0];
  const chartDays = Math.max(30, Math.min(days, 90));

  const [chartResult, refCloses] = await Promise.allSettled([
    getMarketChart(chartVenue.cgId, chartDays),
    company.yahoo ? getDailyCloses(company.yahoo, chartDays <= 30 ? "3mo" : "6mo") : Promise.resolve([]),
  ]);

  const tokenPrices = chartResult.status === "fulfilled" ? chartResult.value.prices ?? [] : [];
  const closes = refCloses.status === "fulfilled" ? refCloses.value : [];
  const closeByDay = new Map<string, number>();
  for (const c of closes) closeByDay.set(dayKey(c.t), c.p);

  let lastRef: number | null = null;
  const chart: ChartPoint[] = [];
  for (const [t, p] of tokenPrices) {
    const key = dayKey(t);
    const ref: number | null = closeByDay.get(key) ?? lastRef;
    if (ref != null) lastRef = ref;
    chart.push({ t, token: p, reference: ref ?? null, premium: premiumPct(p, ref) });
  }

  return {
    ...company,
    chart,
    chartDays,
    chartSource: tokenPrices.length ? (closes.length ? "live" : "snapshot") : "snapshot",
    asOf: market.asOf,
  };
}

export function buildStockDetail(ticker: string, days = 90): Promise<StockDetail | null> {
  return memo(`detail:${ticker.toUpperCase()}:${days}`, 30_000, () => computeStockDetail(ticker, days));
}
