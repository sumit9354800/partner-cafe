"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ReceiptText, RotateCcw, Bike, Store } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { formatDateTime, isActiveOrder } from "@/lib/order-status";
import { rupees } from "@/lib/pricing";
import { useCart, useMyOrders, useMyOrdersLoaded, useStore } from "@/hooks/useShop";
import { catalogStore } from "@/services/stores";
import { AppPage } from "@/components/shop/AppPage";
import { PageSpinner, RequireAuth } from "@/components/shop/RequireAuth";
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
  const loaded = useMyOrdersLoaded();
  if (!loaded) return <PageSpinner />;
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText className="size-7" aria-hidden="true" />}
        title="No orders yet"
        text="When you place an order, you can track it here."
        action={
          <Link href="/menu" className="rounded-2xl bg-coral px-6 py-3.5 font-bold text-white hover:bg-coral-600">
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
          <h2 id="active-title" className="mb-4 text-xs font-semibold tracking-[0.25em] text-muted uppercase">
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
          <h2 id="past-title" className="mb-4 text-xs font-semibold tracking-[0.25em] text-muted uppercase">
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
  const catalog = useStore(catalogStore);
  const toast = useToast();
  const router = useRouter();
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const summary = order.items.map((i) => `${i.qty} × ${i.name}`).join(", ");

  const reorder = () => {
    const lines = reorderableLines(order, catalog);
    lines.forEach((l) => add(l.productId, l.variantId, l.qty));
    toast(
      lines.length ? "Items added to your cart" : "These items are no longer on the menu",
      lines.length ? "success" : "error",
    );
    if (lines.length) router.push("/cart");
  };

  return (
    <li
      className={`flex flex-col rounded-[1.75rem] border bg-surface p-4 transition-shadow min-[380px]:p-5 ${highlight ? "border-coral/60" : "border-line"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p className="font-bold whitespace-nowrap">{order.id}</p>
          <p className="mt-0.5 flex items-start gap-1.5 text-xs text-muted">
            {order.fulfilment === "delivery" ? (
              <Bike className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Store className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            )}
            {order.fulfilment === "delivery" ? "Delivery" : "Pickup"} · {outlet?.name} ·{" "}
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-4 line-clamp-2 text-sm text-muted">{summary}</p>
      <div className="mt-5 flex items-center justify-between border-t border-dashed border-line pt-4">
        <span className="font-bold tabular-nums">{rupees(order.totals.grandTotal)}</span>
        <div className="flex gap-2">
          {!isActiveOrder(order.status) && (
            <button
              type="button"
              onClick={reorder}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-coral"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reorder
            </button>
          )}
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-coral px-4 py-2 text-sm font-semibold text-white hover:bg-coral-600"
          >
            {isActiveOrder(order.status) ? "Track" : "Details"} <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </li>
  );
}
