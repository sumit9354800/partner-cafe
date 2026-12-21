"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import * as m from "framer-motion/m";
import { Check, Loader2, MapPin, Phone, Store, X, ReceiptText, Banknote, MessageSquareText } from "lucide-react";
import { PAYMENT_LABELS, STORE } from "@/config/store";
import { CONTACT, LINKS, LOCATIONS, whatsappLink } from "@/lib/constants";
import { formatDateTime, STATUS_HINT, STATUS_LABEL, statusSteps } from "@/lib/order-status";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useFeatures, useMyOrders, useMyOrdersLoaded } from "@/hooks/useShop";
import { canCancel, cancelOrder } from "@/services/orders";
import type { Order } from "@/types/shop";
import { AppPage } from "@/components/shop/AppPage";
import { PageSpinner, RequireAuth } from "@/components/shop/RequireAuth";
import { EmptyState } from "@/components/shop/EmptyState";
import { StatusBadge } from "@/components/shop/StatusBadge";
import { BillDetails } from "@/components/shop/BillDetails";
import { DietMark } from "@/components/shared/DietMark";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { formatAddress } from "@/components/shop/AddressForm";
import { useToast } from "@/components/shop/Toaster";

export function OrderDetailView() {
  return <RequireAuth>{() => <OrderDetail />}</RequireAuth>;
}

function orderMessage(order: Order) {
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const lines = order.items.map(
    (i) =>
      `• ${i.qty} × ${i.name}${i.variantLabel !== "Regular" ? ` (${i.variantLabel})` : ""} — ${rupees(i.lineTotal)}`,
  );
  return [
    `New order ${order.id}`,
    `${order.fulfilment === "delivery" ? "Delivery" : "Pickup"} · ${outlet?.name}`,
    "",
    ...lines,
    "",
    `Item total: ${rupees(order.totals.itemTotal)}`,
    `Payment: ${PAYMENT_LABELS[order.paymentMethod]}`,
    "",
    `Name: ${order.contact.name}`,
    `Phone: ${order.contact.phone}`,
    order.address ? `Address: ${formatAddress(order.address)}` : "",
    order.instructions ? `Note: ${order.instructions}` : "",
  ]
    .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
    .join("\n");
}

function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const justPlaced = params.get("placed") === "1";
  const orders = useMyOrders();
  const loaded = useMyOrdersLoaded();
  const order = orders.find((o) => o.id === decodeURIComponent(id));

  if (!order && !loaded) return <PageSpinner />;
  if (!order) {
    return (
      <AppPage title="Order not found" back={{ href: "/orders", label: "Your orders" }}>
        <EmptyState
          icon={<ReceiptText className="size-7" aria-hidden="true" />}
          title="We couldn't find this order"
          text="It may belong to a different account."
          action={
            <Link href="/orders" className="rounded-2xl bg-elevated px-6 py-3.5 font-bold text-white">
              See your orders
            </Link>
          }
        />
      </AppPage>
    );
  }

  return (
    <AppPage
      title={
        justPlaced ? (
          "Order placed!"
        ) : (
          <>
            Order <span className="whitespace-nowrap">{order.id}</span>
          </>
        )
      }
      subtitle={justPlaced ? `Order ${order.id} · ${formatDateTime(order.createdAt)}` : formatDateTime(order.createdAt)}
      back={{ href: "/orders", label: "Your orders" }}
      actions={<StatusBadge status={order.status} className="text-sm" />}
    >
      {justPlaced && <PlacedBanner order={order} />}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <StatusCard order={order} />
          <section aria-labelledby="items-title" className="rounded-[1.75rem] border border-line bg-surface p-6">
            <h2 id="items-title" className="font-display text-2xl">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((i) => (
                <li key={`${i.productId}-${i.variantId}`} className="flex items-start gap-3 py-3.5">
                  {i.diet && <DietMark diet={i.diet} className="mt-1" />}
                  <div className="flex-1">
                    <p className="font-semibold">
                      {i.qty} × {i.name}
                    </p>
                    {i.variantLabel !== "Regular" && <p className="text-xs text-muted">{i.variantLabel}</p>}
                  </div>
                  <span className="font-semibold tabular-nums">{rupees(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-line pt-4">
              <BillDetails totals={order.totals} fulfilment={order.fulfilment} />
            </div>
          </section>
        </div>
        <OrderSide order={order} />
      </div>
    </AppPage>
  );
}

function PlacedBanner({ order }: { order: Order }) {
  const features = useFeatures();
  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-5 overflow-hidden rounded-[1.75rem] bg-elevated p-6 text-white sm:flex-row sm:items-center sm:p-8"
    >
      <m.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
        className="flex size-16 shrink-0 items-center justify-center rounded-full bg-veg text-white"
      >
        <Check className="size-8" strokeWidth={3} aria-hidden="true" />
      </m.span>
      <div className="flex-1">
        <p className="font-display text-3xl">Thank you, {order.contact.name.split(" ")[0]}!</p>
        <p className="mt-1 text-sm text-muted">
          {STORE.demoMode
            ? "Your order is saved. Online ordering is still in preview, so please also send it to the cafe on WhatsApp so they receive it."
            : features.email
              ? `The cafe will confirm your order shortly. We've emailed the details to ${order.contact.email}.`
              : "The cafe will confirm your order shortly."}
        </p>
      </div>
      {STORE.demoMode && (
        <a
          href={whatsappLink(orderMessage(order))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 font-bold text-white"
        >
          <WhatsAppIcon className="size-5" /> Send to cafe
          <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
        </a>
      )}
    </m.div>
  );
}

function StatusCard({ order }: { order: Order }) {
  const steps = statusSteps(order.fulfilment);
  const cancelled = order.status === "cancelled";
  const currentIndex = cancelled ? -1 : steps.indexOf(order.status);
  const timeOf = (s: string) => order.statusHistory.find((h) => h.status === s)?.at;

  return (
    <section aria-labelledby="status-title" className="rounded-[1.75rem] border border-line bg-surface p-6">
      <h2 id="status-title" className="font-display text-2xl">
        {STATUS_LABEL[order.status]}
      </h2>
      <p className="mt-1 text-sm text-muted">{STATUS_HINT[order.status]}</p>

      {cancelled ? (
        <p className="mt-5 flex items-center gap-2 rounded-2xl bg-coral/10 p-4 text-sm font-semibold text-coral">
          <X className="size-4" aria-hidden="true" />
          {order.statusHistory.at(-1)?.note ?? "Cancelled"} · {formatDateTime(order.statusHistory.at(-1)!.at)}
        </p>
      ) : (
        <ol className="mt-6">
          {steps.map((s, i) => {
            const done = i <= currentIndex;
            const current = i === currentIndex;
            const at = timeOf(s);
            return (
              <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-7 left-[13px] h-[calc(100%-1.75rem)] w-0.5",
                      i < currentIndex ? "bg-veg" : "bg-elevated",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                    done ? "border-veg bg-veg text-white" : "border-line bg-surface",
                  )}
                >
                  {done && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
                  {current && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-veg/40 motion-reduce:hidden" />
                  )}
                </span>
                <div className="pt-0.5">
                  <p className={cn("text-sm", done ? "font-bold" : "text-muted")}>{STATUS_LABEL[s]}</p>
                  {at && <p className="text-xs text-muted">{formatDateTime(at)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-5 text-xs text-muted">The cafe updates this status as your order moves along.</p>
    </section>
  );
}

function OrderSide({ order }: { order: Order }) {
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!confirming) return setConfirming(true);
    setBusy(true);
    const res = await cancelOrder(order.id);
    setBusy(false);
    setConfirming(false);
    toast(res.ok ? "Order cancelled" : res.error, res.ok ? "success" : "error");
  };

  return (
    <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
      <section
        aria-label="Order details"
        className="space-y-5 rounded-[1.75rem] border border-line bg-surface p-6 text-sm"
      >
        <div className="flex gap-3">
          {order.fulfilment === "delivery" ? (
            <MapPin className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
          ) : (
            <Store className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">
              {order.fulfilment === "delivery" ? `Deliver to ${order.address?.label}` : "Pickup from"}
            </p>
            <p className="mt-0.5 leading-relaxed text-muted">
              {order.fulfilment === "delivery" && order.address
                ? formatAddress(order.address)
                : `Partner's Cafe, ${outlet?.name} — ${outlet?.full.replace(/, India$/, "")}`}
            </p>
            {order.fulfilment === "delivery" && (
              <p className="mt-1 text-xs text-muted">From Partner&apos;s Cafe, {outlet?.name}</p>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <Banknote className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
          <div>
            <p className="font-bold">{PAYMENT_LABELS[order.paymentMethod]}</p>
            <p className="text-muted tabular-nums">Amount to pay: {rupees(order.totals.grandTotal)}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Phone className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
          <div>
            <p className="font-bold">{order.contact.name}</p>
            <p className="text-muted">
              {order.contact.phone} · {order.contact.email}
            </p>
          </div>
        </div>
        {order.instructions && (
          <div className="flex gap-3">
            <MessageSquareText className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
            <p className="text-muted">{order.instructions}</p>
          </div>
        )}
      </section>

      <section
        aria-label="Help with this order"
        className="space-y-3 rounded-[1.75rem] border border-line bg-surface p-6"
      >
        <p className="font-display text-xl">Need help?</p>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={LINKS.tel}
            className="flex items-center justify-center gap-2 rounded-2xl border border-line py-3 text-sm font-semibold hover:border-coral"
          >
            <Phone className="size-4" aria-hidden="true" /> Call cafe
          </a>
          <a
            href={whatsappLink(`Hi! About my order ${order.id}:`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl border border-line py-3 text-sm font-semibold hover:border-coral"
          >
            <WhatsAppIcon className="size-4" /> WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="text-xs text-muted">Cafe line: {CONTACT.phoneDisplay}</p>
        {canCancel(order) && (
          <button
            type="button"
            onClick={cancel}
            disabled={busy}
            onBlur={() => setConfirming(false)}
            className={cn(
              "mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition-colors",
              confirming ? "bg-coral text-white" : "text-coral hover:bg-coral/10",
            )}
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {confirming ? "Tap again to cancel order" : "Cancel order"}
          </button>
        )}
      </section>
    </div>
  );
}
