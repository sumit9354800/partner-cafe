"use client";

import { useState } from "react";
import { rupees } from "@/lib/pricing";

type Day = { label: string; date: string; orders: number; revenue: number };

/**
 * Orders per day (one series, so no legend). Coral bars, 4px rounded tops,
 * square at the baseline, hover tooltip per bar, and a table for screen readers.
 */
export function OrdersChart({ days }: { days: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.orders));
  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]));
  const H = 180;

  return (
    <div>
      <div className="relative" style={{ height: H + 28 }}>
        {/* gridlines */}
        {ticks.map((t) => (
          <div key={t} className="absolute right-0 left-8 border-t border-line" style={{ bottom: 28 + (t / max) * H }}>
            <span className="absolute -top-2 -left-8 w-6 text-right text-[0.7rem] text-muted tabular-nums">{t}</span>
          </div>
        ))}
        <div className="absolute right-0 bottom-0 left-8 flex items-end" style={{ height: H + 28 }}>
          {days.map((d, i) => {
            const h = (d.orders / max) * H;
            return (
              <div
                key={d.date}
                className="relative flex h-full flex-1 flex-col items-center justify-end"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${d.label}: ${d.orders} orders, ${rupees(d.revenue)}`}
              >
                {hover === i && (
                  <div
                    className="pointer-events-none absolute z-10 w-max rounded-lg border border-line bg-elevated px-3 py-2 text-xs"
                    style={{ bottom: 28 + h + 8 }}
                  >
                    <p className="font-semibold">{d.label}</p>
                    <p className="text-muted tabular-nums">
                      {d.orders} order{d.orders === 1 ? "" : "s"} · {rupees(d.revenue)}
                    </p>
                  </div>
                )}
                <div
                  className="w-full max-w-6 rounded-t-[4px] bg-coral transition-opacity"
                  style={{ height: Math.max(d.orders ? 3 : 0, h), opacity: hover === null || hover === i ? 1 : 0.55 }}
                />
                <span className="mt-2 h-5 text-[0.7rem] text-muted">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      <table className="sr-only">
        <caption>Orders per day, last 7 days</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Orders</th>
            <th>Revenue</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <td>{d.label}</td>
              <td>{d.orders}</td>
              <td>{rupees(d.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
