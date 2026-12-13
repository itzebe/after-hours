# Contributing

Thanks for taking a look at After Hours. It is a small Next.js app, so the fastest path is to run it locally and open a focused pull request.

## Setup

```bash
git clone https://github.com/itzebe/after-hours.git
cd after-hours
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

Run these before opening a PR:

```bash
npm run lint
npm run build
# with the production server running on :3000
npm run smoke
```

`npm run smoke` covers the market, a stock detail, a live Jupiter quote, the swap transaction build, FX and the portfolio route. It uses the public APIs, so a rate-limit failure is possible; re-run before assuming a code regression.

## Data changes

- `src/data/universe.json` is the source of truth for the 19 companies and 35 venues.
- Each venue needs a CoinGecko ID, a Solana mint, decimals, issuer and image. Do not invent a price or a contract.
- After changing the universe, run `npm run build` and `npm run smoke`; the home page and sitemap are generated from it.
- Keep the CoinGecko, Jupiter and Yahoo attribution visible wherever their data is shown.

## Style

- TypeScript, 2 spaces, semantic HTML, accessible labels and visible focus states.
- Keep the editorial paper/ink design; do not add generic card grids or decorative gradients.
- No secrets, keys, seed phrases or private data in code, screenshots, logs or commits.
- Keep changes focused; do not reformat unrelated files.

## LLM files

If you change `README.md`, `DEMO_SCRIPT.md` or `SUBMISSION.md`, regenerate the crawlable copies:

```bash
npm run llms
```

This writes `public/llms.txt` and `public/llms-full.txt` for the live site.

## Pull requests

- One concern per PR.
- Describe what changed, why, and how you verified it.
- Include screenshots for UI changes at mobile and desktop widths.
- Do not commit `.env.local`, `node_modules`, `.next` or `.vercel`.
