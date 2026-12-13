"use client";

import { useEffect } from "react";
import { Connection, VersionedTransaction } from "@solana/web3.js";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitProvider,
  useDisconnect,
  useWalletInfo,
} from "@reown/appkit/react";
import { CLIENT_RPC_URL } from "@/lib/rpc";
import { useWallet } from "./WalletProvider";
import "@/lib/reown";

type SolanaProvider = {
  sendTransaction: (transaction: VersionedTransaction, connection: Connection) => Promise<string>;
};

export function ReownBridge() {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider<SolanaProvider>("solana");
  const { walletInfo } = useWalletInfo();
  const { disconnect } = useDisconnect();
  const { setExternalWallet, setWalletConnectOpener } = useWallet();

  useEffect(() => {
    setWalletConnectOpener(() => {
      void open();
    });
    return () => setWalletConnectOpener(null);
  }, [open, setWalletConnectOpener]);

  useEffect(() => {
    if (!isConnected || !address || !walletProvider) {
      setExternalWallet(null);
      return;
    }
    setExternalWallet({
      address,
      name: walletInfo?.name ?? "WalletConnect",
      sign: async (tx) => {
        const connection = new Connection(CLIENT_RPC_URL, "confirmed");
        return walletProvider.sendTransaction(tx, connection);
      },
      disconnect: async () => {
        await disconnect();
      },
    });
  }, [address, isConnected, walletProvider, walletInfo, disconnect, setExternalWallet]);

  return null;
}
