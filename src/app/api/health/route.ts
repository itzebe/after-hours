import { NextResponse } from "next/server";
import { universe } from "@/lib/universe";

export async function GET() {
  return NextResponse.json({
    ok: true,
    companies: universe.companies.length,
    venues: universe.companies.reduce((n, c) => n + c.venues.length, 0),
    universeGeneratedAt: universe.generatedAt,
    now: new Date().toISOString(),
  });
}
