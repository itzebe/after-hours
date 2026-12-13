"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { displaySymbol, shortAddress, tokenQty } from "@/lib/format";
import { verdict } from "@/lib/premium";
import type { CompanyView, Holding, PortfolioResponse } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { useCurrency } from "./CurrencyProvider";
import { Logo } from "./Logo";
import { PremiumStamp } from "./PremiumStamp";
import { useWallet } from "./WalletProvider";
import { WalletButton } from "./WalletButton";

type Status = "idle" | "loading" | "ready" | "error";

export function PortfolioClient({ companies }: { companies: CompanyView[] }) {
  const { address } = useWallet();
  const { format } = useCurrency();
  const [data, setData] = useState<PortfolioResponse | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const load = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- the portfolio view mirrors an external wallet request */
    if (!address) {
      setData(null);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    setError(null);
    fetch(`/api/portfolio?owner=${address}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]), cache: "no-store" })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Could not read this wallet.");
        return body as PortfolioResponse;
      })
      .then((body) => {
        setData(body);
        setStatus("ready");
      })
      .catch((e) => {
        if ((e as Error).name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Could not read this wallet.");
        setStatus("error");
      });
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => controller.abort();
  }, [address, tick]);

  const logoFor = (holding: Holding) => companies.find((c) => c.ticker === holding.ticker)?.venues[0]?.image ?? null;

  if (!address) {
    return (
      <div className="portfolio">
        <section className="shell portfolio-hero">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h1 className="portfolio-title">Your slices, in one place.</h1>
            <p className="portfolio-sub">
              Connect a Solana wallet to see every tokenized stock you hold, what it is worth, and whether it is
              trading at a premium.
            </p>
            <WalletButton />
          </div>
          <div className="portfolio-preview">
            <p className="eyebrow">What you&apos;ll see</p>
            <ul className="side-list">
              <li><span className="mono">VALUE</span> Every holding in your display currency.</li>
              <li><span className="mono">PREMIUM</span> Whether each token is above or below the real market.</li>
              <li><span className="mono">VENUE</span> Which issuer and contract you actually hold.</li>
            </ul>
            <p className="mono portfolio-note">READ-ONLY · WE NEVER ASK FOR YOUR SEED PHRASE</p>
          </div>
        </section>
        <section className="shell portfolio-empty-market">
          <p className="eyebrow">Start here</p>
          <h2 className="section-title">Buy your first slice.</h2>
          <div className="portfolio-suggestions">
            {companies.slice(0, 4).map((c) => (
              <Link key={c.ticker} href={`/stock/${c.ticker}`} className="suggestion">
                <Logo src={c.venues[0]?.image} ticker={c.ticker} size={30} />
                <span>{c.name}</span>
                <span className="mono">{c.ticker}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="portfolio">
      <section className="shell portfolio-hero connected">
        <div>
          <p className="eyebrow">Portfolio · {shortAddress(address, 4)}</p>
          <h1 className="portfolio-title">Your slices.</h1>
          <p className="portfolio-sub">Live token balances from Solana. Prices from CoinGecko.</p>
          <div className="portfolio-actions">
            <button className="btn" onClick={load} disabled={status === "loading"}>
              {status === "loading" ? "Refreshing…" : "Refresh"}
            </button>
            <a className="btn" href={`https://solscan.io/account/${address}`} target="_blank" rel="noreferrer">
              View wallet ↗
            </a>
          </div>
        </div>
        <div className="portfolio-total">
          <p className="eyebrow">Total value</p>
          <p className="portfolio-total-value mono">{data ? format(data.totalUsd) : "—"}</p>
          <p className="portfolio-total-sub mono">
            {data ? `${data.holdings.length} tokenized ${data.holdings.length === 1 ? "stock" : "stocks"} · ${format(data.usdc)} USDC · ${tokenQty(data.sol, 4)} SOL` : "Reading your wallet…"}
          </p>
        </div>
      </section>

      {status === "loading" && !data ? (
        <section className="shell">
          <div className="portfolio-skeleton">
            <span /><span /><span /><span />
          </div>
        </section>
      ) : status === "error" ? (
        <section className="shell">
          <div className="empty-state">
            <h2>We couldn&apos;t read this wallet.</h2>
            <p>{error}</p>
            <button className="btn primary" onClick={load}>Try again</button>
          </div>
        </section>
      ) : data && data.holdings.length === 0 ? (
        <section className="shell">
          <div className="empty-state">
            <h2>No tokenized stocks yet.</h2>
            <p>Your wallet has {format(data.usdc)} USDC and {tokenQty(data.sol, 4)} SOL, but no tokens from the After Hours universe.</p>
            <Link className="btn primary" href="/">Browse the market</Link>
          </div>
        </section>
      ) : data ? (
        <section className="shell portfolio-holdings">
          <div className="section-head compact">
            <div>
              <p className="eyebrow">Holdings</p>
              <h2 className="section-title">What you own.</h2>
            </div>
            <p className="section-note">Premium is measured against the last US close. Private companies have no public reference.</p>
          </div>
          <div className="table-wrap">
            <table className="holding-table">
              <thead>
                <tr>
                  <th scope="col">Company</th>
                  <th scope="col">Venue</th>
                  <th scope="col" className="num">Amount</th>
                  <th scope="col" className="num">Price</th>
                  <th scope="col" className="num">Value</th>
                  <th scope="col" className="num">Premium</th>
                  <th scope="col"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {data.holdings.map((h) => {
                  const v = verdict(h.premium, 100_000, companies.find((c) => c.ticker === h.ticker)?.kind ?? "public");
                  return (
                    <tr key={`${h.ticker}-${h.mint}`}>
                      <td data-label="Company">
                        <Link href={`/stock/${h.ticker}`} className="table-company">
                          <Logo src={logoFor(h)} ticker={h.ticker} size={32} />
                          <span>
                            <span className="table-name">{h.name}</span>
                            <span className="table-sub mono">{h.ticker} · {displaySymbol(h.symbol, h.ticker)}</span>
                          </span>
                        </Link>
                      </td>
                      <td data-label="Venue"><span className="mono">{VENUE_META[h.venueKey].short}</span></td>
                      <td className="num mono" data-label="Amount">{tokenQty(h.amount, 6)}</td>
                      <td className="num mono" data-label="Price">{format(h.price)}</td>
                      <td className="num mono" data-label="Value">{format(h.valueUsd)}</td>
                      <td className="num" data-label="Premium"><PremiumStamp premium={h.premium} tone={v.tone} label={h.kind === "private" ? "Private" : undefined} small /></td>
                      <td className="num" data-label=""><Link href={`/stock/${h.ticker}`} className="table-go" aria-label={`Open ${h.name}`}>↗</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="portfolio-foot">
            <div><p className="eyebrow">USDC</p><p className="mono">{format(data.usdc)}</p></div>
            <div><p className="eyebrow">SOL</p><p className="mono">{tokenQty(data.sol, 4)} · {format(data.sol * data.solPrice)}</p></div>
            <div><p className="eyebrow">Updated</p><p className="mono">{new Date(data.asOf).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</p></div>
          </div>
          <p className="table-note mono">BALANCES FROM SOLANA RPC · PRICES BY COINGECKO · NOT INVESTMENT ADVICE</p>
        </section>
      ) : null}
    </div>
  );
}
