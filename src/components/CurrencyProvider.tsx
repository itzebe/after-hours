"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";
import { formatMoney } from "@/lib/money";
import type { FxRates } from "@/lib/types";

const FALLBACK: FxRates = { base: "USD", rates: { USD: 1 }, asOf: "", source: "fallback" };

interface CurrencyContextValue {
  currency: string;
  setCurrency: (code: string) => void;
  fx: FxRates;
  currencies: typeof SUPPORTED_CURRENCIES;
  format: (amountUsd: number | null | undefined, digits?: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState("USD");
  const [fx, setFx] = useState<FxRates>(FALLBACK);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate the saved display currency from localStorage */
    const stored = window.localStorage.getItem("ah.currency");
    if (stored) setCurrencyState(stored);
    /* eslint-enable react-hooks/set-state-in-effect */
    let cancelled = false;
    fetch("/api/fx", { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("fx"))))
      .then((data: FxRates) => {
        if (cancelled) return;
        setFx(data);
        if (stored && !data.rates[stored]) setCurrencyState("USD");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const setCurrency = (code: string) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem("ah.currency", code);
    } catch {}
  };

  const currencies = useMemo(
    () => SUPPORTED_CURRENCIES.filter((c) => c.code === "USD" || fx.rates[c.code] != null),
    [fx]
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      fx,
      currencies,
      format: (amount, digits = 2) => formatMoney(amount, currency, fx, digits),
    }),
    [currency, fx, currencies]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
