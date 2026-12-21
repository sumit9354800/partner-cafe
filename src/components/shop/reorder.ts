import { findVariant } from "@/lib/catalog";
import type { CatalogRecord, Order } from "@/types/shop";

/** Items from a past order that are still on today's menu. */
export function reorderableLines(order: Order, catalog: Pick<CatalogRecord, "products">) {
  return order.items.filter((i) => findVariant(catalog, i.productId, i.variantId));
}
