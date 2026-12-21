import { api } from "@/services/api";
import { adminOrdersStore, myOrdersStore, shopStore } from "@/services/stores";
import type { CartLine, FulfilmentMode, Order, OrderStatus, Result } from "@/types/shop";

export { canAdminCancel, canCancel, nextStatuses, ordersForUser } from "@/lib/order-flow";

/**
 * Order actions. The server re-checks everything (prices, stock, outlet open,
 * coupon) — what the browser sends is only the customer's choices.
 */

export type PlaceOrderInput = {
  lines: CartLine[];
  fulfilment: FulfilmentMode;
  outletId: string;
  addressId?: string;
  contact: { name: string; phone: string };
  instructions?: string;
  couponCode?: string;
};

const upsert = (list: Order[], o: Order) =>
  list.some((x) => x.id === o.id) ? list.map((x) => (x.id === o.id ? o : x)) : [o, ...list];

export async function placeOrder(input: PlaceOrderInput): Promise<Result<Order>> {
  const res = await api<Order>("POST", "/api/orders", {
    ...input,
    lines: input.lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })),
  });
  if (res.ok) myOrdersStore.setData((list) => upsert(list, res.data));
  // A sold-out item or a closed outlet: get the latest menu and settings
  else if (res.status === 409) void shopStore.refresh();
  return res;
}

export async function cancelOrder(orderId: string): Promise<Result<Order>> {
  const res = await api<Order>("POST", `/api/orders/${encodeURIComponent(orderId)}/cancel`);
  if (res.ok) myOrdersStore.setData((list) => upsert(list, res.data));
  else void myOrdersStore.refresh();
  return res;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<Result<Order>> {
  const res = await api<Order>("PATCH", `/api/admin/orders/${encodeURIComponent(orderId)}`, { status, note });
  if (res.ok) adminOrdersStore.setData((list) => upsert(list, res.data));
  else void adminOrdersStore.refresh();
  return res;
}
