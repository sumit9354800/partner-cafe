import { STORE } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { computeTotals, priceLines, shortfallForDelivery, rupees } from "@/lib/pricing";
import { sanitize } from "@/lib/validation";
import { delay } from "@/lib/storage";
import { normalisePhone, validateAddress, validateEmail, validateName, validatePhone } from "@/lib/shop-validation";
import { catalogStore, couponsStore, ordersStore, settingsStore } from "@/services/stores";
import { evaluateCoupon, normaliseCode } from "@/lib/coupons";
import { findProduct } from "@/lib/catalog";
import { resolveSettings } from "@/lib/settings";
import type { Address, CartLine, FulfilmentMode, Order, OrderStatus, PaymentMethod, Result } from "@/types/shop";

/**
 * Order service (browser demo). Prices are always recalculated from the
 * catalog here — never trusted from the cart — exactly as a server would.
 */

export type PlaceOrderInput = {
  userId: string;
  lines: CartLine[];
  fulfilment: FulfilmentMode;
  outletId: string;
  address?: Address;
  contact: { name: string; phone: string; email: string };
  instructions?: string;
  couponCode?: string;
};

function newOrderId() {
  const d = new Date();
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
  return `${STORE.orderPrefix}-${date}-${String(rand).padStart(4, "0")}`;
}

export async function placeOrder(input: PlaceOrderInput): Promise<Result<Order>> {
  await delay(900);

  const catalog = catalogStore.get();
  const items = priceLines(input.lines, catalog);
  if (items.length === 0) return { ok: false, error: "Your cart is empty." };

  const outlet = LOCATIONS.find((l) => l.id === input.outletId);
  if (!outlet) return { ok: false, error: "Please choose an outlet." };
  const settings = resolveSettings(settingsStore.get());
  if (!settings.outletsOpen[outlet.id])
    return {
      ok: false,
      error: `The ${outlet.name} outlet isn't taking online orders right now. Try the other outlet.`,
    };

  const soldOut = items.find((i) => findProduct(catalog, i.productId)?.available === false);
  if (soldOut) return { ok: false, error: `${soldOut.name} is sold out right now. Please remove it from your cart.` };

  const nameErr = validateName(input.contact.name);
  if (nameErr) return { ok: false, error: nameErr, field: "name" };
  const phoneErr = validatePhone(input.contact.phone);
  if (phoneErr) return { ok: false, error: phoneErr, field: "phone" };
  const emailErr = validateEmail(input.contact.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };

  const itemTotal = items.reduce((s, i) => s + i.lineTotal, 0);

  if (input.fulfilment === "delivery") {
    if (!input.address) return { ok: false, error: "Please choose a delivery address.", field: "address" };
    const addrErrors = validateAddress(input.address);
    if (Object.keys(addrErrors).length)
      return { ok: false, error: "Please check the delivery address.", field: "address" };
    const short = shortfallForDelivery(itemTotal, settings);
    if (short > 0) return { ok: false, error: `Add ${rupees(short)} more for delivery.` };
  }

  let coupon: Order["coupon"];
  if (input.couponCode) {
    const code = normaliseCode(input.couponCode);
    const found = couponsStore.get().find((c) => c.code === code);
    const res = evaluateCoupon(found, itemTotal, input.userId, ordersStore.get());
    if (!res.ok) return { ok: false, error: res.error, field: "coupon" };
    coupon = { code, discount: res.data };
  }

  const paymentMethod: PaymentMethod = input.fulfilment === "delivery" ? "cod" : "pay-at-outlet";
  const now = new Date().toISOString();
  const order: Order = {
    id: newOrderId(),
    userId: input.userId,
    createdAt: now,
    status: "placed",
    statusHistory: [{ status: "placed", at: now }],
    fulfilment: input.fulfilment,
    outletId: input.outletId,
    address: input.fulfilment === "delivery" ? input.address : undefined,
    contact: {
      name: sanitize(input.contact.name),
      phone: normalisePhone(input.contact.phone),
      email: sanitize(input.contact.email).toLowerCase(),
    },
    instructions: input.instructions ? sanitize(input.instructions).slice(0, 300) : undefined,
    paymentMethod,
    coupon,
    items,
    totals: computeTotals(itemTotal, input.fulfilment, settings, coupon?.discount ?? 0),
  };

  ordersStore.set((list) => [order, ...list]);
  return { ok: true, data: order };
}

export function ordersForUser(orders: Order[], userId: string) {
  return orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Customers can cancel only before the cafe confirms the order. */
export function canCancel(order: Order) {
  return order.status === "placed";
}

export async function cancelOrder(orderId: string, userId: string): Promise<Result<Order>> {
  await delay(500);
  const order = ordersStore.get().find((o) => o.id === orderId && o.userId === userId);
  if (!order) return { ok: false, error: "Order not found." };
  if (!canCancel(order)) return { ok: false, error: "This order can no longer be cancelled. Please call the cafe." };
  const at = new Date().toISOString();
  const updated: Order = {
    ...order,
    status: "cancelled",
    statusHistory: [...order.statusHistory, { status: "cancelled", at, note: "Cancelled by customer" }],
  };
  ordersStore.set((list) => list.map((o) => (o.id === orderId ? updated : o)));
  return { ok: true, data: updated };
}

/* --------------------------------- Admin ---------------------------------- */

/** Next statuses the cafe can move an order to. */
export function nextStatuses(order: Order): OrderStatus[] {
  const flow: Record<OrderStatus, OrderStatus[]> =
    order.fulfilment === "delivery"
      ? {
          placed: ["confirmed"],
          confirmed: ["preparing"],
          preparing: ["out-for-delivery"],
          "out-for-delivery": ["delivered"],
          ready: [],
          delivered: [],
          "picked-up": [],
          cancelled: [],
        }
      : {
          placed: ["confirmed"],
          confirmed: ["preparing"],
          preparing: ["ready"],
          ready: ["picked-up"],
          "out-for-delivery": [],
          delivered: [],
          "picked-up": [],
          cancelled: [],
        };
  return flow[order.status];
}

export function canAdminCancel(order: Order) {
  return !["delivered", "picked-up", "cancelled"].includes(order.status);
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<Result<Order>> {
  await delay(250);
  const order = ordersStore.get().find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "Order not found." };
  const allowed = status === "cancelled" ? canAdminCancel(order) : nextStatuses(order).includes(status);
  if (!allowed) return { ok: false, error: "This status change isn't allowed." };
  const updated: Order = {
    ...order,
    status,
    statusHistory: [
      ...order.statusHistory,
      { status, at: new Date().toISOString(), note: note ? sanitize(note).slice(0, 200) : undefined },
    ],
  };
  ordersStore.set((list) => list.map((o) => (o.id === orderId ? updated : o)));
  return { ok: true, data: updated };
}
