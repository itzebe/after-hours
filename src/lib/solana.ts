import { Connection, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { getSimplePrices, memo } from "./coingecko";
import { premiumPct } from "./premium";
import { universe } from "./universe";
import type { Holding, PortfolioResponse } from "./types";

const TOKEN_PROGRAM = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const TOKEN_2022_PROGRAM = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

export class PortfolioError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function rpcUrl(): string {
  return (
    process.env.SOLANA_RPC_URL ||
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    "https://api.mainnet-beta.solana.com"
  );
}

function connection(): Connection {
  return new Connection(rpcUrl(), "confirmed");
}

function withTimeout<T>(promise: Promise<T>, ms = 12_000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("RPC timeout")), ms)),
  ]);
}

interface ParsedAccount {
  account: {
    data: {
      parsed?: {
        info?: {
          mint?: string;
          tokenAmount?: { uiAmount?: number | null; decimals?: number };
        };
      };
    };
  };
}

async function tokenAccounts(conn: Connection, owner: PublicKey): Promise<ParsedAccount[]> {
  const results = await Promise.allSettled([
    withTimeout(conn.getParsedTokenAccountsByOwner(owner, { programId: TOKEN_PROGRAM })),
    withTimeout(conn.getParsedTokenAccountsByOwner(owner, { programId: TOKEN_2022_PROGRAM })),
  ]);
  const out: ParsedAccount[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") out.push(...(r.value.value as ParsedAccount[]));
  }
  if (!out.length && results.every((r) => r.status === "rejected")) {
    throw new PortfolioError(502, "Solana RPC unavailable");
  }
  return out;
}

async function computePortfolio(owner: string): Promise<PortfolioResponse> {
  let pubkey: PublicKey;
  try {
    pubkey = new PublicKey(owner);
  } catch {
    throw new PortfolioError(400, "Invalid Solana address");
  }

  const conn = connection();
  const [lamports, accounts] = await Promise.all([withTimeout(conn.getBalance(pubkey)), tokenAccounts(conn, pubkey)]);

  const balances = new Map<string, number>();
  for (const acc of accounts) {
    const info = acc.account?.data?.parsed?.info;
    const mint = info?.mint;
    const amount = info?.tokenAmount?.uiAmount ?? 0;
    if (mint && amount > 0) balances.set(mint, (balances.get(mint) ?? 0) + amount);
  }

  const held = universe.companies.flatMap((company) =>
    company.venues
      .filter((v) => (balances.get(v.mint) ?? 0) > 0)
      .map((v) => ({ company, venue: v, amount: balances.get(v.mint) as number }))
  );

  const ids = [...new Set([...held.map((h) => h.venue.cgId), "solana", "usd-coin"])];
  let prices: Record<string, { usd?: number }> = {};
  try {
    prices = await getSimplePrices(ids);
  } catch {}
  const solPrice = prices["solana"]?.usd ?? 0;

  const holdings: Holding[] = held.map(({ company, venue, amount }) => {
    const price = prices[venue.cgId]?.usd ?? venue.price;
    const reference = company.reference?.price ?? null;
    return {
      ticker: company.ticker,
      name: company.name,
      venue: venue.venue,
      venueKey: venue.venueKey,
      kind: company.kind,
      symbol: venue.symbol,
      mint: venue.mint,
      amount,
      price,
      valueUsd: amount * price,
      premium: premiumPct(price, reference),
    };
  });
  holdings.sort((a, b) => b.valueUsd - a.valueUsd);

  const usdc = balances.get(USDC_MINT) ?? 0;
  const sol = lamports / LAMPORTS_PER_SOL;
  const holdingsUsd = holdings.reduce((n, h) => n + h.valueUsd, 0);

  return {
    owner: pubkey.toBase58(),
    sol,
    solPrice,
    usdc,
    holdings,
    totalUsd: holdingsUsd + usdc + sol * solPrice,
    asOf: new Date().toISOString(),
  };
}

export function getPortfolio(owner: string): Promise<PortfolioResponse> {
  return memo(`portfolio:${owner}`, 15_000, () => computePortfolio(owner));
}

export function isValidAddress(value: string): boolean {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}
