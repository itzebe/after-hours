# Submission checklist

**Hackathon:** CoinGecko × Superteam — Long Tail: Consumer Apps with Coingecko Data  
**Track:** Consumer  
**Deadline:** 2026-12-15 23:59:59 UTC  
**Winners announced:** 2026-12-22

## What is already done

- [x] Working app, end to end: browse → compare → quote → wallet → swap → portfolio.
- [x] Live production deployment: https://after-hours-ten-zeta.vercel.app
- [x] Public GitHub repo: https://github.com/itzebe/after-hours
- [x] Standard repo: README, LICENSE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, CHANGELOG, CITATION, CI, issue/PR templates, dependabot, `llms.txt`, `llms-full.txt`, robots, sitemap, web manifest.
- [x] 19 companies, 35 Solana venues, 16 display currencies.
- [x] CoinGecko prices, 90-day charts and FX rates drive the product.
- [x] Solana SPL tokens, Phantom/Solflare/Backpack plus WalletConnect QR/mobile, USDC, Jupiter quotes and swaps.
- [x] WalletConnect QR/mobile wallets via Reown AppKit, alongside injected Phantom/Solflare/Backpack.
- [x] README with setup, `.env.example`, “How CoinGecko API is used”, “How Solana is used”, screenshots and honest limits.
- [x] 28/28 end-to-end smoke checks (`npm run smoke`).
- [x] Production build passes (`npm run build`).
- [x] Visual QA at 320, 390, 768 and 1440 px; no horizontal page overflow.
- [x] No API keys committed; `.env.example` has empty placeholders only.

## What is left

- [x] Recorded the **2:06 demo video** at [`demo/after-hours-demo.mp4`](demo/after-hours-demo.mp4) (voiceover + captions).
- [x] Added the repo video link to the top of `README.md`.
- [ ] Submit on Superteam Earn before **2026-12-15 23:59:59 UTC**.
- [ ] Optional: add the CoinGecko Analyst key to Vercel for higher rate limits.

## 1. GitHub repo (done)

Public repo: https://github.com/itzebe/after-hours

The local repo is committed and pushed on `main`. For future changes:

```bash
cd /workspace/project/after-hours
git push
```

The repo includes the README, `.env.example`, screenshots, the smoke test and the LLM files (`llms.txt`, `llms-full.txt`).

## 2. Record the demo video

Follow [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md). The short version:

1. Open https://after-hours-ten-zeta.vercel.app at 1440×900.
2. Record: home → Nvidia → switch venue → $50 quote → wallet panel → portfolio → how it works.
3. Keep it under 3:00. Loom or YouTube, viewable by anyone with the link.
4. Add the link to the top of `README.md` and to the Superteam submission.

If you want to show a real swap, use a wallet with a small USDC balance. If not, the live Jupiter quote and the wallet picker still prove the flow; say so honestly in the video.

## 3. Submit on Superteam Earn

Use these fields:

- **Title:** After Hours — Tokenized stocks on Solana, open 24/7
- **Track:** Long Tail: Consumer Apps with Coingecko Data
- **Live app:** https://after-hours-ten-zeta.vercel.app
- **GitHub:** `https://github.com/itzebe/after-hours`
- **Demo video:** [`demo/after-hours-demo.mp4`](demo/after-hours-demo.mp4) (upload to Loom/YouTube for the Superteam link).
- **Description:** “After Hours compares every tokenized version of a stock across 35 Solana venues, shows the real premium against the last US close, and lets anyone buy the fairest liquid one with USDC. 19 companies, 16 currencies, live CoinGecko data, Jupiter execution, self-custody.”

The submission is one project in one track (Consumer). Do not enter the same project in another track.

## 4. Deploy / redeploy

The app is live at https://after-hours-ten-zeta.vercel.app. The Vercel project is `jonathanebi05-4251/after-hours`.

To redeploy from this directory:

```bash
npx vercel --prod --token "$VERCEL_TOKEN"
```

To connect the GitHub repo for automatic deploys:

1. Vercel dashboard → **Add New** → **Project** → import `after-hours`.
2. Framework preset: Next.js (auto-detected).
3. Build command: `next build`; output: default.
4. Add environment variables if you have them:
   - `COINGECKO_API_KEY` = your Analyst key (optional; the public demo works without it)
   - `COINGECKO_API_PLAN` = `pro` for an Analyst/Pro key, `demo` otherwise
   - `NEXT_PUBLIC_SOLANA_RPC_URL` = your RPC (optional)
5. Deploy.

Do not put a key in the repo. Vercel environment variables are the right place.

## 5. Final checks

Run these before submitting:

```bash
npm run build
npm run lint
npm run smoke          # with the server running
git status             # no .env.local, no node_modules, no .next
```

- [x] README video link added (repo MP4; Loom/YouTube link still to paste).
- [ ] Live URL loads on desktop and mobile.
- [x] GitHub repo is public.
- [ ] Screenshots render in the README.
- [ ] One track only.
- [ ] No fabricated data, no fake users, no invented metrics.

## Notes for the judges

- **CoinGecko is core:** `/simple/price` feeds every premium, `/coins/{id}/market_chart` feeds the chart, `/exchange_rates` feeds the 16-currency selector.
- **Solana is core:** every venue is a real SPL token; the portfolio reads token accounts; the buy flow quotes and swaps through Jupiter and asks the wallet to sign.
- **The app is honest:** private companies are marked Private, thin venues are marked Thin market, snapshots are labeled, and the app never claims a tokenized stock is a share.
