"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LOCATIONS } from "@/lib/constants";
import { rupees } from "@/lib/pricing";
import { isActiveOrder } from "@/lib/order-status";
import { useAllOrders } from "@/hooks/useAdmin";
import { useNow } from "@/hooks/useNow";
import { AdminPageHeader, Panel, StatTile } from "@/components/admin/ui";
import { OrdersChart } from "@/components/admin/OrdersChart";
import { OrderList } from "@/components/admin/OrderList";
import { OrderDrawer } from "@/components/admin/OrderDrawer";

const dayKey = (d: Date) => d.toLocaleDateString("en-CA");

export function AdminDashboard() {
  const orders = useAllOrders();
  const now = useNow();
  const [openId, setOpenId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const today = dayKey(new Date());
    const counted = orders.filter((o) => o.status !== "cancelled");
    const todays = counted.filter((o) => dayKey(new Date(o.createdAt)) === today);
    const revenueToday = todays.reduce((s, o) => s + o.totals.grandTotal, 0);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = dayKey(d);
      const list = counted.filter((o) => dayKey(new Date(o.createdAt)) === key);
      return {
        date: key,
        label: i === 6 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
        orders: list.length,
        revenue: list.reduce((s, o) => s + o.totals.grandTotal, 0),
      };
    });
    const itemCounts = new Map<string, number>();
    counted
      .filter((o) => now - new Date(o.createdAt).getTime() < 30 * 864e5)
      .forEach((o) => o.items.forEach((i) => itemCounts.set(i.name, (itemCounts.get(i.name) ?? 0) + i.qty)));
    const topItems = [...itemCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const byOutlet = LOCATIONS.map((l) => ({ name: l.name, count: todays.filter((o) => o.outletId === l.id).length }));
    return {
      todayCount: todays.length,
      revenueToday,
      avg: todays.length ? Math.round(revenueToday / todays.length) : 0,
      waiting: orders.filter((o) => o.status === "placed").length,
      active: orders.filter((o) => isActiveOrder(o.status) && o.status !== "placed").length,
      days,
      topItems,
      byOutlet,
    };
  }, [orders, now]);

  const open = orders.find((o) => o.id === openId) ?? null;
  const live = orders.filter((o) => isActiveOrder(o.status)).slice(0, 8);

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        subtitle={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="New orders"
          value={String(stats.waiting)}
          sub="Waiting for you to accept"
          accent={stats.waiting > 0}
        />
        <StatTile label="In progress" value={String(stats.active)} sub="Accepted, not yet completed" />
        <StatTile
          label="Orders today"
          value={String(stats.todayCount)}
          sub={stats.byOutlet.map((b) => `${b.name} ${b.count}`).join(" · ")}
        />
        <StatTile
          label="Sales today"
          value={rupees(stats.revenueToday)}
          sub={`Avg order ${rupees(stats.avg)} · excl. cancelled`}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel
            title="Live orders"
            action={
              <Link
                href="/admin/orders"
                className="-my-2 inline-flex min-h-10 items-center text-sm font-semibold text-coral-300 hover:underline"
              >
                All orders →
              </Link>
            }
          >
            <OrderList orders={live} onOpen={setOpenId} />
          </Panel>
          <Panel title="Orders, last 7 days">
            <OrdersChart days={stats.days} />
          </Panel>
        </div>
        <Panel title="Top items · last 30 days">
          {stats.topItems.length === 0 ? (
            <p className="text-sm text-muted">No orders yet.</p>
          ) : (
            <ol className="space-y-3">
              {stats.topItems.map(([name, qty], i) => (
                <li key={name} className="flex items-center gap-3 text-sm">
                  <span className="flex size-7 items-center justify-center rounded-full bg-elevated text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="flex-1">{name}</span>
                  <span className="font-semibold tabular-nums">{qty} sold</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
      <OrderDrawer order={open} onClose={() => setOpenId(null)} />
    </>
  );
}
