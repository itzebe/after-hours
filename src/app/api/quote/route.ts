import { NextResponse } from "next/server";
import { getQuote, JupiterError, USDC_MINT } from "@/lib/jupiter";
import { premiumPct } from "@/lib/premium";
import { buildMarket } from "@/lib/market";
import { venueFor } from "@/lib/universe";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = rateLimit(`quote:${clientKey(request)}`, 60, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many quote requests. Try again in a minute." }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const ticker = (searchParams.get("ticker") || "").toUpperCase();
  const venueKey = searchParams.get("venue") || "";
  const usd = Number(searchParams.get("usd"));

  if (!ticker || !venueKey) return NextResponse.json({ error: "ticker and venue are required." }, { status: 400 });
  if (!Number.isFinite(usd) || usd < 1 || usd > 100_000) {
    return NextResponse.json({ error: "Enter an amount between $1 and $100,000." }, { status: 400 });
  }

  const match = venueFor(ticker, venueKey);
  if (!match) return NextResponse.json({ error: "Unknown ticker or venue." }, { status: 404 });
  const { venue } = match;

  try {
    const amount = Math.max(1, Math.round(usd * 1_000_000));
    const quote = await getQuote({ inputMint: USDC_MINT, outputMint: venue.mint, amount, slippageBps: 50 });
    const outTokens = Number(quote.outAmount) / 10 ** venue.decimals;
    if (!Number.isFinite(outTokens) || outTokens <= 0) {
      return NextResponse.json({ error: "No executable route for this amount." }, { status: 422 });
    }
    const effectivePrice = usd / outTokens;

    const market = await buildMarket();
    const view = market.companies.find((c) => c.ticker === ticker);
    const premium = premiumPct(effectivePrice, view?.reference.price ?? null);
    const route = (quote.routePlan || [])
      .map((r) => r.swapInfo?.label)
      .filter((x): x is string => Boolean(x));

    return NextResponse.json({
      ticker,
      venueKey: venue.venueKey,
      venue: venue.venue,
      symbol: venue.symbol,
      mint: venue.mint,
      decimals: venue.decimals,
      usd,
      inAmount: quote.inAmount,
      outAmount: quote.outAmount,
      outTokens,
      effectivePrice,
      priceImpactPct: Number(quote.priceImpactPct || 0) * 100,
      route,
      premium,
      quoteResponse: quote,
    });
  } catch (error) {
    if (error instanceof JupiterError) {
      return NextResponse.json({ error: error.message || "No route found for this trade." }, { status: 502 });
    }
    console.error("quote route", error);
    return NextResponse.json({ error: "Could not fetch a quote right now." }, { status: 502 });
  }
}
