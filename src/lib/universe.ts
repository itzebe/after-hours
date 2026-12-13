import raw from "@/data/universe.json";
import type { CompanySnapshot, Universe } from "./types";

export const universe = raw as unknown as Universe;

export { VENUE_META } from "./venues";

export function getCompany(ticker: string): CompanySnapshot | undefined {
  return universe.companies.find((c) => c.ticker.toUpperCase() === ticker.toUpperCase());
}

export function allCgIds(): string[] {
  return [...new Set(universe.companies.flatMap((c) => c.venues.map((v) => v.cgId)))];
}

export function allMints(): string[] {
  return [...new Set(universe.companies.flatMap((c) => c.venues.map((v) => v.mint)))];
}

export function companiesByLiquidity(): CompanySnapshot[] {
  return [...universe.companies].sort((a, b) => {
    const la = Math.max(...a.venues.map((v) => v.liquidity), 0);
    const lb = Math.max(...b.venues.map((v) => v.liquidity), 0);
    return lb - la;
  });
}

export function venueByMint(mint: string) {
  for (const company of universe.companies) {
    const venue = company.venues.find((v) => v.mint === mint);
    if (venue) return { company, venue };
  }
  return null;
}

export function venueFor(ticker: string, venueKey: string) {
  const company = getCompany(ticker);
  if (!company) return null;
  const venue = company.venues.find((v) => v.venueKey === venueKey);
  if (!venue) return null;
  return { company, venue };
}
