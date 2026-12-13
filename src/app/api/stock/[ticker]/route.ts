import { NextResponse } from "next/server";
import { buildStockDetail } from "@/lib/market";

export const revalidate = 30;

export async function GET(request: Request, { params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  if (!ticker || ticker.length > 16) {
    return NextResponse.json({ error: "Invalid ticker." }, { status: 400 });
  }
  const days = Number(new URL(request.url).searchParams.get("days") || 90);
  try {
    const data = await buildStockDetail(ticker, Number.isFinite(days) ? days : 90);
    if (!data) return NextResponse.json({ error: "Ticker not found." }, { status: 404 });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" },
    });
  } catch (error) {
    console.error("stock route", ticker, error);
    return NextResponse.json({ error: "Price data is temporarily unavailable." }, { status: 503 });
  }
}
