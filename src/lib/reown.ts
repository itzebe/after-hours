"use client";

import { createAppKit } from "@reown/appkit/react";
import { SolanaAdapter } from "@reown/appkit-adapter-solana";
import { solana } from "@reown/appkit/networks";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID;
let initialized = false;

if (typeof window !== "undefined" && projectId && !initialized) {
  createAppKit({
    adapters: [new SolanaAdapter()],
    // AppKit v2 ships a viem-typed Solana network that does not match its own AppKitNetwork type.
    networks: [solana] as unknown as Parameters<typeof createAppKit>[0]["networks"],
    projectId,
    metadata: {
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      icons: [`${SITE_URL}/og.png`],
    },
    features: {
      analytics: false,
      email: false,
      socials: false,
    },
    themeMode: "light",
  });
  initialized = true;
}
