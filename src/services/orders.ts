import { STORE } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { computeTotals, priceLines, shortfallForDelivery, rupees } from "@/lib/pricing";
import { sanitize } from "@/lib/validation";
import { delay } from "@/lib/storage";
import { normalisePhone, validateAddress, validateEmail, validateName, validatePhone } from "@/lib/shop-validation";
import { ordersStore } from "@/services/stores";
import type { Address, CartLine, FulfilmentMode, Order, PaymentMethod, Result } from "@/types/shop";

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

  const items = priceLines(input.lines);
  if (items.length === 0) return { ok: false, error: "Your cart is empty." };

  if (!LOCATIONS.some((l) => l.id === input.outletId)) return { ok: false, error: "Please choose an outlet." };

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
    const short = shortfallForDelivery(itemTotal);
    if (short > 0) return { ok: false, error: `Add ${rupees(short)} more for delivery.` };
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
    items,
    totals: computeTotals(itemTotal, input.fulfilment),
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
