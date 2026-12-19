"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ReceiptText, RotateCcw, Bike, Store } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { formatDateTime, isActiveOrder } from "@/lib/order-status";
import { rupees } from "@/lib/pricing";
import { useCart, useMyOrders } from "@/hooks/useShop";
import { AppPage } from "@/components/shop/AppPage";
import { RequireAuth } from "@/components/shop/RequireAuth";
import { EmptyState } from "@/components/shop/EmptyState";
import { StatusBadge } from "@/components/shop/StatusBadge";
import { useToast } from "@/components/shop/Toaster";
import { reorderableLines } from "@/components/shop/reorder";
import type { Order } from "@/types/shop";

export function OrdersView() {
  return (
    <AppPage title="Your orders" subtitle="Track current orders and reorder past favourites.">
      <RequireAuth>{() => <OrdersList />}</RequireAuth>
    </AppPage>
  );
}

function OrdersList() {
  const orders = useMyOrders();
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="size-7" aria-hidden="true" />}
        title="No orders yet"
        text="When you place an order, you can track it here."
        action={
          <Link
            href="/menu"
            className="rounded-2xl bg-charcoal px-6 py-3.5 font-bold text-cream hover:bg-gold hover:text-charcoal"
          >
            Order now
          </Link>
        }
      />
    );
  }
  const active = orders.filter((o) => isActiveOrder(o.status));
  const past = orders.filter((o) => !isActiveOrder(o.status));
  return (
    <div className="space-y-10">
      {active.length > 0 && (
        <section aria-labelledby="active-title">
          <h2 id="active-title" className="mb-4 text-xs font-semibold tracking-[0.25em] text-charcoal/50 uppercase">
            In progress
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {active.map((o) => (
              <OrderCard key={o.id} order={o} highlight />
            ))}
          </ul>
        </section>
      )}
      {past.length > 0 && (
        <section aria-labelledby="past-title">
          <h2 id="past-title" className="mb-4 text-xs font-semibold tracking-[0.25em] text-charcoal/50 uppercase">
            Past orders
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {past.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function OrderCard({ order, highlight }: { order: Order; highlight?: boolean }) {
  const { add } = useCart();
  const toast = useToast();
  const router = useRouter();
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const summary = order.items.map((i) => `${i.qty} × ${i.name}`).join(", ");

  const reorder = () => {
    const lines = reorderableLines(order);
    lines.forEach((l) => add(l.productId, l.variantId, l.qty));
    toast(
      lines.length ? "Items added to your cart" : "These items are no longer on the menu",
      lines.length ? "success" : "error",
    );
    if (lines.length) router.push("/cart");
  };

  return (
    <li
      className={`flex flex-col rounded-[1.75rem] border bg-white p-5 transition-shadow hover:shadow-[0_20px_40px_-30px_rgba(33,30,29,0.6)] ${highlight ? "border-gold/60" : "border-charcoal/10"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">{order.id}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-charcoal/55">
            {order.fulfilment === "delivery" ? (
              <Bike className="size-3.5" aria-hidden="true" />
            ) : (
              <Store className="size-3.5" aria-hidden="true" />
            )}
            {order.fulfilment === "delivery" ? "Delivery" : "Pickup"} · {outlet?.name} ·{" "}
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-4 line-clamp-2 text-sm text-charcoal/70">{summary}</p>
      <div className="mt-5 flex items-center justify-between border-t border-dashed border-charcoal/12 pt-4">
        <span className="font-bold tabular-nums">{rupees(order.totals.grandTotal)}</span>
        <div className="flex gap-2">
          {!isActiveOrder(order.status) && (
            <button
              type="button"
              onClick={reorder}
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-4 py-2 text-sm font-semibold hover:border-charcoal"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reorder
            </button>
          )}
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-cream hover:bg-gold hover:text-charcoal"
          >
            {isActiveOrder(order.status) ? "Track" : "Details"} <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </li>
  );
}
