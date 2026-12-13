"use client";

import { useState } from "react";
import { shortAddress } from "@/lib/format";
import { useWallet } from "./WalletProvider";

export function WalletButton({ compact = false }: { compact?: boolean }) {
  const { address, status, error, wallets, connect, disconnect, refreshWallets } = useWallet();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  if (address) {
    return (
      <div className="wallet-wrap">
        <button className={`wallet-btn connected${compact ? " compact" : ""}`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu">
          <span className="wallet-dot" aria-hidden="true" />
          <span className="mono">{shortAddress(address, 4)}</span>
        </button>
        {open ? (
          <>
            <button className="pop-backdrop" aria-label="Close wallet menu" onClick={() => setOpen(false)} />
            <div className="wallet-pop" role="menu">
              <p className="eyebrow">Connected</p>
              <p className="wallet-address mono">{shortAddress(address, 6)}</p>
              <button className="wallet-menu-item" role="menuitem" onClick={copy}>
                {copied ? "Copied" : "Copy address"}
              </button>
              <button
                className="wallet-menu-item danger"
                role="menuitem"
                onClick={() => {
                  disconnect();
                  setOpen(false);
                }}
              >
                Disconnect
              </button>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="wallet-wrap">
      <button
        className={`btn primary wallet-btn${compact ? " compact" : ""}`}
        onClick={() => {
          refreshWallets();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={status === "connecting"}
      >
        {status === "connecting" ? "Connecting…" : "Connect wallet"}
      </button>
      {open ? (
        <>
          <button className="pop-backdrop" aria-label="Close wallet picker" onClick={() => setOpen(false)} />
          <div className="wallet-pop" role="dialog" aria-label="Connect a Solana wallet">
            <p className="eyebrow">Choose a Solana wallet</p>
            <div className="wallet-list">
              {wallets.map((w) => (
                <button
                  key={w.name}
                  className="wallet-option"
                  disabled={!w.installed}
                  onClick={async () => {
                    await connect(w.name);
                    setOpen(false);
                  }}
                >
                  <span className="wallet-mark" aria-hidden="true">{w.name[0]}</span>
                  <span className="wallet-name">{w.name}</span>
                  <span className="wallet-state">{w.installed ? "Connect" : "Not installed"}</span>
                </button>
              ))}
            </div>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <p className="wallet-note">
              No wallet yet?{" "}
              <a href="https://phantom.app/download" target="_blank" rel="noreferrer">
                Install Phantom
              </a>{" "}
              or read <a href="/how-it-works">how it works</a>.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}
