import type { VenueKey } from "./types";

export const VENUE_META: Record<VenueKey, { label: string; issuer: string; note: string; short: string }> = {
  xstock: {
    label: "xStocks",
    issuer: "Backed",
    note: "1:1 backed tokenized stock issued by Backed, live on Solana.",
    short: "Backed",
  },
  backpack: {
    label: "Backpack Securities",
    issuer: "Backpack",
    note: "Tokenized securities issued by Backpack and settled on Solana.",
    short: "Backpack",
  },
  ondo: {
    label: "Ondo",
    issuer: "Ondo Finance",
    note: "Tokenized stock exposure issued by Ondo Finance on Solana.",
    short: "Ondo",
  },
  bstocks: {
    label: "bStocks",
    issuer: "bStocks",
    note: "Tokenized stock venue on Solana.",
    short: "bStocks",
  },
  prestocks: {
    label: "PreStocks",
    issuer: "PreStocks",
    note: "Private-company exposure. No public reference price exists.",
    short: "PreStocks",
  },
};
