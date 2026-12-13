export const MIN_LIQUIDITY = 25_000;

export type VerdictTone = "good" | "warn" | "bad" | "neutral";

export interface Verdict {
  label: string;
  tone: VerdictTone;
  sentence: string;
}

export function premiumPct(tokenPrice: number | null | undefined, referencePrice: number | null | undefined): number | null {
  if (tokenPrice == null || referencePrice == null) return null;
  if (!Number.isFinite(tokenPrice) || !Number.isFinite(referencePrice) || referencePrice <= 0) return null;
  return (tokenPrice / referencePrice - 1) * 100;
}

export function isTradeable(liquidity: number): boolean {
  return liquidity >= MIN_LIQUIDITY;
}

export function verdict(premium: number | null, liquidity: number, kind: "public" | "private" = "public"): Verdict {
  if (kind === "private" || premium == null) {
    return {
      label: "Private market",
      tone: "neutral",
      sentence: "No public reference price. Venues price private shares independently.",
    };
  }
  if (!isTradeable(liquidity)) {
    return {
      label: "Thin market",
      tone: "warn",
      sentence: "Too little on-chain depth to trade at this price without moving it.",
    };
  }
  const abs = Math.abs(premium);
  const side = premium >= 0 ? "over" : "under";
  if (abs <= 0.5) {
    return { label: "Fair", tone: "good", sentence: "Within 0.5% of the last US close." };
  }
  if (abs <= 1.5) {
    return { label: "A little high", tone: "neutral", sentence: `You are paying ${abs.toFixed(2)}% ${side} the last US close.` };
  }
  if (abs <= 3) {
    return { label: "High", tone: "warn", sentence: `You are paying ${abs.toFixed(2)}% ${side} the last US close.` };
  }
  return { label: "Very high", tone: "bad", sentence: `You are paying ${abs.toFixed(2)}% ${side} the last US close.` };
}

export function bestVenue<T extends { premium: number | null; liquidity: number }>(venues: T[], minLiquidity = MIN_LIQUIDITY): T | null {
  const liquid = venues.filter((v) => v.premium != null && v.liquidity >= minLiquidity);
  const pool = liquid.length ? liquid : venues.filter((v) => v.premium != null);
  if (!pool.length) return null;
  return [...pool].sort((a, b) => (a.premium as number) - (b.premium as number))[0];
}

export function cheapestVenue<T extends { premium: number | null }>(venues: T[]): T | null {
  const priced = venues.filter((v) => v.premium != null);
  if (!priced.length) return null;
  return [...priced].sort((a, b) => (a.premium as number) - (b.premium as number))[0];
}

export function savingsPer100(bestPremium: number | null, otherPremium: number | null): number | null {
  if (bestPremium == null || otherPremium == null) return null;
  return ((otherPremium - bestPremium) / 100) * 100;
}

export function tokenAmount(usdAmount: number, price: number): number {
  if (!Number.isFinite(usdAmount) || !Number.isFinite(price) || price <= 0) return 0;
  return usdAmount / price;
}
