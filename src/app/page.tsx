import Link from "next/link";
import { LiveRefresh } from "@/components/LiveRefresh";
import { Search } from "@/components/Search";
import { StockCard } from "@/components/StockCard";
import { StockTable } from "@/components/StockTable";
import { TickerTape } from "@/components/TickerTape";
import { timeAgo } from "@/lib/format";
import { buildMarket, snapshotMarket } from "@/lib/market";
import { MIN_LIQUIDITY } from "@/lib/premium";
import type { CompanyView, VenueView } from "@/lib/types";

export const revalidate = 30;

interface Spread {
  company: CompanyView;
  cheapest: VenueView;
  priciest: VenueView;
  spread: number;
}

export default async function HomePage() {
  let market;
  try {
    market = await buildMarket();
  } catch {
    market = snapshotMarket();
  }

  const companies = market.companies;
  const featured = [...companies].sort((a, b) => (b.best?.marketCap ?? 0) - (a.best?.marketCap ?? 0)).slice(0, 8);
  const totalVenues = companies.reduce((n, c) => n + c.venues.length, 0);

  const spreads: Spread[] = [];
  for (const company of companies) {
    const liquid = company.venues.filter((v) => v.premium != null && v.liquidity >= MIN_LIQUIDITY);
    if (liquid.length < 2) continue;
    const sorted = [...liquid].sort((a, b) => (a.premium as number) - (b.premium as number));
    spreads.push({
      company,
      cheapest: sorted[0],
      priciest: sorted[sorted.length - 1],
      spread: (sorted[sorted.length - 1].premium as number) - (sorted[0].premium as number),
    });
  }
  const biggest = spreads.sort((a, b) => b.spread - a.spread)[0];
  const searchCompanies = companies.map((c) => ({ ticker: c.ticker, name: c.name, sector: c.sector, kind: c.kind }));

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-main">
            <p className="eyebrow hero-kicker">
              <span className="live-dot" aria-hidden="true" />
              LIVE ON SOLANA · {companies.length} COMPANIES · {totalVenues} VENUES
            </p>
            <h1 className="hero-title">
              Wall Street closes.
              <br />
              <em>You don&apos;t.</em>
            </h1>
            <p className="hero-sub">
              Buy tokenized Apple, Nvidia, SpaceX and more on Solana — 24/7. We compare every version on every venue
              and show you the fairest price before you trade.
            </p>
            <Search companies={searchCompanies} />
            <div className="hero-actions">
              <Link href="#stocks" className="btn primary">Browse the market</Link>
              <Link href="/how-it-works" className="btn">How it works</Link>
            </div>
            <p className="hero-foot mono">
              PRICES BY COINGECKO · ROUTES BY JUPITER · NO ACCOUNT, NO BROKER
            </p>
          </div>

          <aside className="hero-side">
            <div className="proof">
              <p className="eyebrow">Today&apos;s spread</p>
              {biggest ? (
                <>
                  <p className="proof-big">
                    {biggest.company.name} is <span className="accent">{biggest.spread.toFixed(2)}%</span> cheaper on{" "}
                    {biggest.cheapest.venue} than on {biggest.priciest.venue}.
                  </p>
                  <p className="proof-sub">
                    Same company. Same chain. Different token. We find the fairest liquid one before you sign.
                  </p>
                  <Link className="proof-link mono" href={`/stock/${biggest.company.ticker}`}>
                    SEE THE COMPARISON ↗
                  </Link>
                </>
              ) : (
                <p className="proof-big">Every version of the same stock, side by side.</p>
              )}
            </div>
            <div className="hero-stats">
              <div>
                <span className="mono">{companies.length}</span>
                <span>companies</span>
              </div>
              <div>
                <span className="mono">{totalVenues}</span>
                <span>Solana venues</span>
              </div>
              <div>
                <span className="mono">{market.source === "live" ? "LIVE" : "CACHED"}</span>
                <span>price feed</span>
              </div>
            </div>
            <p className="hero-asof mono">Updated {timeAgo(new Date(market.asOf).getTime())} · US market {companies[0]?.reference.isOpen ? "open" : "closed"}</p>
            <LiveRefresh />
          </aside>
        </div>
      </section>

      <TickerTape companies={companies} />

      <section className="section" id="stocks">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">The fairest price, found</p>
              <h2 className="section-title">Every version of the same stock. One clear winner.</h2>
            </div>
            <p className="section-note">
              We check the price, the premium and the on-chain depth of every Solana venue, then mark the fairest one
              you can actually trade.
            </p>
          </div>
          <div className="grid-stocks">
            {featured.map((company) => (
              <StockCard key={company.ticker} company={company} />
            ))}
          </div>
        </div>
      </section>

      <section className="section editorial">
        <div className="shell">
          <div className="editorial-grid">
            <article>
              <span className="editorial-num mono">01</span>
              <h2>Wall Street keeps bankers&apos; hours.</h2>
              <p>
                The US market closes at 4pm ET and sleeps through your weekend. Tokenized stocks trade around the
                clock, on Solana, from a wallet you already hold.
              </p>
            </article>
            <article>
              <span className="editorial-num mono">02</span>
              <h2>The same stock is now many tokens.</h2>
              <p>
                xStocks, Backpack Securities, Ondo, bStocks and PreStocks all issue versions of the same company. Each
                has its own contract, its own liquidity, and its own price.
              </p>
            </article>
            <article>
              <span className="editorial-num mono">03</span>
              <h2>The difference is your money.</h2>
              <p>
                A 3% premium on a $1,000 trade is $30. We measure the gap against the last US close and the depth of
                each market, so you can see what you are really paying.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="all-stocks">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">The full market</p>
              <h2 className="section-title">All {companies.length} companies, every venue.</h2>
            </div>
            <p className="section-note">
              Premiums are measured against the last US close. A low price in a thin market is not a bargain — check
              the depth column.
            </p>
          </div>
          <StockTable companies={companies} />
          <p className="table-note mono">
            PRICES BY COINGECKO · REFERENCE QUOTES BY YAHOO FINANCE · DEX DEPTH BY JUPITER · CACHED FOR 30S
          </p>
        </div>
      </section>

      <section className="section how">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 className="section-title">Three steps. No account.</h2>
            </div>
            <p className="section-note">
              After Hours is a comparison and execution layer. Your wallet signs every trade; we never hold your funds.
            </p>
          </div>
          <div className="how-grid">
            <article>
              <span className="how-num mono">01</span>
              <h3>Pick a company</h3>
              <p>Search the name you know — Apple, Nvidia, SpaceX — not a token address.</p>
            </article>
            <article>
              <span className="how-num mono">02</span>
              <h3>See the fairest price</h3>
              <p>We compare every tokenized version on Solana against the real market and its own liquidity.</p>
            </article>
            <article>
              <span className="how-num mono">03</span>
              <h3>Buy with USDC</h3>
              <p>Connect a Solana wallet, enter a dollar amount, and sign one swap. The token lands in your wallet.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="disclaimer-band">
        <div className="shell">
          <p className="mono">NOT INVESTMENT ADVICE</p>
          <p>
            Tokenized stocks are not shares. They may not be redeemable for the underlying asset, may be restricted
            in your jurisdiction, and can trade at a premium or discount. Always read the issuer&apos;s terms.
          </p>
        </div>
      </section>
    </>
  );
}
