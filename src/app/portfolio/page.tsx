import { PortfolioClient } from "@/components/PortfolioClient";
import { buildMarket, snapshotMarket } from "@/lib/market";

export const revalidate = 30;

export default async function PortfolioPage() {
  let market;
  try {
    market = await buildMarket();
  } catch {
    market = snapshotMarket();
  }
  return <PortfolioClient companies={market.companies} />;
}
