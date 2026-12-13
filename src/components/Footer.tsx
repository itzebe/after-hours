import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <p className="footer-word">After Hours</p>
          <p className="footer-tag">The stock market, after it closes.</p>
          <p className="footer-built mono">BUILT ON SOLANA</p>
        </div>
        <div className="footer-col">
          <p className="eyebrow">Product</p>
          <Link href="/">All stocks</Link>
          <Link href="/portfolio">Portfolio</Link>
          <Link href="/how-it-works">How it works</Link>
        </div>
        <div className="footer-col">
          <p className="eyebrow">Data</p>
          <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">CoinGecko API</a>
          <a href="https://jup.ag" target="_blank" rel="noreferrer">Jupiter</a>
          <a href="https://finance.yahoo.com" target="_blank" rel="noreferrer">Yahoo Finance</a>
        </div>
        <div className="footer-col">
          <p className="eyebrow">On Solana</p>
          <a href="https://solana.com" target="_blank" rel="noreferrer">Solana</a>
          <a href="https://solscan.io" target="_blank" rel="noreferrer">Solscan</a>
          <a href="https://phantom.app" target="_blank" rel="noreferrer">Phantom</a>
        </div>
      </div>
      <div className="shell footer-legal">
        <p>
          Token prices, volumes and market caps by <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>. Reference quotes by Yahoo Finance. Solana routes by Jupiter. Not affiliated with any issuer.
        </p>
        <p>
          Tokenized stocks are not available to everyone, may not be redeemable for shares, and can trade at a premium or discount to the underlying market. Nothing here is investment advice.
        </p>
        <p className="mono">© 2026 After Hours · Built for the CoinGecko × Superteam Long Tail hackathon</p>
      </div>
    </footer>
  );
}
