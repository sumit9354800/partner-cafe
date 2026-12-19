import { getVariant } from "@/lib/catalog";
import type { Order } from "@/types/shop";

/** Items from a past order that can still be ordered at today's menu. */
export function reorderableLines(order: Order) {
  return order.items.filter((i) => getVariant(i.productId, i.variantId));
}
