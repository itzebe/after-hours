<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## After Hours project

- Stack: Next.js 16 App Router, React 19, TypeScript, `@solana/web3.js`.
- Commands: `npm run dev`, `npm run build`, `npm run lint`, `npm run smoke` (needs the production server on :3000), `npm run llms` (regenerate the crawlable files).
- Data: CoinGecko `/simple/price`, `/coins/{id}/market_chart`, `/exchange_rates`; Yahoo reference; Jupiter quote/swap; Solana RPC.
- The universe is curated in `src/data/universe.json`; add a company/venue there, then run the build and smoke.
- Do not commit `.env.local` or API keys. `COINGECKO_API_KEY` is optional.
- The live URL lives in `src/lib/site.ts`; override with `NEXT_PUBLIC_SITE_URL`.
- WalletConnect is optional: set `NEXT_PUBLIC_REOWN_PROJECT_ID`; injected Phantom/Solflare/Backpack work without it.
- Keep `llms.txt` and `public/llms.txt` in sync by running `npm run llms`.
