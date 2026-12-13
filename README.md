# After Hours

**Tokenized stocks on Solana, open 24/7.** Compare every venue, see the real premium, buy the fairest slice.

**Live demo:** https://after-hours-ten-zeta.vercel.app  
**GitHub:** https://github.com/itzebe/after-hours  
**Demo video:** [`demo/after-hours-demo.mp4`](demo/after-hours-demo.mp4) (2:06, 7.5 MB, voiceover + captions) · [direct download](https://after-hours-ten-zeta.vercel.app/demo/after-hours-demo.mp4). Upload it to Loom/YouTube and paste that link here before submitting (see [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md)).

[![CI](https://github.com/itzebe/after-hours/actions/workflows/ci.yml/badge.svg)](https://github.com/itzebe/after-hours/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Live](https://img.shields.io/badge/live-after--hours--ten--zeta.vercel.app-2f6f4e)](https://after-hours-ten-zeta.vercel.app)

![After Hours home](docs/screenshots/desktop-home.png)

## The problem

The same company now trades as many tokens. Apple can be an xStock, a Backpack Security, an Ondo token, or a bStock. They all track the same share, but they do not trade at the same price. When the US market is closed, when a venue is thin, or when demand spikes, the gap is real money. Most interfaces show one token and one price. After Hours shows the whole market.

## What it does

- **19 companies, 35 Solana venues, one comparison.** Every venue is priced from CoinGecko and measured against the last US close. If CoinGecko or Yahoo is unavailable, the app falls back to the last snapshot and labels it.
- **A clear answer, not a dashboard.** Each token gets a plain-language stamp: Fair, A little high, High, Very high, or Thin market. Private companies are marked Private, with no invented reference price.
- **Depth before price.** A cheap token in a thin market is not a bargain. The app checks Jupiter's live liquidity and only calls a venue "best" when it has at least $25,000 of on-chain depth.
- **Buy the fairest slice.** Enter a USD amount, get a live USDC → token quote from Jupiter, connect Phantom, Solflare or Backpack, or scan WalletConnect with a mobile wallet, and sign. The token lands in your wallet. After Hours never holds funds or keys.
- **A portfolio that explains itself.** Connect a wallet to see every tokenized stock you hold, its value in your display currency, its premium, and which issuer and contract you actually hold. Read-only; no seed phrase.
- **16 display currencies.** USD, EUR, GBP, NGN, PHP, INR, BRL, JPY, CAD, AUD, MYR, ZAR, KES, GHS, AED, SGD.

## How CoinGecko API is used

CoinGecko is the price layer, not a badge. These endpoints drive the product:

| Endpoint | What it powers |
| --- | --- |
| `/simple/price` | Live token price, 24h volume, market cap and 24h change for every venue token. This is the input to every premium calculation. |
| `/coins/{id}/market_chart` | 90 days of daily price history for the detail chart and the premium trend. |
| `/exchange_rates` | USD cross-rates for the 16-currency display selector. |

The venue list is curated in [`src/data/universe.json`](src/data/universe.json): 19 companies, 35 SPL tokens, each mapped to its CoinGecko ID. The app does not invent prices. When a live price is missing, the response marks the venue `priceSource: "snapshot"` and the market as `source: "mixed"` or `"snapshot"` rather than pretending it is live.

**Hackathon key.** The public demo API works without a key. For the Analyst plan, set:

```bash
COINGECKO_API_KEY=CG-your-key
COINGECKO_API_PLAN=pro
```

The client then uses `pro-api.coingecko.com` and the `x-cg-pro-api-key` header. No key is committed.

## How Solana is used

- **SPL tokens.** Every venue is a real SPL token on Solana mainnet. `src/data/universe.json` stores each mint, decimals and issuer.
- **Wallet.** Phantom, Solflare and Backpack are detected in the browser; WalletConnect adds a QR/mobile option through Reown AppKit. The app connects through the wallet's own provider and never asks for a seed phrase.
- **Payments.** The buy flow quotes USDC → token through Jupiter's aggregator (`/quote`), builds the swap (`/swap`), and asks the wallet to sign and send. The app confirms the signature on Solana mainnet and checks `confirmation.value.err` before showing success.
- **On-chain reads.** The portfolio reads SPL token accounts for both the Token and Token-2022 programs, plus SOL and USDC balances, through a public RPC. No indexer, no account, no server-side key.
- **No custom program.** After Hours is a comparison and execution layer over existing Solana tokens and Jupiter. That is deliberate: the interesting problem is the price gap, not another wrapper contract.

## Architecture

```text
src/
  app/
    page.tsx                  home: hero, market cards, full table
    stock/[ticker]/page.tsx   detail: chart, venue table, buy panel
    portfolio/page.tsx        wallet holdings
    how-it-works/page.tsx     the data, Solana, limits, FAQ
    api/
      market/route.ts         19 companies + 35 venues, cached 30s
      stock/[ticker]/route.ts one company + 90-day chart
      quote/route.ts          Jupiter USDC → token quote
      swap/route.ts           Jupiter swap transaction
      fx/route.ts             CoinGecko exchange rates
      portfolio/route.ts      SPL balances + live prices
      health/route.ts         universe counts and freshness
  lib/
    universe.ts  market.ts  coingecko.ts  yahoo.ts  jupiter.ts  solana.ts
    premium.ts   money.ts   fx.ts         format.ts  venues.ts  types.ts
  components/                 server and client UI
  data/universe.json          curated 19 companies / 35 venues
scripts/smoke.mjs             28 end-to-end checks
```

Stack: Next.js 16 App Router, React 19, TypeScript, `@solana/web3.js`, Jupiter, CoinGecko and Yahoo Finance. No database, no auth, no custody.

## Run it locally

```bash
git clone https://github.com/itzebe/after-hours.git
cd after-hours
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

With the server running, the end-to-end smoke test:

```bash
npm run smoke
# 28 passed, 0 failed
```

Lint:

```bash
npm run lint
```

### Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `COINGECKO_API_KEY` | No | Higher rate limits. The public demo API works without it. |
| `COINGECKO_API_PLAN` | No | `demo` (default) or `pro` for an Analyst/Pro key. |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | No | Solana RPC. Defaults to `https://api.mainnet-beta.solana.com`. |
| `SOLANA_RPC_URL` | No | Server-side RPC override (takes precedence over the public variable). |
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | No | Public Reown/WalletConnect project ID. Enables the QR/mobile wallet option; injected wallets work without it. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL for metadata, sitemap and robots. Defaults to the live deployment. |

No keys are committed. [`.env.example`](.env.example) contains empty placeholders only.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Home](docs/screenshots/desktop-home.png) | ![Mobile home](docs/screenshots/mobile-home.png) |
| ![Market cards](docs/screenshots/desktop-cards.png) | ![Mobile cards](docs/screenshots/mobile-cards.png) |
| ![Venue table](docs/screenshots/desktop-venues.png) | ![Mobile venues](docs/screenshots/mobile-venues.png) |
| ![How it works](docs/screenshots/how-it-works.png) | ![Mobile how it works](docs/screenshots/mobile-how-it-works.png) |

## Honest limits

- Token prices come from CoinGecko and the page auto-refreshes every 30s. The "real price" is the most recent US session price while the market is closed; the token premium is measured against it.
- The optional WalletConnect integration adds a larger transitive audit surface (see [SECURITY.md](SECURITY.md)); the injected-only build does not use it.

- **Tokenized stocks are not shares.** They may not be redeemable for the underlying asset, may be restricted in some jurisdictions, and can trade at a premium or discount. Nothing in the app is investment advice.
- **Quotes are indicative.** The quote is live at the moment you ask; the swap uses the quote returned at click time and the wallet's slippage setting. A quote can expire.
- **The venue list is curated.** 19 companies and 35 venues is the current universe, not every tokenized stock in existence. The JSON is the source of truth and is easy to extend.
- **Public infrastructure.** The demo uses a public Solana RPC and Jupiter's lite API. For production, set your own RPC and a Jupiter key. CoinGecko's public demo API is rate-limited; the Analyst key raises it.
- **Reference prices.** The "real market" reference is Yahoo Finance's public chart endpoint. If it is delayed or unavailable, the app labels the reference as a snapshot.
- **No custody, no accounts, no server keys.** The app cannot move funds without the user's wallet signature.

## Hackathon

Built for **CoinGecko × Superteam — Long Tail: Consumer Apps with Coingecko Data** (Solana). This is a new project built during the hackathon window; there is no pre-existing product or separate feature to disclose. One track: **Consumer**.

The judges' lens is whether someone new to crypto can use it without help. After Hours answers one question in plain language — "which version of this stock is the fairest liquid one right now?" — and then lets the user act on it.

## Demo

See [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md) for a 3-minute shot list and narration. The demo video link goes at the top of this README and in the Superteam submission.

## For LLMs

- [`llms.txt`](llms.txt) — a short, curated index of the product, data sources and key pages.
- [`llms-full.txt`](public/llms-full.txt) — the README and submission notes in one file.
- [`AGENTS.md`](AGENTS.md) — build, test and data conventions for coding agents.
- Live copies: [llms.txt](https://after-hours-ten-zeta.vercel.app/llms.txt) and [llms-full.txt](https://after-hours-ten-zeta.vercel.app/llms-full.txt).

## Data attribution

Token prices, volumes, market caps and history by [CoinGecko](https://www.coingecko.com/en/api). Reference quotes by [Yahoo Finance](https://finance.yahoo.com). Routes and DEX depth by [Jupiter](https://jup.ag). Wallet balances via Solana RPC. Token contracts on [Solscan](https://solscan.io). Wallets: [Phantom](https://phantom.app), Solflare, Backpack and WalletConnect (QR/mobile via Reown AppKit).

## License

MIT. See [`LICENSE`](LICENSE).
