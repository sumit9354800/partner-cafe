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
import { useMyOrders } from "@/hooks/useShop";
import { canCancel, cancelOrder } from "@/services/orders";
import type { Order } from "@/types/shop";
import { AppPage } from "@/components/shop/AppPage";
import { RequireAuth } from "@/components/shop/RequireAuth";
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
  const order = orders.find((o) => o.id === decodeURIComponent(id));

  if (!order) {
    return (
      <AppPage title="Order not found" back={{ href: "/orders", label: "Your orders" }}>
        <EmptyState
          icon={<ReceiptText className="size-7" aria-hidden="true" />}
          title="We couldn't find this order"
          text="It may belong to a different account or browser."
          action={
            <Link href="/orders" className="rounded-2xl bg-charcoal px-6 py-3.5 font-bold text-cream">
              See your orders
            </Link>
          }
        />
      </AppPage>
    );
  }

  return (
    <AppPage
      title={justPlaced ? "Order placed!" : `Order ${order.id}`}
      subtitle={justPlaced ? `Order ${order.id} · ${formatDateTime(order.createdAt)}` : formatDateTime(order.createdAt)}
      back={{ href: "/orders", label: "Your orders" }}
      actions={<StatusBadge status={order.status} className="text-sm" />}
    >
      {justPlaced && <PlacedBanner order={order} />}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <StatusCard order={order} />
          <section aria-labelledby="items-title" className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6">
            <h2 id="items-title" className="font-display text-2xl">
              Items
            </h2>
            <ul className="mt-3 divide-y divide-charcoal/8">
              {order.items.map((i) => (
                <li key={`${i.productId}-${i.variantId}`} className="flex items-start gap-3 py-3.5">
                  {i.diet && <DietMark diet={i.diet} className="mt-1" />}
                  <div className="flex-1">
                    <p className="font-semibold">
                      {i.qty} × {i.name}
                    </p>
                    {i.variantLabel !== "Regular" && <p className="text-xs text-charcoal/55">{i.variantLabel}</p>}
                  </div>
                  <span className="font-semibold tabular-nums">{rupees(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-charcoal/10 pt-4">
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
  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-5 overflow-hidden rounded-[1.75rem] bg-charcoal p-6 text-cream sm:flex-row sm:items-center sm:p-8"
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
        <p className="mt-1 text-sm text-cream/70">
          {STORE.demoMode
            ? "Your order is saved. Online ordering is still in preview, so please also send it to the cafe on WhatsApp so they receive it."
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
    <section aria-labelledby="status-title" className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6">
      <h2 id="status-title" className="font-display text-2xl">
        {STATUS_LABEL[order.status]}
      </h2>
      <p className="mt-1 text-sm text-charcoal/60">{STATUS_HINT[order.status]}</p>

      {cancelled ? (
        <p className="mt-5 flex items-center gap-2 rounded-2xl bg-rose/10 p-4 text-sm font-semibold text-rose">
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
                      i < currentIndex ? "bg-veg" : "bg-charcoal/10",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                    done ? "border-veg bg-veg text-white" : "border-charcoal/15 bg-white",
                  )}
                >
                  {done && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
                  {current && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-veg/40 motion-reduce:hidden" />
                  )}
                </span>
                <div className="pt-0.5">
                  <p className={cn("text-sm", done ? "font-bold" : "text-charcoal/50")}>{STATUS_LABEL[s]}</p>
                  {at && <p className="text-xs text-charcoal/45">{formatDateTime(at)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-5 text-xs text-charcoal/45">The cafe updates this status as your order moves along.</p>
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
    const res = await cancelOrder(order.id, order.userId);
    setBusy(false);
    setConfirming(false);
    toast(res.ok ? "Order cancelled" : res.error, res.ok ? "success" : "error");
  };

  return (
    <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
      <section
        aria-label="Order details"
        className="space-y-5 rounded-[1.75rem] border border-charcoal/10 bg-white p-6 text-sm"
      >
        <div className="flex gap-3">
          {order.fulfilment === "delivery" ? (
            <MapPin className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
          ) : (
            <Store className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">
              {order.fulfilment === "delivery" ? `Deliver to ${order.address?.label}` : "Pickup from"}
            </p>
            <p className="mt-0.5 leading-relaxed text-charcoal/65">
              {order.fulfilment === "delivery" && order.address
                ? formatAddress(order.address)
                : `Partner's Cafe, ${outlet?.name} — ${outlet?.full.replace(/, India$/, "")}`}
            </p>
            {order.fulfilment === "delivery" && (
              <p className="mt-1 text-xs text-charcoal/45">From Partner&apos;s Cafe, {outlet?.name}</p>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <Banknote className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
          <div>
            <p className="font-bold">{PAYMENT_LABELS[order.paymentMethod]}</p>
            <p className="text-charcoal/65 tabular-nums">Amount to pay: {rupees(order.totals.grandTotal)}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Phone className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
          <div>
            <p className="font-bold">{order.contact.name}</p>
            <p className="text-charcoal/65">
              {order.contact.phone} · {order.contact.email}
            </p>
          </div>
        </div>
        {order.instructions && (
          <div className="flex gap-3">
            <MessageSquareText className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
            <p className="text-charcoal/65">{order.instructions}</p>
          </div>
        )}
      </section>

      <section
        aria-label="Help with this order"
        className="space-y-3 rounded-[1.75rem] border border-charcoal/10 bg-white p-6"
      >
        <p className="font-display text-xl">Need help?</p>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={LINKS.tel}
            className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/15 py-3 text-sm font-semibold hover:border-charcoal"
          >
            <Phone className="size-4" aria-hidden="true" /> Call cafe
          </a>
          <a
            href={whatsappLink(`Hi! About my order ${order.id}:`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl border border-charcoal/15 py-3 text-sm font-semibold hover:border-charcoal"
          >
            <WhatsAppIcon className="size-4" /> WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="text-xs text-charcoal/45">Cafe line: {CONTACT.phoneDisplay}</p>
        {canCancel(order) && (
          <button
            type="button"
            onClick={cancel}
            disabled={busy}
            onBlur={() => setConfirming(false)}
            className={cn(
              "mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition-colors",
              confirming ? "bg-rose text-white" : "text-rose hover:bg-rose/10",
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
