import type { FxRates } from "./types";

export function convert(amountUsd: number, code: string, fx: FxRates): number {
  return amountUsd * (fx.rates[code] ?? 1);
}

export function formatMoney(amountUsd: number | null | undefined, code: string, fx: FxRates, digits = 2): string {
  if (amountUsd == null || !Number.isFinite(amountUsd)) return "—";
  const value = convert(amountUsd, code, fx);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${value.toFixed(digits)} ${code}`;
  }
}
