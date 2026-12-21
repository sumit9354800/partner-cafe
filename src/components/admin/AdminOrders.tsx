"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Search } from "lucide-react";
import { downloadOrdersCsv } from "@/components/admin/exportCsv";
import { LOCATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAllOrders } from "@/hooks/useAdmin";
import type { Order } from "@/types/shop";
import { AdminPageHeader } from "@/components/admin/ui";
import { OrderList } from "@/components/admin/OrderList";
import { OrderDrawer } from "@/components/admin/OrderDrawer";

const TABS = [
  { id: "new", label: "New", match: (o: Order) => o.status === "placed" },
  {
    id: "active",
    label: "In progress",
    match: (o: Order) => ["confirmed", "preparing", "ready", "out-for-delivery"].includes(o.status),
  },
  { id: "done", label: "Completed", match: (o: Order) => o.status === "delivered" || o.status === "picked-up" },
  { id: "cancelled", label: "Cancelled", match: (o: Order) => o.status === "cancelled" },
  { id: "all", label: "All", match: () => true },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminOrders() {
  const orders = useAllOrders();
  const params = useSearchParams();
  const initial = (TABS.find((t) => t.id === params.get("tab"))?.id ?? "new") as TabId;
  const [tab, setTab] = useState<TabId>(initial);
  const [outlet, setOutlet] = useState("all");
  const [mode, setMode] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const t = TABS.find((x) => x.id === tab)!;
    const query = q.trim().toLowerCase();
    return orders.filter(
      (o) =>
        t.match(o) &&
        (outlet === "all" || o.outletId === outlet) &&
        (mode === "all" || o.fulfilment === mode) &&
        (!query || [o.id, o.contact.name, o.contact.phone].some((v) => v.toLowerCase().includes(query))),
    );
  }, [orders, tab, outlet, mode, q]);

  const open = orders.find((o) => o.id === openId) ?? null;
  const selectCls = "h-11 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-coral";

  return (
    <>
      <AdminPageHeader
        title="Orders"
        subtitle="Accept new orders and move them along. Customers see every update on their order page."
        actions={
          <button
            type="button"
            onClick={() => downloadOrdersCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:border-coral disabled:opacity-40"
          >
            <Download className="size-4" aria-hidden="true" /> Export CSV ({filtered.length})
          </button>
        }
      />
      <div
        role="tablist"
        aria-label="Order status"
        className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 min-[380px]:-mx-4 min-[380px]:px-4 sm:mx-0 sm:px-0"
      >
        {TABS.map((t) => {
          const count = orders.filter(t.match).length;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                tab === t.id ? "bg-coral text-white" : "border border-line text-muted hover:text-white",
              )}
            >
              {t.label} <span className="ml-1 opacity-70">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <label className="relative flex min-w-56 flex-1 items-center">
          <span className="sr-only">Search orders</span>
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order no., name or phone"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm outline-none placeholder:text-muted focus:border-coral"
          />
        </label>
        <select aria-label="Outlet" value={outlet} onChange={(e) => setOutlet(e.target.value)} className={selectCls}>
          <option value="all">All outlets</option>
          {LOCATIONS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
        <select aria-label="Order type" value={mode} onChange={(e) => setMode(e.target.value)} className={selectCls}>
          <option value="all">Delivery & pickup</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </select>
      </div>
      <OrderList orders={filtered} onOpen={setOpenId} />
      <OrderDrawer order={open} onClose={() => setOpenId(null)} />
    </>
  );
}
