"use client";

import Link from "next/link";
import { compactUsd, displaySymbol, pct } from "@/lib/format";
import { verdict } from "@/lib/premium";
import type { CompanyView } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { useCurrency } from "./CurrencyProvider";
import { Logo } from "./Logo";
import { PremiumStamp } from "./PremiumStamp";

export function StockCard({ company }: { company: CompanyView }) {
  const { format } = useCurrency();
  const best = company.best;
  const ref = company.reference.price;
  const price = ref ?? best?.price ?? null;
  const v = verdict(company.bestPremium, best?.liquidity ?? 0, company.kind);
  const label = company.kind === "private" ? "Private market" : company.reference.isOpen ? "Market open" : "Last US close";
  const logo = company.venues[0]?.image ?? null;

  return (
    <Link
      href={`/stock/${company.ticker}`}
      className="stock-card"
      aria-label={`${company.name}, ${company.ticker}. ${v.label}. Best venue ${best?.venue ?? "none"}.`}
    >
      <div className="stock-card-top">
        <Logo src={logo} ticker={company.ticker} size={38} />
        <div className="stock-id">
          <span className="mono stock-ticker">{company.ticker}</span>
          <span className="stock-sector">{company.sector}</span>
        </div>
        <PremiumStamp premium={company.bestPremium} tone={v.tone} label={company.kind === "private" ? "Private" : undefined} title={v.sentence} />
      </div>
      <h3 className="stock-name">{company.name}</h3>
      <div className="stock-price-row">
        <span className="stock-price mono">{price != null ? format(price) : "—"}</span>
        <span className="stock-price-label">{label}</span>
      </div>
      <div className="venue-mini" aria-label="Venue premiums">
        {company.venues.slice(0, 3).map((venue) => (
          <span key={venue.venueKey} className={`venue-mini-item${venue.venueKey === best?.venueKey ? " is-best" : ""}`}>
            <span>{VENUE_META[venue.venueKey].short}</span>
            <b className="mono">{company.kind === "private" ? format(venue.price) : pct(venue.premium)}</b>
          </span>
        ))}
      </div>
      <div className="stock-card-foot">
        <span className="mono">{displaySymbol(best?.symbol, company.ticker)}</span>
        <span className="mono">{compactUsd(best?.volume)} 24h</span>
        <span className="stock-go" aria-hidden="true">↗</span>
      </div>
    </Link>
  );
}
