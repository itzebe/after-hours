"use client";

import { Buffer } from "buffer";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { displaySymbol, tokenQty, usd } from "@/lib/format";
import { MIN_LIQUIDITY, verdict } from "@/lib/premium";
import type { QuoteResult, StockDetail, VenueKey } from "@/lib/types";
import { VENUE_META } from "@/lib/venues";
import { useCurrency } from "./CurrencyProvider";
import { PremiumStamp } from "./PremiumStamp";
import { useWallet } from "./WalletProvider";
import { WalletButton } from "./WalletButton";

type QuoteStatus = "idle" | "loading" | "ready" | "error";
type BuyStatus = "idle" | "signing" | "success" | "error";

export function BuyPanel({
  detail,
  selected,
  onSelect,
}: {
  detail: StockDetail;
  selected: VenueKey;
  onSelect: (key: VenueKey) => void;
}) {
  const { address, signAndSendTransaction } = useWallet();
  const { format } = useCurrency();
  const [amount, setAmount] = useState("50");
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [quoteStatus, setQuoteStatus] = useState<QuoteStatus>("idle");
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [usdc, setUsdc] = useState<number | null>(null);
  const [buyStatus, setBuyStatus] = useState<BuyStatus>("idle");
  const [buyError, setBuyError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  const venue = detail.venues.find((v) => v.venueKey === selected) ?? detail.best ?? detail.venues[0];
  const numericAmount = Number(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount >= 1 && numericAmount <= 100_000;
  const v = verdict(venue?.premium ?? null, venue?.liquidity ?? 0, detail.kind);

  const refreshBalance = useCallback(async () => {
    if (!address) {
      setUsdc(null);
      return;
    }
    try {
      const res = await fetch(`/api/portfolio?owner=${address}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      const data = await res.json();
      if (res.ok && typeof data.usdc === "number") setUsdc(data.usdc);
      else setUsdc(null);
    } catch {
      setUsdc(null);
    }
  }, [address]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load the wallet's USDC balance on mount
    refreshBalance();
  }, [refreshBalance]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- the quote panel mirrors the debounced Jupiter request */
    if (!validAmount) {
      setQuote(null);
      setQuoteStatus("idle");
      return;
    }
    const controller = new AbortController();
    setQuoteStatus("loading");
    setQuoteError(null);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/quote?ticker=${detail.ticker}&venue=${selected}&usd=${numericAmount}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "No quote available.");
        setQuote(data as QuoteResult);
        setQuoteStatus("ready");
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setQuote(null);
        setQuoteStatus("error");
        setQuoteError(e instanceof Error ? e.message : "No quote available.");
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [detail.ticker, numericAmount, selected, validAmount]);

  const insufficient = usdc != null && numericAmount > usdc;
  const canBuy = Boolean(address && quote && quoteStatus === "ready" && !insufficient && buyStatus !== "signing");

  const buy = async () => {
    if (!address || !quote) return;
    setBuyStatus("signing");
    setBuyError(null);
    setSignature(null);
    try {
      const res = await fetch("/api/swap", {
      signal: AbortSignal.timeout(30000),
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quoteResponse: quote.quoteResponse, userPublicKey: address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not build the transaction.");
      const { VersionedTransaction } = await import("@solana/web3.js");
      const tx = VersionedTransaction.deserialize(Buffer.from(data.swapTransaction, "base64"));
      const sig = await signAndSendTransaction(tx);
      setSignature(sig);
      setBuyStatus("success");
      window.setTimeout(refreshBalance, 2500);
    } catch (e) {
      setBuyStatus("error");
      setBuyError(e instanceof Error ? e.message : "The trade did not go through.");
    }
  };

  const cta = () => {
    if (!address) return <div className="buy-connect"><WalletButton /></div>;
    if (quoteStatus === "loading") return <button className="btn primary buy-cta" disabled>Getting a quote…</button>;
    if (quoteStatus === "error") return <button className="btn primary buy-cta" onClick={() => setAmount("25")}>Try $25 instead</button>;
    if (insufficient) {
      return (
        <a className="btn primary buy-cta" href="https://jup.ag/swap/SOL-USDC" target="_blank" rel="noreferrer">
          Add USDC to continue
        </a>
      );
    }
    if (buyStatus === "success") {
      return <button className="btn primary buy-cta" onClick={() => { setBuyStatus("idle"); setSignature(null); }}>Buy more</button>;
    }
    return (
      <button className="btn primary buy-cta" onClick={buy} disabled={!canBuy}>
        {buyStatus === "signing" ? "Confirm in your wallet…" : `Buy ${displaySymbol(venue?.symbol, detail.ticker)}`}
      </button>
    );
  };

  return (
    <aside className="buy" id="buy" aria-label={`Buy ${detail.name}`}>
      <div className="buy-head">
        <p className="eyebrow">Buy a slice</p>
        <h2 className="buy-title">{detail.name}</h2>
        <p className="buy-sub">Settled in USDC on Solana. No broker, no account.</p>
      </div>

      <div className="buy-venues" role="group" aria-label="Choose a venue">
        {detail.venues.map((item) => (
          <button
            key={item.venueKey}
            className={`buy-venue${item.venueKey === selected ? " active" : ""}`}
            onClick={() => onSelect(item.venueKey)}
            aria-pressed={item.venueKey === selected}
          >
            <span className="buy-venue-name">{VENUE_META[item.venueKey].short}</span>
            <span className="mono buy-venue-prem">{item.premium == null ? "—" : `${item.premium >= 0 ? "+" : ""}${item.premium.toFixed(2)}%`}</span>
            {item.venueKey === detail.best?.venueKey ? <span className="buy-venue-best">BEST</span> : null}
          </button>
        ))}
      </div>

      <label className="buy-amount">
        <span className="eyebrow">You pay</span>
        <div className="buy-input-wrap">
          <span className="buy-currency">$</span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value.replace(/[^0-9.]/g, ""));
              setBuyStatus("idle");
              setSignature(null);
            }}
            aria-label="Amount in US dollars"
          />
          <span className="buy-usdc mono">USDC</span>
        </div>
      </label>
      <div className="buy-presets">
        {[25, 50, 100, 250].map((n) => (
          <button key={n} className={amount === String(n) ? "active" : ""} onClick={() => { setAmount(String(n)); setBuyStatus("idle"); setSignature(null); }}>
            ${n}
          </button>
        ))}
      </div>

      <div className="buy-quote" aria-live="polite">
        {quoteStatus === "loading" ? (
          <div className="quote-skeleton">
            <span /><span /><span />
          </div>
        ) : quoteStatus === "error" ? (
          <p className="form-error">{quoteError}</p>
        ) : quote ? (
          <>
            <div className="buy-row">
              <span>You receive</span>
              <b className="mono">{tokenQty(quote.outTokens, venue?.decimals ?? 6)} {displaySymbol(quote.symbol, detail.ticker)}</b>
            </div>
            <div className="buy-row">
              <span>Effective price</span>
              <b className="mono">{format(quote.effectivePrice)}</b>
            </div>
            <div className="buy-row">
              <span>Effective premium</span>
              <PremiumStamp premium={quote.premium} tone={v.tone} label={detail.kind === "private" ? "Private" : undefined} title={v.sentence} small />
            </div>
            <div className="buy-row">
              <span>Price impact</span>
              <b className="mono">{quote.priceImpactPct.toFixed(2)}%</b>
            </div>
            <div className="buy-row">
              <span>Route</span>
              <b className="mono buy-route">{quote.route.length ? quote.route.join(" → ") : "Jupiter"}</b>
            </div>
          </>
        ) : (
          <p className="buy-idle">Enter an amount to see a live quote.</p>
        )}
      </div>

      {venue && venue.liquidity < MIN_LIQUIDITY ? (
        <p className="buy-warning">Thin liquidity: this venue has only {format(venue.liquidity)} of on-chain depth. A small trade can move the price.</p>
      ) : null}

      <div className="buy-wallet">
        {address ? (
          <>
            <span className="eyebrow">Wallet</span>
            <div className="buy-wallet-row">
              <span className="mono">{address.slice(0, 4)}…{address.slice(-4)}</span>
              <span className="mono">{usdc == null ? "USDC —" : `USDC ${usd(usdc)}`}</span>
            </div>
            {insufficient ? <p className="form-error">You need {usd(numericAmount - (usdc ?? 0))} more USDC.</p> : null}
          </>
        ) : (
          <>
            <span className="eyebrow">Wallet</span>
            <p className="buy-wallet-note">Connect a Solana wallet with USDC to buy.</p>
          </>
        )}
      </div>

      {cta()}

      {buyStatus === "signing" ? <p className="buy-status" aria-live="polite">Approve the transaction in your wallet. It usually confirms in a few seconds.</p> : null}
      {buyStatus === "error" ? <p className="form-error" role="alert">{buyError}</p> : null}
      {buyStatus === "success" && signature ? (
        <div className="buy-success" role="status">
          <p className="eyebrow">Confirmed</p>
          <p>You bought {quote ? tokenQty(quote.outTokens, venue?.decimals ?? 6) : ""} {displaySymbol(venue?.symbol, detail.ticker)}.</p>
          <a className="mono" href={`https://solscan.io/tx/${signature}`} target="_blank" rel="noreferrer">View on Solscan ↗</a>
          <Link className="mono" href="/portfolio">See your portfolio ↗</Link>
        </div>
      ) : null}

      <p className="buy-fine">
        Tokenized stocks are not shares. You may not be able to redeem them for the underlying asset. Prices can deviate, especially when the US market is closed. Not investment advice.
      </p>
    </aside>
  );
}
