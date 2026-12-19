import type { FulfilmentMode, OrderStatus } from "@/types/shop";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  preparing: "Being prepared",
  ready: "Ready for pickup",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  "picked-up": "Picked up",
  cancelled: "Cancelled",
};

export const STATUS_HINT: Record<OrderStatus, string> = {
  placed: "Waiting for the cafe to confirm your order.",
  confirmed: "The cafe has accepted your order.",
  preparing: "Your food is being freshly prepared.",
  ready: "Your order is packed and ready at the counter.",
  "out-for-delivery": "Your order is on its way.",
  delivered: "Enjoy your meal!",
  "picked-up": "Enjoy your meal!",
  cancelled: "This order was cancelled.",
};

/** Tailwind classes for the status pill. */
export const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-gold/20 text-gold-700",
  confirmed: "bg-sky-100 text-sky-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-emerald-100 text-emerald-800",
  "out-for-delivery": "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  "picked-up": "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose/15 text-rose",
};

export function statusSteps(mode: FulfilmentMode): OrderStatus[] {
  return mode === "delivery"
    ? ["placed", "confirmed", "preparing", "out-for-delivery", "delivered"]
    : ["placed", "confirmed", "preparing", "ready", "picked-up"];
}

export function isActiveOrder(status: OrderStatus) {
  return !["delivered", "picked-up", "cancelled"].includes(status);
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
