import { NextResponse } from "next/server";
import { buildSwap, JupiterError, USDC_MINT, type JupiterQuote } from "@/lib/jupiter";
import { isValidAddress } from "@/lib/solana";
import { venueByMint } from "@/lib/universe";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function isQuote(value: unknown): value is JupiterQuote {
  if (!value || typeof value !== "object") return false;
  const q = value as Record<string, unknown>;
  return typeof q.inputMint === "string" && typeof q.outputMint === "string" && typeof q.inAmount === "string" && typeof q.outAmount === "string";
}

export async function POST(request: Request) {
  const limited = rateLimit(`swap:${clientKey(request)}`, 20, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many swap requests. Try again in a minute." }, { status: 429 });

  let body: { quoteResponse?: unknown; userPublicKey?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { quoteResponse, userPublicKey } = body;
  if (!userPublicKey || !isValidAddress(userPublicKey)) {
    return NextResponse.json({ error: "Connect a Solana wallet first." }, { status: 400 });
  }
  if (!isQuote(quoteResponse)) {
    return NextResponse.json({ error: "Invalid quote." }, { status: 400 });
  }
  if (quoteResponse.inputMint !== USDC_MINT) {
    return NextResponse.json({ error: "Only USDC is supported as the input token." }, { status: 400 });
  }
  const match = venueByMint(quoteResponse.outputMint);
  if (!match) {
    return NextResponse.json({ error: "This token is not in the supported universe." }, { status: 400 });
  }

  try {
    const swapTransaction = await buildSwap(quoteResponse, userPublicKey);
    return NextResponse.json({ swapTransaction, venue: match.venue.venue, symbol: match.venue.symbol });
  } catch (error) {
    if (error instanceof JupiterError) {
      return NextResponse.json({ error: error.message || "Could not build the transaction." }, { status: 502 });
    }
    console.error("swap route", error);
    return NextResponse.json({ error: "Could not build the transaction." }, { status: 502 });
  }
}
