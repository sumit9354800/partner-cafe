"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { Bike, Check, MapPin, MessageSquareText, Phone, Printer, Store, X, Loader2 } from "lucide-react";
import { PAYMENT_LABELS } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { formatDateTime, STATUS_LABEL } from "@/lib/order-status";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { canAdminCancel, nextStatuses, updateOrderStatus } from "@/services/orders";
import type { Order } from "@/types/shop";
import { Portal } from "@/components/shop/Portal";
import { StatusBadge } from "@/components/shop/StatusBadge";
import { BillDetails } from "@/components/shop/BillDetails";
import { DietMark } from "@/components/shared/DietMark";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { formatAddress } from "@/components/shop/AddressForm";
import { useToast } from "@/components/shop/Toaster";
import { printOrder } from "@/components/admin/printOrder";

const ACTION_LABEL: Partial<Record<Order["status"], string>> = {
  confirmed: "Accept order",
  preparing: "Start preparing",
  ready: "Mark ready for pickup",
  "out-for-delivery": "Out for delivery",
  delivered: "Mark delivered",
  "picked-up": "Mark picked up",
};

const CANCEL_REASONS = [
  "Item out of stock",
  "Outlet closed / too busy",
  "Customer asked to cancel",
  "Address not serviceable",
  "Could not reach customer",
];

/** Order details + status controls, sliding in from the right. */
export function OrderDrawer({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <Portal>
      <AnimatePresence>{order && <DrawerBody key={order.id} order={order} onClose={onClose} />}</AnimatePresence>
    </Portal>
  );
}

function DrawerBody({ order, onClose }: { order: Order; onClose: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const next = nextStatuses(order);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const move = async (status: Order["status"], note?: string) => {
    setBusy(status);
    const res = await updateOrderStatus(order.id, status, note);
    setBusy(null);
    setCancelling(false);
    toast(res.ok ? `${order.id}: ${STATUS_LABEL[status]}` : res.error, res.ok ? "success" : "error");
  };

  const phone = order.contact.phone;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <m.div
        className="absolute inset-0 bg-night/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <m.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 36 }}
        className="relative flex h-full w-full max-w-lg flex-col border-l border-line bg-surface"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line p-5">
          <div>
            <h2 id="drawer-title" className="text-xl font-extrabold">
              {order.id}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{formatDateTime(order.createdAt)}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs font-semibold">
                {order.fulfilment === "delivery" ? (
                  <Bike className="size-3.5" aria-hidden="true" />
                ) : (
                  <Store className="size-3.5" aria-hidden="true" />
                )}
                {order.fulfilment === "delivery" ? "Delivery" : "Pickup"} · {outlet?.name}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-10 items-center justify-center rounded-full bg-elevated hover:bg-line"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Customer */}
          <section className="space-y-3 rounded-xl border border-line p-4 text-sm">
            <p className="font-bold">{order.contact.name}</p>
            <p className="text-muted">
              {phone} · {order.contact.email}
            </p>
            <div className="flex gap-2">
              <a
                href={`tel:+91${phone}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-coral"
              >
                <Phone className="size-3.5" aria-hidden="true" /> Call
              </a>
              <a
                href={`https://wa.me/91${phone}?text=${encodeURIComponent(`Hi ${order.contact.name.split(" ")[0]}, this is Partner's Cafe about your order ${order.id}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-coral"
              >
                <WhatsAppIcon className="size-3.5" /> WhatsApp
              </a>
            </div>
            {order.address && (
              <p className="flex gap-2 border-t border-line pt-3 leading-relaxed">
                <MapPin className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
                <span>
                  <b>{order.address.label}:</b> {formatAddress(order.address)}
                  <span className="block text-xs text-muted">
                    Receiver: {order.address.name} · {order.address.phone}
                  </span>
                </span>
              </p>
            )}
            {order.instructions && (
              <p className="flex gap-2 rounded-lg bg-coral/10 p-3 leading-relaxed">
                <MessageSquareText className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden="true" />
                {order.instructions}
              </p>
            )}
          </section>

          {/* Items */}
          <section>
            <h3 className="mb-2 text-sm font-bold">Items</h3>
            <ul className="divide-y divide-line rounded-xl border border-line px-4">
              {order.items.map((i) => (
                <li key={`${i.productId}-${i.variantId}`} className="flex items-start gap-3 py-3 text-sm">
                  {i.diet && <DietMark diet={i.diet} className="mt-0.5" />}
                  <span className="flex-1">
                    <b className="text-base">{i.qty} ×</b> {i.name}
                    {i.variantLabel !== "Regular" && <span className="block text-xs text-muted">{i.variantLabel}</span>}
                  </span>
                  <span className="tabular-nums">{rupees(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-line p-4">
              <BillDetails totals={order.totals} fulfilment={order.fulfilment} />
              <p className="mt-3 text-xs text-muted">Payment: {PAYMENT_LABELS[order.paymentMethod]}</p>
            </div>
          </section>

          {/* Timeline */}
          <section>
            <h3 className="mb-2 text-sm font-bold">History</h3>
            <ol className="space-y-2 text-sm">
              {order.statusHistory.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 text-veg" aria-hidden="true" />
                  <span>
                    {STATUS_LABEL[h.status]} <span className="text-muted">· {formatDateTime(h.at)}</span>
                    {h.note && <span className="block text-xs text-muted">{h.note}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Actions */}
        <footer className="space-y-3 border-t border-line p-5">
          {cancelling ? (
            <div className="space-y-3">
              <label className="block text-sm">
                <span className="mb-1.5 block font-semibold">Reason for cancelling</span>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-line bg-elevated px-3 py-3 outline-none focus:border-coral"
                >
                  {CANCEL_REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCancelling(false)}
                  className="h-12 flex-1 rounded-xl border border-line font-semibold"
                >
                  Keep order
                </button>
                <button
                  type="button"
                  onClick={() => move("cancelled", reason)}
                  disabled={busy !== null}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-nonveg font-bold text-white disabled:opacity-60"
                >
                  {busy === "cancelled" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  Cancel order
                </button>
              </div>
            </div>
          ) : (
            <>
              {next.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => move(s)}
                  disabled={busy !== null}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-coral font-display font-bold text-white hover:bg-coral-600 disabled:opacity-60"
                >
                  {busy === s && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  {ACTION_LABEL[s] ?? STATUS_LABEL[s]}
                </button>
              ))}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => printOrder(order) || toast("Allow pop-ups to print", "error")}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold hover:border-coral"
                >
                  <Printer className="size-4" aria-hidden="true" /> Print ticket
                </button>
                {canAdminCancel(order) && (
                  <button
                    type="button"
                    onClick={() => setCancelling(true)}
                    className={cn(
                      "h-11 flex-1 rounded-xl border border-line text-sm font-semibold text-nonveg hover:border-nonveg",
                    )}
                  >
                    Cancel order
                  </button>
                )}
              </div>
            </>
          )}
        </footer>
      </m.aside>
    </div>
  );
}
