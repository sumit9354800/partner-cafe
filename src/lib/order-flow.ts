import type { Order, OrderStatus } from "@/types/shop";

/** Customers can cancel only before the cafe confirms the order. */
export function canCancel(order: Order) {
  return order.status === "placed";
}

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

/** Customer's orders, newest first. */
export function ordersForUser(orders: Order[], userId: string) {
  return orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
