"use client";

import { Buffer } from "buffer";
import { Connection, VersionedTransaction } from "@solana/web3.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

if (typeof window !== "undefined" && !(window as unknown as { Buffer?: unknown }).Buffer) {
  (window as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
}

export type WalletName = "Phantom" | "Solflare" | "Backpack";
export type WalletStatus = "idle" | "connecting" | "connected" | "error";

interface ProviderLike {
  connect: (opts?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey?: { toString(): string } } | void>;
  disconnect?: () => Promise<void>;
  signAndSendTransaction: (tx: VersionedTransaction) => Promise<{ signature?: string } | string>;
  publicKey?: { toString(): string } | null;
  on?: (event: string, handler: (arg?: unknown) => void) => void;
  off?: (event: string, handler: (arg?: unknown) => void) => void;
  isPhantom?: boolean;
  isSolflare?: boolean;
}

export interface WalletOption {
  name: WalletName;
  installed: boolean;
}

interface WalletContextValue {
  address: string | null;
  walletName: WalletName | null;
  status: WalletStatus;
  error: string | null;
  wallets: WalletOption[];
  connect: (name: WalletName) => Promise<void>;
  disconnect: () => Promise<void>;
  signAndSendTransaction: (tx: VersionedTransaction) => Promise<string>;
  refreshWallets: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const RPC =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
  process.env.NEXT_PUBLIC_HELIUS_RPC_URL ||
  "https://api.mainnet-beta.solana.com";

function getProvider(name: WalletName): ProviderLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    phantom?: { solana?: ProviderLike };
    solflare?: ProviderLike;
    backpack?: ProviderLike;
  };
  if (name === "Phantom") return w.phantom?.solana ?? null;
  if (name === "Solflare") return w.solflare ?? null;
  return w.backpack ?? null;
}

function detect(): WalletOption[] {
  return [
    { name: "Phantom", installed: Boolean(getProvider("Phantom")) },
    { name: "Solflare", installed: Boolean(getProvider("Solflare")) },
    { name: "Backpack", installed: Boolean(getProvider("Backpack")) },
  ];
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<WalletName | null>(null);
  const [status, setStatus] = useState<WalletStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [wallets, setWallets] = useState<WalletOption[]>([]);
  const activeProvider = useRef<ProviderLike | null>(null);

  const refreshWallets = useCallback(() => setWallets(detect()), []);

  useEffect(() => {
    const initial = window.setTimeout(refreshWallets, 0);
    const timer = window.setTimeout(refreshWallets, 800);
    const stored = window.localStorage.getItem("ah.wallet") as WalletName | null;
    if (stored === "Phantom") {
      const provider = getProvider("Phantom");
      if (provider) {
        provider
          .connect({ onlyIfTrusted: true })
          .then((res) => {
            const pk = (res && "publicKey" in res ? res.publicKey : provider.publicKey)?.toString();
            if (pk) {
              activeProvider.current = provider;
              setAddress(pk);
              setWalletName("Phantom");
              setStatus("connected");
            }
          })
          .catch(() => {});
      }
    }
    return () => {
      window.clearTimeout(initial);
      window.clearTimeout(timer);
    };
  }, [refreshWallets]);

  const connect = useCallback(
    async (name: WalletName) => {
      setError(null);
      setStatus("connecting");
      const provider = getProvider(name);
      if (!provider) {
        setStatus("error");
        setError(`${name} is not installed. Install it, then refresh this page.`);
        return;
      }
      try {
        const res = await provider.connect();
        const pk = (res && "publicKey" in res ? res.publicKey : provider.publicKey)?.toString();
        if (!pk) throw new Error("Wallet did not return a public key.");
        activeProvider.current = provider;
        setAddress(pk);
        setWalletName(name);
        setStatus("connected");
        try {
          window.localStorage.setItem("ah.wallet", name);
        } catch {}
        provider.on?.("accountChanged", (next) => {
          const value = next && typeof next === "object" && "toString" in next ? String(next) : null;
          setAddress(value);
          if (!value) setStatus("idle");
        });
        provider.on?.("disconnect", () => {
          setAddress(null);
          setWalletName(null);
          setStatus("idle");
        });
      } catch (e) {
        setStatus("error");
        setError(e instanceof Error ? e.message : "Could not connect to the wallet.");
      }
    },
    []
  );

  const disconnect = useCallback(async () => {
    try {
      await activeProvider.current?.disconnect?.();
    } catch {}
    activeProvider.current = null;
    setAddress(null);
    setWalletName(null);
    setStatus("idle");
    try {
      window.localStorage.removeItem("ah.wallet");
    } catch {}
  }, []);

  const signAndSendTransaction = useCallback(
    async (tx: VersionedTransaction) => {
      const provider = activeProvider.current ?? (walletName ? getProvider(walletName) : null);
      if (!provider) throw new Error("Wallet is not connected.");
      const res = await provider.signAndSendTransaction(tx);
      const signature = typeof res === "string" ? res : res.signature;
      if (!signature) throw new Error("The wallet did not return a transaction signature.");
      const connection = new Connection(RPC, "confirmed");
      const confirmation = await connection.confirmTransaction(signature, "confirmed");
      if (confirmation.value.err) throw new Error("The swap was rejected on-chain.");
      return signature;
    },
    [walletName]
  );

  const value = useMemo<WalletContextValue>(
    () => ({ address, walletName, status, error, wallets, connect, disconnect, signAndSendTransaction, refreshWallets }),
    [address, walletName, status, error, wallets, connect, disconnect, signAndSendTransaction, refreshWallets]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
