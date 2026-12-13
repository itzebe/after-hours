import Link from "next/link";
import { universe } from "@/lib/universe";

export const metadata = {
  title: "How it works",
  description: "How After Hours compares tokenized stock venues on Solana, where the data comes from, and what to know before you buy.",
};

export default function HowItWorksPage() {
  const venueCount = universe.companies.reduce((n, c) => n + c.venues.length, 0);
  return (
    <div className="how-page">
      <section className="shell how-hero">
        <p className="eyebrow">How it works</p>
        <h1 className="how-title">A stock market that never closes. A price you can check.</h1>
        <p className="how-sub">
          After Hours is a comparison and execution layer for tokenized stocks on Solana. It answers one question
          clearly: of every version of this company trading right now, which one is the fairest liquid price?
        </p>
        <div className="how-meta">
          <span className="mono">{universe.companies.length} companies</span>
          <span className="mono">{venueCount} Solana venues</span>
          <span className="mono">Live CoinGecko data</span>
        </div>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">The problem</p>
            <h2 className="section-title">One company. Many tokens. Many prices.</h2>
          </div>
          <div className="how-copy">
            <p>
              Tokenization turned a single stock into a crowd of contracts. Apple might trade as an xStock, a Backpack
              Security, an Ondo token, or a bStock. They are all designed to track the same company, but they do not
              trade at the same price.
            </p>
            <p>
              The difference is usually small. Sometimes it is not. When the US market is closed, when a venue is thin,
              or when demand spikes, the gap can be worth real money. Most interfaces show you one token and one price.
              After Hours shows you the whole market.
            </p>
          </div>
        </div>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">The method</p>
            <h2 className="section-title">Compare, check depth, then route.</h2>
          </div>
          <div className="how-steps">
            <article>
              <span className="how-num mono">01</span>
              <h3>Compare every venue</h3>
              <p>
                We pull the live price, 24h volume and market cap for every tokenized version of the company from
                CoinGecko, then measure each one against the last US close.
              </p>
            </article>
            <article>
              <span className="how-num mono">02</span>
              <h3>Check the depth</h3>
              <p>
                A cheap token in a shallow market is not a bargain. We check Jupiter&apos;s live liquidity for each
                contract and only call a venue &ldquo;best&rdquo; when it has at least $25,000 of on-chain depth.
              </p>
            </article>
            <article>
              <span className="how-num mono">03</span>
              <h3>Route the trade</h3>
              <p>
                You enter a dollar amount. Jupiter returns a live USDC-to-token quote with the route, the price impact
                and the minimum you receive. Your wallet signs; the token lands in your account.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">The data</p>
            <h2 className="section-title">CoinGecko is the market layer.</h2>
            <p className="how-copy">
              CoinGecko covers the long tail: thousands of tokens across issuers and chains. After Hours maps the
              tokenized-stock venues on Solana to their CoinGecko IDs, then prices every version of the same company
              against the real market. The venue list is curated; the prices are live.
            </p>
          </div>
          <div className="data-table">
            <div className="data-row data-head mono">
              <span>Endpoint</span>
              <span>What it powers</span>
            </div>
            <div className="data-row">
              <span className="mono">/simple/price</span>
              <span>Live prices, 24h volume, market cap and 24h change for every venue token.</span>
            </div>
            <div className="data-row">
              <span className="mono">/coins/&#123;id&#125;/market_chart</span>
              <span>90 days of price history for the chart and the premium trend.</span>
            </div>
            <div className="data-row">
              <span className="mono">/exchange_rates</span>
              <span>USD cross-rates for the display currency selector.</span>
            </div>
          </div>
        </div>
        <p className="how-source mono">
          PRICES AND MARKET DATA BY <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">COINGECKO</a>.
          REFERENCE QUOTES BY YAHOO FINANCE. ROUTES AND DEX DEPTH BY <a href="https://jup.ag" target="_blank" rel="noreferrer">JUPITER</a>.
        </p>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">Solana</p>
            <h2 className="section-title">Real tokens, real wallet, real settlement.</h2>
          </div>
          <div className="how-copy">
            <p>
              Every venue in After Hours is an SPL token on Solana. The app reads your token accounts through a public
              RPC, builds a swap against the actual mint, and asks your wallet to sign. There is no custodial account and
              no server-side key.
            </p>
            <ul className="how-list">
              <li><span className="mono">WALLET</span> Phantom, Solflare and Backpack are detected in the browser.</li>
              <li><span className="mono">SWAP</span> USDC to the venue token through Jupiter&apos;s aggregator.</li>
              <li><span className="mono">SETTLEMENT</span> The transaction is confirmed on Solana mainnet.</li>
              <li><span className="mono">PORTFOLIO</span> Token balances are read directly from your wallet.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">The limits</p>
            <h2 className="section-title">What we don&apos;t do.</h2>
          </div>
          <div className="how-copy">
            <ul className="how-list">
              <li><span className="mono">NO CUSTODY</span> We never hold your tokens, your USDC or your keys.</li>
              <li><span className="mono">NO ADVICE</span> We show prices and premiums; we do not tell you what to buy.</li>
              <li><span className="mono">NO KYC</span> The app reads public chain data and routes a swap. Your wallet handles identity and signing.</li>
              <li><span className="mono">NO GUARANTEE</span> A tokenized stock is not a share. It may not be redeemable for the underlying asset.</li>
            </ul>
            <p className="how-copy">
              Tokenized stocks can be restricted in some jurisdictions. Liquidity can disappear. Premiums can widen.
              The reference quote may be delayed or unavailable. Always check the issuer&apos;s terms before trading.
            </p>
          </div>
        </div>
      </section>

      <section className="shell how-section">
        <div className="how-two">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="section-title">Questions, answered plainly.</h2>
          </div>
          <div className="faq">
            <details>
              <summary>Is this a brokerage?</summary>
              <p>No. After Hours is a non-custodial interface that compares tokenized stock venues and routes a swap through Jupiter. You keep custody of your wallet.</p>
            </details>
            <details>
              <summary>Why is the token price different from the stock price?</summary>
              <p>Tokenized stocks trade on their own markets. Supply, demand, liquidity and market hours can push the token above or below the last US close. That gap is the premium.</p>
            </details>
            <details>
              <summary>What does &ldquo;best venue&rdquo; mean?</summary>
              <p>It is the venue with the lowest premium among venues that have at least $25,000 of live Jupiter liquidity. We do not call a thin market &ldquo;best&rdquo; just because its price is low.</p>
            </details>
            <details>
              <summary>Do I need USDC?</summary>
              <p>Yes. The buy flow swaps USDC on Solana for the venue token. You can get USDC from any major exchange or a Solana wallet.</p>
            </details>
            <details>
              <summary>Can I use this outside the US?</summary>
              <p>The interface is available globally, but tokenized stocks are subject to issuer and regional restrictions. Check what is available in your jurisdiction.</p>
            </details>
            <details>
              <summary>Where does the data come from?</summary>
              <p>Token prices, volumes, market caps and history come from CoinGecko. Reference stock quotes come from Yahoo Finance. Swap routes and DEX depth come from Jupiter. Wallet balances come from a Solana RPC.</p>
            </details>
          </div>
        </div>
      </section>

      <section className="disclaimer-band">
        <div className="shell">
          <p className="mono">NOT INVESTMENT ADVICE</p>
          <p>
            Nothing on this page is a recommendation to buy or sell any asset. Tokenized stocks are not shares, may not
            be redeemable for the underlying asset, and may be restricted in your jurisdiction.
          </p>
          <p><Link href="/">Browse the market →</Link></p>
        </div>
      </section>
    </div>
  );
}
