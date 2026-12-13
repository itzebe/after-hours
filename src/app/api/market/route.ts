import { NextResponse } from "next/server";
import { buildMarket } from "@/lib/market";

export const revalidate = 30;

export async function GET() {
  try {
    const data = await buildMarket();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" },
    });
  } catch (error) {
    console.error("market route", error);
    return NextResponse.json({ error: "Market data is temporarily unavailable." }, { status: 503 });
  }
}
