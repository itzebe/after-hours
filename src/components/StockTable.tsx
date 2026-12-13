"use client";

import Link from "next/link";
import { compactUsd, displaySymbol } from "@/lib/format";
import { verdict } from "@/lib/premium";
import type { CompanyView } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { useCurrency } from "./CurrencyProvider";
import { Logo } from "./Logo";
import { PremiumStamp } from "./PremiumStamp";

export function StockTable({ companies }: { companies: CompanyView[] }) {
  const { format } = useCurrency();
  const rows = [...companies].sort((a, b) => (b.best?.marketCap ?? 0) - (a.best?.marketCap ?? 0));

  return (
    <div className="table-wrap stock-table-wrap">
      <table className="stock-table">
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col" className="num">Real price</th>
            <th scope="col">Best token</th>
            <th scope="col" className="num">Premium</th>
            <th scope="col" className="num hide-sm">DEX depth</th>
            <th scope="col" className="num hide-sm">24h volume</th>
            <th scope="col"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((company) => {
            const best = company.best;
            const v = verdict(company.bestPremium, best?.liquidity ?? 0, company.kind);
            const price = company.reference.price ?? best?.price ?? null;
            return (
              <tr key={company.ticker}>
                <td data-label="Company">
                  <Link href={`/stock/${company.ticker}`} className="table-company">
                    <Logo src={company.venues[0]?.image} ticker={company.ticker} size={32} />
                    <span>
                      <span className="table-name">{company.name}</span>
                      <span className="table-sub mono">{company.ticker} · {company.kind === "private" ? "Private" : company.sector}</span>
                    </span>
                  </Link>
                </td>
                <td className="num mono" data-label="Real price">
                  {price != null ? format(price) : "—"}
                  <span className="table-market">{company.kind === "private" ? "private" : company.reference.isOpen ? "open" : "closed"}</span>
                </td>
                <td data-label="Best token">
                  {best ? (
                    <span className="table-best">
                      <span className="mono">{displaySymbol(best.symbol, company.ticker)}</span>
                      <span className="table-sub">{VENUE_META[best.venueKey].short}</span>
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="num" data-label="Premium"><PremiumStamp premium={company.bestPremium} tone={v.tone} label={company.kind === "private" ? "Private" : undefined} title={v.sentence} small /></td>
                <td className="num mono hide-sm" data-label="DEX depth">{best ? compactUsd(best.liquidity) : "—"}</td>
                <td className="num mono hide-sm" data-label="24h volume">{best ? compactUsd(best.volume) : "—"}</td>
                <td className="num" data-label="">
                  <Link href={`/stock/${company.ticker}`} className="table-go" aria-label={`Open ${company.name}`}>↗</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
