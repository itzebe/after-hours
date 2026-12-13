import { NextResponse } from "next/server";
import { getFx } from "@/lib/fx";

export const revalidate = 600;

export async function GET() {
  const fx = await getFx();
  return NextResponse.json(fx, {
    headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
  });
}
