"use client";

import Link from "next/link";
import { useState } from "react";
import { clockTime, compactNumber, compactUsd, displaySymbol, pct, timeAgo } from "@/lib/format";
import { verdict } from "@/lib/premium";
import type { StockDetail, VenueKey } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { BuyPanel } from "./BuyPanel";
import { useCurrency } from "./CurrencyProvider";
import { Logo } from "./Logo";
import { PremiumStamp } from "./PremiumStamp";
import { PriceChart } from "./PriceChart";
import { VenueTable } from "./VenueTable";

export function StockDetailClient({ detail }: { detail: StockDetail }) {
  const { format } = useCurrency();
  const [selected, setSelected] = useState<VenueKey>(detail.best?.venueKey ?? detail.venues[0]?.venueKey ?? "xstock");
  const best = detail.best;
  const v = verdict(detail.bestPremium, best?.liquidity ?? 0, detail.kind);
  const reference = detail.reference.price;
  const logo = detail.venues[0]?.image ?? null;
  const totalVolume = detail.venues.reduce((n, x) => n + x.volume, 0);
  const maxLiquidity = Math.max(...detail.venues.map((x) => x.liquidity), 0);
  const selectedVenue = detail.venues.find((x) => x.venueKey === selected) ?? best ?? detail.venues[0];
  const updatedAt = detail.chart.length ? detail.chart[detail.chart.length - 1].t : null;

  const select = (key: VenueKey) => {
    setSelected(key);
    if (typeof window !== "undefined" && window.innerWidth < 960) {
      document.getElementById("buy")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const marketLabel =
    detail.kind === "private" ? "Private market" : detail.reference.isOpen ? "US market open" : "US market closed";

  const shortVersion =
    detail.kind === "private"
      ? `This is a private company. ${detail.venues.length} venue${detail.venues.length === 1 ? "" : "s"} price it independently, so there is no single "real" price to compare against.`
      : `The fairest liquid price is on ${best?.venue ?? "no venue"} at ${best?.premium == null ? "an unknown premium" : pct(best.premium)} versus the last US close. ${v.label === "Fair" ? "That is close to the real stock." : v.label === "High" || v.label === "Very high" ? "That is a meaningful markup — consider waiting or using a smaller size." : "Check the venue depth before you trade."}`;

  return (
    <div className="detail">
      <section className="shell detail-hero">
        <div className="detail-hero-main">
          <Link href="/" className="back-link mono">← All stocks</Link>
          <div className="detail-title-row">
            <Logo src={logo} ticker={detail.ticker} size={54} />
            <div>
              <p className="eyebrow">{detail.sector} · {detail.ticker} · {detail.kind === "private" ? "PRIVATE" : "PUBLIC"}</p>
              <h1 className="detail-name">{detail.name}</h1>
            </div>
          </div>
          <p className="detail-blurb">{detail.blurb}</p>
          <div className="detail-price-row">
            <span className="detail-price mono">{reference != null ? format(reference) : selectedVenue ? format(selectedVenue.price) : "—"}</span>
            <div className="detail-price-meta">
              <span className="mono">{marketLabel}</span>
              <span className="mono">{detail.reference.marketTime ? `Last trade ${clockTime(detail.reference.marketTime)}` : "Reference unavailable"}</span>
            </div>
            <PremiumStamp premium={detail.bestPremium} tone={v.tone} label={detail.kind === "private" ? "Private" : undefined} title={v.sentence} />
          </div>
          <p className="detail-verdict">
            <b>{v.label}.</b> {v.sentence}{" "}
            {best ? (
              <>
                Best liquid venue: <b>{best.venue}</b> at <span className="mono">{pct(best.premium)}</span>.
              </>
            ) : null}
          </p>
          <div className="detail-stats">
            <div><span className="mono">{compactUsd(totalVolume)}</span><span>24h volume</span></div>
            <div><span className="mono">{compactUsd(maxLiquidity)}</span><span>best DEX depth</span></div>
            <div><span className="mono">{detail.venues.length}</span><span>Solana venues</span></div>
            <div><span className="mono">{compactNumber(best?.holders ?? 0)}</span><span>holders (best)</span></div>
          </div>
        </div>
        <aside className="detail-hero-side">
          <div className="side-card">
            <p className="eyebrow">The short version</p>
            <p className="side-lead">{shortVersion}</p>
            <ul className="side-list">
              <li><span className="mono">24/7</span> Tokenized prices keep moving when Wall Street is closed.</li>
              <li><span className="mono">USDC</span> You pay in USDC; your wallet signs the swap.</li>
              <li><span className="mono">SELF-CUSTODY</span> We never hold your tokens or your keys.</li>
            </ul>
            <p className="side-source mono">Prices by CoinGecko{updatedAt ? ` · Updated ${timeAgo(updatedAt)}` : ""}</p>
          </div>
        </aside>
      </section>

      <section className="shell detail-grid">
        <div className="chart-panel">
          <div className="chart-panel-head">
            <div>
              <p className="eyebrow">Price history</p>
              <h2 className="section-title">{displaySymbol(selectedVenue?.symbol, detail.ticker)} vs the real market</h2>
            </div>
            <p className="section-note">The gap is the premium. When it widens, you are paying more for the same exposure.</p>
          </div>
          <PriceChart
            points={detail.chart}
            symbol={displaySymbol(selectedVenue?.symbol, detail.ticker)}
            referenceLabel={detail.kind === "private" ? "No public reference" : `${detail.ticker} last close`}
            privateMarket={detail.kind === "private"}
          />
        </div>
        <BuyPanel detail={detail} selected={selected} onSelect={select} />
      </section>

      <div className="shell">
        <VenueTable detail={detail} selected={selected} onSelect={select} />
      </div>

      <section className="shell detail-explainer">
        <div className="section-head">
          <div>
            <p className="eyebrow">Read this before you buy</p>
            <h2 className="section-title">Three things to know.</h2>
          </div>
        </div>
        <div className="explainer-grid">
          <article>
            <span className="explainer-num mono">01</span>
            <h3>A token, not a share</h3>
            <p>Tokenized stocks are blockchain tokens designed to track a company. They are not the same as a brokerage share and may not be redeemable for the underlying asset. Read the issuer&apos;s terms.</p>
          </article>
          <article>
            <span className="explainer-num mono">02</span>
            <h3>The premium is real money</h3>
            <p>A 3% premium on a $1,000 trade is $30. Premiums can widen when the US market is closed, when liquidity is thin, or when a venue is under stress. We show the gap before you sign.</p>
          </article>
          <article>
            <span className="explainer-num mono">03</span>
            <h3>You keep custody</h3>
            <p>After Hours never holds your funds. You connect a Solana wallet, swap USDC for the token through Jupiter, and the token lands in your wallet. You can sell it the same way.</p>
          </article>
        </div>
        <div className="detail-disclaimer">
          <p className="mono">DATA</p>
          <p>
            Token prices, 24h volume, market caps and history by <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>. Reference quotes by Yahoo Finance. Routes and DEX depth by <a href="https://jup.ag" target="_blank" rel="noreferrer">Jupiter</a>. Solana wallet balances via public RPC. Nothing here is investment advice.
          </p>
          <p className="mono">VENUE: {selectedVenue ? `${VENUE_META[selectedVenue.venueKey].label} · ${VENUE_META[selectedVenue.venueKey].issuer}` : "—"}</p>
        </div>
      </section>
    </div>
  );
}
