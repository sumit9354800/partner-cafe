import { STORE } from "@/config/store";
import { resolveSettings } from "@/lib/settings";
import { findProduct, findVariant } from "@/lib/catalog";
import type { CartLine, CatalogRecord, FulfilmentMode, OrderItem, OrderTotals, ShopSettings } from "@/types/shop";

/** Turns cart lines into priced order items, dropping anything no longer on the menu. */
export function priceLines(lines: CartLine[], catalog: Pick<CatalogRecord, "products">): OrderItem[] {
  const items: OrderItem[] = [];
  for (const line of lines) {
    const product = findProduct(catalog, line.productId);
    const variant = findVariant(catalog, line.productId, line.variantId);
    if (!product || !variant) continue;
    items.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      diet: product.diet,
      unitPrice: variant.price,
      qty: line.qty,
      lineTotal: variant.price * line.qty,
    });
  }
  return items;
}

export function computeTotals(
  itemTotal: number,
  fulfilment: FulfilmentMode,
  settings: ShopSettings = resolveSettings({}),
  discount = 0,
): OrderTotals {
  let deliveryFee: number | null = null;
  if (fulfilment === "pickup") deliveryFee = 0;
  else if (settings.freeDeliveryAbove !== null && itemTotal >= settings.freeDeliveryAbove) deliveryFee = 0;
  else deliveryFee = settings.deliveryFee;

  const packagingFee = settings.packagingFee;
  const grandTotal = Math.max(0, itemTotal - discount) + (deliveryFee ?? 0) + (packagingFee ?? 0);
  return { itemTotal, discount, deliveryFee, packagingFee, grandTotal };
}

/** Amount still needed to reach the delivery minimum, or 0. */
export function shortfallForDelivery(itemTotal: number, settings: ShopSettings = resolveSettings({})) {
  if (settings.minOrderForDelivery === null) return 0;
  return Math.max(0, settings.minOrderForDelivery - itemTotal);
}

export function rupees(n: number) {
  return `${STORE.currency}${n.toLocaleString("en-IN")}`;
}
