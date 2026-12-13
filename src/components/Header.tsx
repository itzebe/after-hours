"use client";

import Link from "next/link";
import { useCurrency } from "./CurrencyProvider";
import { WalletButton } from "./WalletButton";

export function Header() {
  const { currency, setCurrency, currencies } = useCurrency();
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="wordmark" aria-label="After Hours home">
          <span className="mark" aria-hidden="true" />
          <span className="wordmark-text">After Hours</span>
          <span className="wordmark-sub">SOLANA</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          <Link href="/">Stocks</Link>
          <Link href="/portfolio">Portfolio</Link>
          <Link href="/how-it-works">How it works</Link>
        </nav>
        <div className="header-actions">
          <label className="currency">
            <span className="sr-only">Display currency</span>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </label>
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
