import { getExchangeRates, memo } from "./coingecko";
import { SUPPORTED_CURRENCIES } from "./currencies";
import type { FxRates } from "./types";

export { SUPPORTED_CURRENCIES } from "./currencies";
export { convert, formatMoney } from "./money";

export async function getFx(): Promise<FxRates> {
  return memo("fx:usd", 10 * 60_000, async () => {
    try {
      const data = await getExchangeRates();
      const usd = data.rates?.usd?.value;
      if (!usd) throw new Error("missing usd rate");
      const rates: Record<string, number> = { USD: 1 };
      for (const { code } of SUPPORTED_CURRENCIES) {
        const r = data.rates[code.toLowerCase()];
        if (r?.value) rates[code] = r.value / usd;
      }
      return { base: "USD", rates, asOf: new Date().toISOString(), source: "live" } satisfies FxRates;
    } catch {
      return { base: "USD", rates: { USD: 1 }, asOf: new Date().toISOString(), source: "fallback" } satisfies FxRates;
    }
  });
}
