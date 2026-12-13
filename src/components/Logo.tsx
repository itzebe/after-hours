"use client";

import { useState } from "react";

/* eslint-disable @next/next/no-img-element -- remote issuer logos with a local fallback */

export function Logo({ src, ticker, size = 40 }: { src?: string | null; ticker: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="logo" style={{ width: size, height: size }} aria-hidden="true">
      <span className="logo-mono">{ticker.slice(0, 2)}</span>
      {!failed && src ? (
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}
