# Security policy

## Supported versions

The `main` branch is supported. There are no maintained release branches.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub Security Advisories:

https://github.com/itzebe/after-hours/security/advisories/new

Do not open a public issue for a vulnerability. Do not include seed phrases, private keys, API keys, wallet exports or personal data in a report, screenshot or log.

## Scope

This policy covers the After Hours application code in this repository. It does not cover:

- the token issuers, their contracts or their redemption terms;
- Jupiter, CoinGecko, Yahoo Finance or Solana RPC providers;
- Phantom, Solflare, Backpack or other wallet software;
- the Solana network itself.

## What to expect

- Acknowledgement within a few days.
- A private channel for reproduction and a fix.
- Credit in the fix commit or release notes if you want it.

## Known dependency advisories

`npm audit --omit=dev` reports 19 advisories (7 moderate, 12 high) with the optional WalletConnect integration installed. The high findings are transitive through `@reown/appkit`'s Solana/SPL-token stack (`@solana/spl-token`, `bigint-buffer`) and AppKit packages; After Hours does not use SPL token instructions or x402 payments. `@x402` is pinned to 2.34.0 via `overrides` to remove its high findings. Upstream AppKit 2.0.0 has no fixed release for the remaining transitive paths. Removing the optional AppKit dependency returns the app to the injected-only build and the smaller audit surface; the core `@solana/web3.js`/`uuid` advisories remain and need a breaking major upgrade.

## Good-faith research

Do not test against other people's wallets, do not move funds you do not own, and do not run denial-of-service tests against the public deployment. Use a local build and your own wallet.
