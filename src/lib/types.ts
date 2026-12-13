export type VenueKey = "xstock" | "backpack" | "ondo" | "bstocks" | "prestocks";

export interface VenueSnapshot {
  venue: string;
  venueKey: VenueKey;
  cgId: string;
  symbol: string;
  name: string;
  mint: string;
  decimals: number;
  image: string | null;
  price: number;
  volume: number;
  marketCap: number;
  change24h: number | null;
  liquidity: number;
  holders: number;
  jupPrice: number | null;
}

export interface ReferenceSnapshot {
  price: number | null;
  previousClose: number | null;
  currency: string;
  marketTime: number;
  exchange: string;
}

export interface CompanySnapshot {
  ticker: string;
  name: string;
  yahoo: string | null;
  kind: "public" | "private";
  sector: string;
  blurb: string;
  venues: VenueSnapshot[];
  reference?: ReferenceSnapshot;
}

export interface Universe {
  generatedAt: string;
  attribution: string;
  companies: CompanySnapshot[];
}

export interface ReferenceView {
  price: number | null;
  previousClose: number | null;
  currency: string;
  marketTime: number | null;
  exchange: string | null;
  isOpen: boolean;
  source: "live" | "snapshot" | "none";
}

export interface VenueView extends VenueSnapshot {
  livePrice: number;
  premium: number | null;
  priceSource: "live" | "snapshot";
  tradeable: boolean;
}

export interface CompanyView extends Omit<CompanySnapshot, "venues" | "reference"> {
  reference: ReferenceView;
  venues: VenueView[];
  best: VenueView | null;
  cheapest: VenueView | null;
  bestPremium: number | null;
  change24h: number | null;
}

export interface FxRates {
  base: "USD";
  rates: Record<string, number>;
  asOf: string;
  source: "live" | "fallback";
}

export interface MarketResponse {
  asOf: string;
  source: "live" | "mixed" | "snapshot";
  fx: FxRates;
  companies: CompanyView[];
}

export interface ChartPoint {
  t: number;
  token: number | null;
  reference: number | null;
  premium: number | null;
}

export interface StockDetail extends CompanyView {
  chart: ChartPoint[];
  chartDays: number;
  chartSource: "live" | "snapshot";
  asOf: string;
}

export interface QuoteResult {
  ticker: string;
  venueKey: VenueKey;
  venue: string;
  symbol: string;
  mint: string;
  decimals: number;
  usd: number;
  inAmount: string;
  outAmount: string;
  outTokens: number;
  effectivePrice: number;
  priceImpactPct: number;
  route: string[];
  premium: number | null;
  quoteResponse: unknown;
}

export interface Holding {
  ticker: string;
  name: string;
  venue: string;
  venueKey: VenueKey;
  kind: "public" | "private";
  symbol: string;
  mint: string;
  amount: number;
  price: number;
  valueUsd: number;
  premium: number | null;
}

export interface PortfolioResponse {
  owner: string;
  sol: number;
  solPrice: number;
  usdc: number;
  holdings: Holding[];
  totalUsd: number;
  asOf: string;
}
