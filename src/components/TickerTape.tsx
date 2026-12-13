"use client";

import Link from "next/link";
import { verdict } from "@/lib/premium";
import type { CompanyView } from "@/lib/types";
import { useCurrency } from "./CurrencyProvider";
import { PremiumStamp } from "./PremiumStamp";

export function TickerTape({ companies }: { companies: CompanyView[] }) {
  const { format } = useCurrency();
  const items = companies.filter((c) => c.reference.price != null || c.best).slice(0, 16);

  const group = (hidden: boolean) => (
    <div className="tape-group" aria-hidden={hidden || undefined}>
      {items.map((c) => {
        const price = c.reference.price ?? c.best?.price ?? null;
        const v = verdict(c.bestPremium, c.best?.liquidity ?? 0, c.kind);
        return (
          <Link className="tape-item" href={`/stock/${c.ticker}`} key={`${hidden ? "b" : "a"}-${c.ticker}`} tabIndex={hidden ? -1 : 0}>
            <span className="tape-ticker mono">{c.ticker}</span>
            <span className="tape-price mono">{price != null ? format(price) : "—"}</span>
            <PremiumStamp premium={c.bestPremium} tone={v.tone} small />
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="tape" aria-label="Live tokenized stock tape">
      <div className="shell tape-head">
        <span className="tape-live"><span className="live-dot" aria-hidden="true" /> LIVE</span>
        <span className="tape-note mono">PREMIUM VS LAST US CLOSE · COINGECKO</span>
      </div>
      <div className="tape-window">
        <div className="tape-track">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </div>
  );
}
