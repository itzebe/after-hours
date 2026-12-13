"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LiveRefresh({ intervalMs = 30_000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const start = () => {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(refresh, intervalMs);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refresh();
        start();
      } else if (timer) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intervalMs, router]);

  return (
    <p className="mono live-refresh" aria-live="polite">
      <span className="live-dot" aria-hidden="true" />
      Token prices refresh every 30s from CoinGecko · the real price is the last US close while the market is closed.
    </p>
  );
}
