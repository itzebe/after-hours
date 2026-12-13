import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { universe } from "@/lib/universe";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const stocks: MetadataRoute.Sitemap = universe.companies.map((company) => ({
    url: `${SITE_URL}/stock/${company.ticker}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/how-it-works`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/portfolio`, lastModified: now, changeFrequency: "daily", priority: 0.5 },
    ...stocks,
  ];
}
