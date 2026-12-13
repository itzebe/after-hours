import { NextResponse } from "next/server";
import { getPortfolio, isValidAddress, PortfolioError } from "@/lib/solana";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = rateLimit(`portfolio:${clientKey(request)}`, 40, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });

  const owner = new URL(request.url).searchParams.get("owner") || "";
  if (!owner || !isValidAddress(owner)) {
    return NextResponse.json({ error: "Enter a valid Solana address." }, { status: 400 });
  }
  try {
    const data = await getPortfolio(owner);
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof PortfolioError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("portfolio route", error);
    return NextResponse.json({ error: "Could not read this wallet right now." }, { status: 502 });
  }
}
