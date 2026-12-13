import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveRefresh } from "@/components/LiveRefresh";
import { StockDetailClient } from "@/components/StockDetailClient";
import { buildStockDetail } from "@/lib/market";
import { getCompany } from "@/lib/universe";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ ticker: string }> }): Promise<Metadata> {
  const { ticker } = await params;
  const company = getCompany(ticker);
  if (!company) return { title: "Stock not found" };
  return {
    title: `${company.name} (${company.ticker}) — tokenized stock venues`,
    description: `Compare every tokenized version of ${company.name} on Solana, see the premium versus the real market, and buy the fairest one with USDC.`,
  };
}

export default async function StockPage({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  let detail = null;
  try {
    detail = await buildStockDetail(ticker, 90);
  } catch {
    detail = null;
  }
  if (!detail) notFound();
  return (
    <>
      <LiveRefresh />
      <StockDetailClient detail={detail} />
    </>
  );
}
