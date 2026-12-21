"use client";

import { Bike, ShoppingBag } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { usePrefs, useSettings } from "@/hooks/useShop";
import type { FulfilmentMode } from "@/types/shop";

const MODES: Array<{ id: FulfilmentMode; label: string; sub: string; icon: typeof Bike }> = [
  { id: "delivery", label: "Delivery", sub: "To your door", icon: Bike },
  { id: "pickup", label: "Pickup", sub: "From outlet", icon: ShoppingBag },
];

/** Delivery / pickup toggle plus outlet chooser. */
export function FulfilmentSwitch({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const { fulfilment, outletId, setFulfilment, setOutlet } = usePrefs();
  const { outletsOpen } = useSettings();
  const dark = tone === "dark";
  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="radiogroup"
        aria-label="Order type"
        className={cn("grid grid-cols-2 gap-1 rounded-2xl p-1", dark ? "bg-elevated ring-1 ring-line" : "bg-elevated")}
      >
        {MODES.map(({ id, label, sub, icon: Icon }) => {
          const active = fulfilment === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setFulfilment(id)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-300",
                active ? "bg-coral text-white" : dark ? "text-muted hover:text-white" : "text-muted hover:text-white",
              )}
            >
              <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-sm font-bold">{label}</span>
                <span className="block text-[0.7rem] opacity-70">{sub}</span>
              </span>
            </button>
          );
        })}
      </div>
      <label className="block">
        <span className={cn("mb-1.5 block text-xs font-semibold", dark ? "text-muted" : "text-muted")}>
          {fulfilment === "pickup" ? "Pick up from" : "Order from outlet"}
        </span>
        <select
          value={outletId}
          onChange={(e) => setOutlet(e.target.value)}
          className={cn(
            "w-full appearance-none rounded-xl border bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat px-4 py-3 pr-10 text-sm font-semibold outline-none focus:ring-4 focus:ring-coral/25",
            dark ? "border-line bg-elevated text-white" : "border-line bg-surface text-white",
          )}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23D9A441' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          }}
        >
          {LOCATIONS.map((l) => (
            <option key={l.id} value={l.id}>
              Partner&apos;s Cafe, {l.name}
              {outletsOpen[l.id] ? "" : " (not taking orders now)"}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
