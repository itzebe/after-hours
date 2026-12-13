"use client";

import { CurrencyProvider } from "./CurrencyProvider";
import { WalletProvider } from "./WalletProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <WalletProvider>{children}</WalletProvider>
    </CurrencyProvider>
  );
}
