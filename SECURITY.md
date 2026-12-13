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

`npm audit --omit=dev` reports four moderate advisories in `uuid` (<11.1.1), pulled in transitively by `@solana/web3.js`. After Hours does not call `uuid` v3/v5/v6 with a caller-provided buffer. The upstream fix requires a breaking major upgrade of `@solana/web3.js`; it is tracked rather than silently ignored.

## Good-faith research

Do not test against other people's wallets, do not move funds you do not own, and do not run denial-of-service tests against the public deployment. Use a local build and your own wallet.
