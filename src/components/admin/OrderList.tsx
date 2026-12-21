"use client";

import { Bike, ChevronRight, Store } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { Order } from "@/types/shop";
import { useNow } from "@/hooks/useNow";
import { StatusBadge } from "@/components/shop/StatusBadge";

function timeAgo(iso: string, now: number) {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Compact list of orders; new ones are highlighted. */
export function OrderList({ orders, onOpen }: { orders: Order[]; onOpen: (id: string) => void }) {
  const now = useNow();
  if (orders.length === 0)
    return (
      <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No orders here.</p>
    );
  return (
    <ul className="space-y-2">
      {orders.map((o) => {
        const outlet = LOCATIONS.find((l) => l.id === o.outletId);
        const isNew = o.status === "placed";
        return (
          <li key={o.id}>
            <button
              type="button"
              onClick={() => onOpen(o.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border bg-surface p-3 text-left transition-colors hover:border-coral/70 sm:gap-4 sm:p-4",
                isNew ? "border-coral" : "border-line",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full sm:size-10",
                  isNew ? "bg-coral text-white" : "bg-elevated",
                )}
              >
                {o.fulfilment === "delivery" ? (
                  <Bike className="size-5" aria-hidden="true" />
                ) : (
                  <Store className="size-5" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-bold whitespace-nowrap sm:text-base">{o.id}</span>
                  <StatusBadge status={o.status} />
                </span>
                <span className="mt-1 block truncate text-sm text-muted">
                  {o.contact.name} · {o.items.reduce((n, i) => n + i.qty, 0)} items · {outlet?.name} ·{" "}
                  {now ? timeAgo(o.createdAt, now) : ""}
                </span>
              </span>
              <span className="shrink-0 font-display font-bold whitespace-nowrap tabular-nums">
                {rupees(o.totals.grandTotal)}
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted max-sm:hidden" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
