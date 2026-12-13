import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: { "@type": "Organization", name: SITE_NAME, url: REPO_URL },
  sameAs: [REPO_URL],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "After Hours — Tokenized stocks on Solana, open 24/7",
    template: "%s · After Hours",
  },
  description:
    "Compare every tokenized version of Apple, Nvidia, SpaceX and more on Solana. See the premium versus the real market, then buy the fairest one with USDC.",
  applicationName: SITE_NAME,
  authors: [{ name: "itzebe", url: REPO_URL }],
  creator: "itzebe",
  publisher: SITE_NAME,
  category: "finance",
  robots: { index: true, follow: true },
  alternates: { types: { "text/plain": "/llms.txt" } },
  keywords: ["tokenized stocks", "Solana", "CoinGecko", "xStocks", "RWA", "USDC", "Jupiter"],
  openGraph: {
    title: "After Hours — Tokenized stocks on Solana",
    description:
      "The same stock is now many tokens. After Hours compares every Solana venue and shows you the fairest price before you trade.",
    type: "website",
    siteName: "After Hours",
    images: [{ url: "/og.png", width: 1440, height: 900, alt: "After Hours — tokenized stocks on Solana" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "After Hours — Tokenized stocks on Solana",
    description: "Wall Street closes. You don't. Compare every tokenized stock venue on Solana.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f3efe4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a className="skip-link" href="#main">Skip to content</a>
        <Providers>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
