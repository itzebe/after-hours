"use client";

import { useMemo, useRef, useState } from "react";
import { usd } from "@/lib/format";
import type { ChartPoint } from "@/lib/types";

const W = 860;
const H = 300;
const PAD = { top: 18, right: 8, bottom: 26, left: 8 };

function pathFor(points: Array<{ x: number; y: number }>): string {
  if (!points.length) return "";
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

export function PriceChart({
  points,
  symbol,
  referenceLabel,
  privateMarket,
}: {
  points: ChartPoint[];
  symbol: string;
  referenceLabel: string;
  privateMarket?: boolean;
}) {
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const filtered = useMemo(() => {
    const last = points.length ? points[points.length - 1].t : 0;
    const cutoff = last - range * 86_400_000;
    const subset = points.filter((p) => p.t >= cutoff && p.token != null);
    return subset.length > 1 ? subset : points.filter((p) => p.token != null);
  }, [points, range]);

  const chart = useMemo(() => {
    const values: number[] = [];
    for (const p of filtered) {
      if (p.token != null) values.push(p.token);
      if (!privateMarket && p.reference != null) values.push(p.reference);
    }
    if (values.length < 2) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = (max - min) * 0.12 || max * 0.02 || 1;
    const lo = min - pad;
    const hi = max + pad;
    const t0 = filtered[0].t;
    const t1 = filtered[filtered.length - 1].t;
    const x = (t: number) => PAD.left + ((t - t0) / Math.max(1, t1 - t0)) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - lo) / Math.max(1e-9, hi - lo)) * (H - PAD.top - PAD.bottom);
    const tokenPts = filtered.filter((p) => p.token != null).map((p) => ({ x: x(p.t), y: y(p.token as number) }));
    const refPts = privateMarket ? [] : filtered.filter((p) => p.reference != null).map((p) => ({ x: x(p.t), y: y(p.reference as number) }));
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: lo + (hi - lo) * f, y: PAD.top + (1 - f) * (H - PAD.top - PAD.bottom) }));
    return { tokenPts, refPts, ticks, x, y, t0, t1, lo, hi };
  }, [filtered, privateMarket]);

  if (!chart) {
    return (
      <div className="chart-empty">
        <p>Chart data is temporarily unavailable.</p>
        <p className="mono">The price table below is still live.</p>
      </div>
    );
  }

  const onMove = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (filtered.length - 1));
    setHover(idx);
  };

  const hoverPoint = hover != null ? filtered[hover] : null;
  const hoverX = hoverPoint ? chart.x(hoverPoint.t) : null;

  return (
    <div className="chart">
      <div className="chart-top">
        <div className="chart-legend">
          <span className="legend-item"><span className="legend-line token" /> {symbol}</span>
          {!privateMarket ? <span className="legend-item"><span className="legend-line ref" /> {referenceLabel}</span> : null}
        </div>
        <div className="chart-tabs" role="group" aria-label="Chart range">
          {([7, 30, 90] as const).map((r) => (
            <button key={r} className={range === r ? "active" : ""} onClick={() => setRange(r)} aria-pressed={range === r}>
              {r}D
            </button>
          ))}
        </div>
      </div>
      <div className="chart-canvas">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${symbol} price over the last ${range} days${privateMarket ? "" : `, compared with ${referenceLabel}`}`}
          onPointerMove={(e) => onMove(e.clientX)}
          onPointerLeave={() => setHover(null)}
        >
          {chart.ticks.map((t, i) => (
            <line key={i} x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} className="chart-grid" />
          ))}
          <path d={pathFor(chart.refPts)} className="chart-ref" fill="none" />
          <path d={pathFor(chart.tokenPts)} className="chart-token" fill="none" />
          {hoverX != null ? <line x1={hoverX} x2={hoverX} y1={PAD.top} y2={H - PAD.bottom} className="chart-hover-line" /> : null}
          {hoverPoint?.token != null ? <circle cx={chart.x(hoverPoint.t)} cy={chart.y(hoverPoint.token)} r="4.5" className="chart-dot" /> : null}
        </svg>
        <div className="chart-ylabels" aria-hidden="true">
          {[...chart.ticks].reverse().map((t, i) => (
            <span key={i} className="mono">{usd(t.v, t.v < 10 ? 4 : 2)}</span>
          ))}
        </div>
        {hoverPoint ? (
          <div
            className="chart-tooltip"
            style={{ left: `${Math.min(82, Math.max(4, ((chart.x(hoverPoint.t) / W) * 100)))}%` }}
          >
            <span className="mono">{new Date(hoverPoint.t).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
            <b className="mono">{hoverPoint.token != null ? usd(hoverPoint.token) : "—"}</b>
            {!privateMarket && hoverPoint.reference != null ? (
              <span className="mono chart-tooltip-sub">ref {usd(hoverPoint.reference)}</span>
            ) : null}
            {hoverPoint.premium != null ? <span className="mono chart-tooltip-sub">{hoverPoint.premium >= 0 ? "+" : ""}{hoverPoint.premium.toFixed(2)}%</span> : null}
          </div>
        ) : null}
      </div>
      <div className="chart-xlabels mono" aria-hidden="true">
        <span>{new Date(filtered[0].t).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
        <span>{new Date(filtered[filtered.length - 1].t).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
      </div>
      <p className="chart-note mono">
        Token price by CoinGecko{privateMarket ? "" : " · reference quote by Yahoo Finance"}.
      </p>
    </div>
  );
}
