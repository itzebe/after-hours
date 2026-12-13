"use client";

import { compactUsd, compactNumber, displaySymbol } from "@/lib/format";
import { verdict } from "@/lib/premium";
import type { StockDetail, VenueKey } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { useCurrency } from "./CurrencyProvider";
import { PremiumStamp } from "./PremiumStamp";

export function VenueTable({
  detail,
  selected,
  onSelect,
}: {
  detail: StockDetail;
  selected: VenueKey;
  onSelect: (key: VenueKey) => void;
}) {
  const { format } = useCurrency();
  return (
    <section className="venue-section" aria-label="Venue comparison">
      <div className="section-head compact">
        <div>
          <p className="eyebrow">Same stock, different token</p>
          <h2 className="section-title">Every Solana venue, side by side.</h2>
        </div>
        <p className="section-note">
          Premium is measured against the last US close. DEX depth is live Jupiter liquidity. A low price in a thin market is not a bargain.
        </p>
      </div>
      <div className="table-wrap">
        <table className="venue-table">
          <thead>
            <tr>
              <th scope="col">Venue</th>
              <th scope="col">Token</th>
              <th scope="col" className="num">Price</th>
              <th scope="col" className="num">Premium</th>
              <th scope="col" className="num hide-sm">24h volume</th>
              <th scope="col" className="num hide-sm">DEX depth</th>
              <th scope="col" className="num hide-sm">Holders</th>
              <th scope="col"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {detail.venues.map((venue) => {
              const v = verdict(venue.premium, venue.liquidity, detail.kind);
              const isSelected = venue.venueKey === selected;
              return (
                <tr key={venue.venueKey} className={isSelected ? "is-selected" : ""}>
                  <td data-label="Venue">
                    <div className="venue-cell">
                      <span className="venue-name">{venue.venue}</span>
                      {venue.venueKey === detail.best?.venueKey ? <span className="best-tag">BEST</span> : null}
                    </div>
                    <span className="venue-issuer mono">{VENUE_META[venue.venueKey].issuer}</span>
                  </td>
                  <td data-label="Token"><span className="mono">{displaySymbol(venue.symbol, detail.ticker)}</span></td>
                  <td className="num mono" data-label="Price">{format(venue.price)}</td>
                  <td className="num" data-label="Premium"><PremiumStamp premium={venue.premium} tone={v.tone} label={detail.kind === "private" ? "Private" : undefined} title={v.sentence} small /></td>
                  <td className="num mono hide-sm" data-label="24h volume">{compactUsd(venue.volume)}</td>
                  <td className="num mono hide-sm" data-label="DEX depth">{compactUsd(venue.liquidity)}</td>
                  <td className="num mono hide-sm" data-label="Holders">{compactNumber(venue.holders)}</td>
                  <td className="num" data-label="Action">
                    <button className={`select-venue${isSelected ? " active" : ""}`} onClick={() => onSelect(venue.venueKey)}>
                      {isSelected ? "Selected" : "Select"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="venue-foot">
        <p className="mono">Prices by CoinGecko · DEX depth by Jupiter · Premium vs last US close</p>
        <p className="mono">{detail.kind === "private" ? "Private company: venues price shares independently; there is no public reference." : "Premium can widen when US markets are closed."}</p>
      </div>
      {selected ? (
        <p className="venue-selected-note">
          <span className="mono">{VENUE_META[selected].label}</span> — {VENUE_META[selected].note}
        </p>
      ) : null}
    </section>
  );
}
